/**
 * Audio processing on the Web Audio API only — decoding, trimming, joining and
 * rate/pitch changes all run in an `OfflineAudioContext`, and export writes a WAV
 * header by hand. No codec library, so nothing large is downloaded.
 *
 * The trade-off, stated plainly in the UI: input can be any format the browser can
 * decode, but output is always uncompressed WAV.
 */

export interface Clip {
	id: string;
	name: string;
	buffer: AudioBuffer;
}

export interface EditSettings {
	/** Seconds from the start of the joined timeline. */
	start: number;
	end: number;
	/** 1 = unchanged. Above 1 is shorter and faster, at the same pitch. */
	speed: number;
	/** Semitones, applied without changing the duration. */
	pitch: number;
	fadeIn: number;
	fadeOut: number;
	normalise: boolean;
}

export const DEFAULT_SETTINGS: EditSettings = {
	start: 0,
	end: 0,
	speed: 1,
	pitch: 0,
	fadeIn: 0,
	fadeOut: 0,
	normalise: false
};

export function totalDuration(clips: readonly Clip[]): number {
	return clips.reduce((total, clip) => total + clip.buffer.duration, 0);
}

/** Lays the clips end to end into one buffer, matching channel counts as it goes. */
function concatenate(clips: readonly Clip[], sampleRate: number): AudioBuffer {
	const channels = Math.max(1, ...clips.map((clip) => clip.buffer.numberOfChannels));
	const frames = clips.reduce((total, clip) => total + clip.buffer.length, 0);

	const context = new OfflineAudioContext(channels, Math.max(1, frames), sampleRate);
	const output = context.createBuffer(channels, Math.max(1, frames), sampleRate);

	let offset = 0;
	for (const clip of clips) {
		for (let channel = 0; channel < channels; channel += 1) {
			// A mono clip in a stereo timeline is copied to both sides rather than
			// leaving one silent.
			const source = clip.buffer.getChannelData(
				Math.min(channel, clip.buffer.numberOfChannels - 1)
			);
			output.getChannelData(channel).set(source, offset);
		}
		offset += clip.buffer.length;
	}

	return output;
}

function applyGainEnvelope(buffer: AudioBuffer, settings: EditSettings) {
	const { sampleRate, length } = buffer;
	const fadeInFrames = Math.min(length, Math.round(settings.fadeIn * sampleRate));
	const fadeOutFrames = Math.min(length, Math.round(settings.fadeOut * sampleRate));

	let peak = 0;
	if (settings.normalise) {
		for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
			const data = buffer.getChannelData(channel);
			for (let index = 0; index < data.length; index += 1) {
				const magnitude = Math.abs(data[index]);
				if (magnitude > peak) peak = magnitude;
			}
		}
	}

	// Leave a little headroom so the peak does not sit exactly at full scale.
	const gain = settings.normalise && peak > 0 ? 0.99 / peak : 1;

	for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
		const data = buffer.getChannelData(channel);
		for (let index = 0; index < data.length; index += 1) {
			let value = data[index] * gain;
			if (fadeInFrames > 0 && index < fadeInFrames) value *= index / fadeInFrames;
			if (fadeOutFrames > 0 && index > length - fadeOutFrames) {
				value *= (length - index) / fadeOutFrames;
			}
			data[index] = value;
		}
	}
}

const GRAIN = 2048;
const SYNTHESIS_HOP = GRAIN / 4;
/** How far WSOLA may slide a grain to find the best splice point. */
const SEARCH = 256;

const HANN = (() => {
	const window = new Float32Array(GRAIN);
	for (let index = 0; index < GRAIN; index += 1) {
		window[index] = 0.5 * (1 - Math.cos((2 * Math.PI * index) / (GRAIN - 1)));
	}
	return window;
})();

/**
 * Overlap-add time stretching with a WSOLA alignment search.
 *
 * Resampling alone cannot separate pitch from duration — speeding a clip up raises
 * its pitch by exactly the amount it shortens it, so compensating with a second
 * resample undoes the pitch change too. Genuinely changing one without the other
 * needs the signal cut into grains and re-laid at a different spacing, which is
 * what this does. The search picks the grain offset that best matches what has
 * already been written, which keeps waveforms continuous across the splice.
 */
function stretchChannel(input: Float32Array, factor: number): Float32Array {
	const analysisHop = Math.max(1, Math.round(SYNTHESIS_HOP / factor));
	const outLength = Math.max(1, Math.round(input.length * factor));

	const out = new Float32Array(outLength + GRAIN);
	const weight = new Float32Array(outLength + GRAIN);

	let readAt = 0;
	let writeAt = 0;

	while (readAt + GRAIN < input.length && writeAt + GRAIN < out.length) {
		let bestOffset = 0;

		if (writeAt > 0) {
			// Correlate the overlap region against what is already in the output.
			let bestScore = -Infinity;
			const from = Math.max(-SEARCH, -readAt);
			const to = Math.min(SEARCH, input.length - GRAIN - readAt);

			for (let offset = from; offset <= to; offset += 8) {
				let score = 0;
				for (let index = 0; index < SYNTHESIS_HOP; index += 4) {
					score += out[writeAt + index] * input[readAt + offset + index];
				}
				if (score > bestScore) {
					bestScore = score;
					bestOffset = offset;
				}
			}
		}

		const start = readAt + bestOffset;
		for (let index = 0; index < GRAIN; index += 1) {
			const value = input[start + index];
			if (value === undefined) break;
			out[writeAt + index] += value * HANN[index];
			weight[writeAt + index] += HANN[index];
		}

		readAt += analysisHop;
		writeAt += SYNTHESIS_HOP;
	}

	for (let index = 0; index < outLength; index += 1) {
		if (weight[index] > 1e-6) out[index] /= weight[index];
	}

	return out.slice(0, outLength);
}

function stretchBuffer(buffer: AudioBuffer, factor: number, sampleRate: number): AudioBuffer {
	const channels = buffer.numberOfChannels;
	const stretched = Array.from({ length: channels }, (_, channel) =>
		stretchChannel(buffer.getChannelData(channel), factor)
	);

	const context = new OfflineAudioContext(channels, stretched[0].length, sampleRate);
	const output = context.createBuffer(channels, stretched[0].length, sampleRate);
	for (let channel = 0; channel < channels; channel += 1) {
		output.getChannelData(channel).set(stretched[channel]);
	}
	return output;
}

/**
 * Runs the whole chain: trim → speed → pitch → fades and level.
 *
 * Speed is a plain resample. Pitch stretches the clip by the pitch ratio and then
 * resamples it back down, so the duration returns to where it was while the pitch
 * stays shifted.
 */
export async function renderEdit(
	clips: readonly Clip[],
	settings: EditSettings
): Promise<AudioBuffer> {
	if (clips.length === 0) throw new Error('Nothing to render');

	const sampleRate = clips[0].buffer.sampleRate;
	const joined = concatenate(clips, sampleRate);

	const start = Math.max(0, Math.min(settings.start, joined.duration));
	const end = Math.max(start, Math.min(settings.end || joined.duration, joined.duration));
	const span = Math.max(1 / sampleRate, end - start);

	const ratio = 2 ** (settings.pitch / 12);

	// Resample by the pitch ratio. This moves the pitch and, unavoidably, the
	// duration — the stretch below puts the duration where the user asked for it.
	const resampledFrames = Math.max(1, Math.ceil((span / ratio) * sampleRate));
	const context = new OfflineAudioContext(joined.numberOfChannels, resampledFrames, sampleRate);
	const source = context.createBufferSource();
	source.buffer = joined;
	source.playbackRate.value = ratio;
	source.connect(context.destination);
	source.start(0, start, span);

	let rendered = await context.startRendering();

	// Target duration is span / speed, so the stretch has to make up ratio / speed.
	// When a pitch shift and a speed change happen to cancel, this is exactly 1 and
	// no stretching runs at all, which is the best possible quality.
	const stretchFactor = ratio / settings.speed;
	if (Math.abs(stretchFactor - 1) > 1e-6) {
		rendered = stretchBuffer(rendered, stretchFactor, sampleRate);
	}

	applyGainEnvelope(rendered, settings);
	return rendered;
}

/** 16-bit PCM WAV. The header is 44 bytes and entirely fixed apart from the sizes. */
export function encodeWav(buffer: AudioBuffer): Blob {
	const channels = buffer.numberOfChannels;
	const frames = buffer.length;
	const bytesPerSample = 2;
	const blockAlign = channels * bytesPerSample;
	const dataBytes = frames * blockAlign;

	const out = new ArrayBuffer(44 + dataBytes);
	const view = new DataView(out);

	const ascii = (at: number, text: string) => {
		for (let index = 0; index < text.length; index += 1) {
			view.setUint8(at + index, text.charCodeAt(index));
		}
	};

	ascii(0, 'RIFF');
	view.setUint32(4, 36 + dataBytes, true);
	ascii(8, 'WAVE');
	ascii(12, 'fmt ');
	view.setUint32(16, 16, true); // PCM header size
	view.setUint16(20, 1, true); // format 1 = PCM
	view.setUint16(22, channels, true);
	view.setUint32(24, buffer.sampleRate, true);
	view.setUint32(28, buffer.sampleRate * blockAlign, true);
	view.setUint16(32, blockAlign, true);
	view.setUint16(34, 8 * bytesPerSample, true);
	ascii(36, 'data');
	view.setUint32(40, dataBytes, true);

	const data = Array.from({ length: channels }, (_, channel) => buffer.getChannelData(channel));

	let at = 44;
	for (let frame = 0; frame < frames; frame += 1) {
		for (let channel = 0; channel < channels; channel += 1) {
			// Clamp before scaling: rendering can overshoot ±1 and would otherwise wrap.
			const sample = Math.max(-1, Math.min(1, data[channel][frame]));
			view.setInt16(at, Math.round(sample * 32767), true);
			at += 2;
		}
	}

	return new Blob([out], { type: 'audio/wav' });
}

/** Peak envelope for the waveform display, reduced to `buckets` columns. */
export function peaks(buffer: AudioBuffer, buckets: number): { min: number; max: number }[] {
	const data = buffer.getChannelData(0);
	const perBucket = Math.max(1, Math.floor(data.length / buckets));
	const result: { min: number; max: number }[] = [];

	for (let bucket = 0; bucket < buckets; bucket += 1) {
		const start = bucket * perBucket;
		const end = Math.min(data.length, start + perBucket);

		let min = 0;
		let max = 0;
		for (let index = start; index < end; index += 1) {
			const value = data[index];
			if (value < min) min = value;
			if (value > max) max = value;
		}
		result.push({ min, max });
	}

	return result;
}

export function formatTime(seconds: number): string {
	const whole = Math.max(0, Math.floor(seconds));
	const minutes = Math.floor(whole / 60);
	const rest = whole % 60;
	const fraction = Math.floor((seconds - whole) * 10);
	return `${minutes}:${String(rest).padStart(2, '0')}.${fraction}`;
}
