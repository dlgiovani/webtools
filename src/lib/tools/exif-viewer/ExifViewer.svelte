<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { formatBytes } from '$lib/tools/image-editor/render';
	import { isJpeg, readExif, stripMetadata, type ExifReport } from './exif';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	let fileName = $state('');
	let originalSize = $state(0);
	let bytes = $state<Uint8Array<ArrayBuffer> | null>(null);
	let report = $state<ExifReport | null>(null);
	let problem = $state<string | null>(null);
	let dragging = $state(false);

	let fileInput = $state<HTMLInputElement | null>(null);

	async function load(file: File | undefined) {
		if (!file) return;
		problem = null;

		const data = new Uint8Array(await file.arrayBuffer());

		// Only JPEG is claimed here. PNG and WebP carry metadata in entirely different
		// containers, and half-reading them would be worse than saying no.
		if (!isJpeg(data)) {
			problem = t('toolUi.exifOnlyJpeg');
			bytes = null;
			report = null;
			return;
		}

		bytes = data;
		fileName = file.name.replace(/\.[^.]+$/, '') || 'image';
		originalSize = file.size;
		report = readExif(data);
	}

	function saveClean() {
		if (!bytes) return;
		const cleaned = stripMetadata(bytes);
		const blob = new Blob([cleaned], { type: 'image/jpeg' });
		const url = URL.createObjectURL(blob);

		const link = document.createElement('a');
		link.href = url;
		link.download = `${fileName}-clean.jpg`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	const coordinateText = $derived(
		report?.coordinates
			? `${report.coordinates.latitude.toFixed(6)}, ${report.coordinates.longitude.toFixed(6)}`
			: ''
	);

	const sensitiveCount = $derived(report?.entries.filter((entry) => entry.sensitive).length ?? 0);
</script>

<div class="tool">
	{#if problem}
		<p class="problem" role="alert">{problem}</p>
	{/if}

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="dropzone"
		class:dragging
		ondragover={(event) => {
			event.preventDefault();
			dragging = true;
		}}
		ondragleave={() => (dragging = false)}
		ondrop={(event) => {
			event.preventDefault();
			dragging = false;
			load(event.dataTransfer?.files?.[0]);
		}}
	>
		<p class="prompt">{t('toolUi.exifDrop')}</p>
		<button type="button" onclick={() => fileInput?.click()}>{t('ui.chooseFile')}</button>
		<input
			bind:this={fileInput}
			class="visually-hidden"
			type="file"
			accept="image/jpeg"
			tabindex={-1}
			aria-label={t('ui.chooseFile')}
			onchange={(event) => {
				load(event.currentTarget.files?.[0]);
				event.currentTarget.value = '';
			}}
		/>
	</div>

	{#if report}
		{#if report.entries.length === 0}
			<p class="clean">{t('toolUi.exifNone')}</p>
		{:else}
			{#if sensitiveCount > 0}
				<p class="warn">{t('toolUi.exifSensitiveCount', { count: sensitiveCount })}</p>
			{/if}

			{#if report.coordinates}
				<div class="coords">
					<div>
						<p class="label">{t('toolUi.exifCoordinates')}</p>
						<p class="value">{coordinateText}</p>
					</div>
					<CopyButton {t} value={coordinateText} />
				</div>
			{/if}

			<div class="table-wrap">
				<table>
					<caption class="visually-hidden">{t('tools.exif-viewer.name')}</caption>
					<thead>
						<tr>
							<th scope="col">{t('toolUi.exifTag')}</th>
							<th scope="col">{t('toolUi.exifValue')}</th>
						</tr>
					</thead>
					<tbody>
						{#each report.entries as entry (entry.key)}
							<tr class:sensitive={entry.sensitive}>
								<th scope="row">
									{#if entry.sensitive}
										<span class="mark" aria-hidden="true">!</span>
										<span class="visually-hidden">{t('toolUi.exifSensitive')} — </span>
									{/if}
									{entry.key}
								</th>
								<td>{entry.value}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}

		<div class="strip">
			<p class="note">
				{t('toolUi.exifLossless')}
				{#if report.metadataBytes > 0}
					· {t('toolUi.exifWouldSave', {
						size: formatBytes(report.metadataBytes, BCP47[locale]),
						total: formatBytes(originalSize, BCP47[locale])
					})}
				{/if}
			</p>
			<button type="button" class="primary" onclick={saveClean}>
				{t('toolUi.exifDownloadClean')}
			</button>
		</div>
	{/if}
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: calc(var(--unit) * 3);
		padding: calc(var(--unit) * 10) calc(var(--unit) * 4);
		background: var(--surface);
		border: 2px dashed var(--rule);
		text-align: center;
	}

	.dropzone.dragging {
		border-color: var(--accent-cobalt);
		background: var(--surface-2);
	}

	.prompt {
		margin: 0;
		font-size: var(--step-head);
		font-weight: 300;
	}

	button {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 2) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
	}

	button.primary {
		background: var(--accent-cobalt);
		color: var(--on-accent);
		border-color: var(--accent-cobalt);
	}

	.clean,
	.warn,
	.problem {
		margin: 0;
		padding: calc(var(--unit) * 3);
		max-width: 46rem;
	}

	.clean {
		background: var(--surface);
		border-left: 3px solid var(--accent-green);
		font-size: var(--step-small);
	}

	.warn {
		background: var(--surface);
		border-left: 3px solid var(--accent-orange);
		font-size: var(--step-small);
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
	}

	.coords {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 4);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
		border-left: 3px solid var(--accent-crimson);
	}

	.label {
		margin: 0 0 calc(var(--unit));
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.value {
		margin: 0;
		font-family: var(--font-mono);
	}

	.table-wrap {
		overflow-x: auto;
		border: 1px solid var(--rule);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--step-small);
	}

	th,
	td {
		text-align: left;
		padding: calc(var(--unit) * 2) calc(var(--unit) * 3);
		font-weight: 400;
	}

	thead th {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		border-bottom: 1px solid var(--rule);
	}

	tbody th {
		font-family: var(--font-mono);
		color: var(--text-muted);
		white-space: nowrap;
	}

	td {
		font-family: var(--font-mono);
		overflow-wrap: anywhere;
	}

	/* The "!" carries the meaning; the tint is only reinforcement (WCAG 1.4.1). */
	tr.sensitive {
		background: color-mix(in oklab, var(--accent-orange) 14%, transparent);
	}

	tr.sensitive th {
		color: var(--text);
	}

	.mark {
		display: inline-block;
		width: 1.2em;
		font-weight: 700;
	}

	.strip {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--gutter);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	.note {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 40rem;
	}
</style>
