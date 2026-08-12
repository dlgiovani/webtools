<script lang="ts">
	import NumberField from '$lib/components/NumberField.svelte';
	import Slider from '$lib/components/Slider.svelte';
	import { createZip, uniqueNames, type ZipEntry } from '$lib/files/zip';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import {
		canvasToBlob,
		carryOver,
		cropRectFor,
		formatBytes,
		naturalSizeFor,
		render,
		type Size
	} from './render';
	import {
		createRegion,
		initialState,
		type EditState,
		type Region,
		type RegionEffect,
		type RegionShape,
		type Rotation
	} from './types';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	/* Previews render at most this many pixels on the long edge; export always renders at 1:1. */
	const MAX_PREVIEW = 1400;

	const TABS = ['transform', 'filters', 'effects', 'export'] as const;
	type Tab = (typeof TABS)[number];

	const TAB_LABELS: Record<Tab, Parameters<Translate>[0]> = {
		transform: 'editor.tabTransform',
		filters: 'editor.tabFilters',
		effects: 'editor.tabEffects',
		export: 'editor.tabExport'
	};

	const FORMATS = [
		{ mime: 'image/png', label: 'PNG', ext: 'png', lossy: false },
		{ mime: 'image/jpeg', label: 'JPEG', ext: 'jpg', lossy: true },
		{ mime: 'image/webp', label: 'WebP', ext: 'webp', lossy: true }
	];

	interface Item {
		id: string;
		name: string;
		url: string;
		image: HTMLImageElement;
		size: Size;
	}

	let items = $state<Item[]>([]);
	let activeIndex = $state(0);
	/** One edit state drives every image in the queue; it is re-anchored per image size. */
	let edit = $state<EditState | null>(null);
	let tab = $state<Tab>('transform');
	let lockAspect = $state(true);
	let problem = $state<string | null>(null);
	let dragging = $state(false);
	let carried = $state(false);

	let format = $state(FORMATS[0].mime);
	let quality = $state(90);
	let estimate = $state<string | null>(null);
	let progress = $state<{ done: number; total: number } | null>(null);

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let fileInput = $state<HTMLInputElement | null>(null);
	let previewMatrix: DOMMatrix | null = null;

	/** Selection rectangle in canvas pixels while the pointer is down. */
	let selection = $state<{ x: number; y: number; width: number; height: number } | null>(null);
	let dragOrigin: { x: number; y: number } | null = null;

	const active = $derived(items[activeIndex] ?? null);
	const original = $derived<Size>(active?.size ?? { width: 0, height: 0 });
	const activeFormat = $derived(FORMATS.find((entry) => entry.mime === format) ?? FORMATS[0]);

	const natural = $derived.by(() =>
		active && edit ? naturalSizeFor(active.size, edit) : { width: 0, height: 0 }
	);

	const scalePercent = $derived(
		natural.width && edit ? Math.round((edit.width / natural.width) * 100) : 100
	);

	const activeCrop = $derived(active && edit ? cropRectFor(active.size, edit) : null);

	async function addFiles(files: FileList | File[] | null | undefined) {
		const candidates = Array.from(files ?? []);
		if (candidates.length === 0) return;

		problem = null;
		const accepted: Item[] = [];
		let rejected = false;

		for (const file of candidates) {
			if (!file.type.startsWith('image/')) {
				rejected = true;
				continue;
			}

			const url = URL.createObjectURL(file);
			const image = new Image();
			image.src = url;

			try {
				await image.decode();
			} catch {
				URL.revokeObjectURL(url);
				rejected = true;
				continue;
			}

			// An SVG with no intrinsic size gives 0×0 and would render as a blank canvas.
			if (!image.naturalWidth || !image.naturalHeight) {
				URL.revokeObjectURL(url);
				rejected = true;
				continue;
			}

			accepted.push({
				id: crypto.randomUUID(),
				name: file.name.replace(/\.[^.]+$/, '') || 'image',
				url,
				image,
				size: { width: image.naturalWidth, height: image.naturalHeight }
			});
		}

		if (rejected && accepted.length === 0) {
			problem = t('ui.unsupportedFile');
			return;
		}

		const wasEmpty = items.length === 0;
		items = [...items, ...accepted];

		if (wasEmpty && accepted.length > 0) {
			activeIndex = 0;
			edit = initialState(accepted[0].size.width, accepted[0].size.height);
			carried = false;
		}
	}

	/** Switching images keeps the settings, re-anchored to the new dimensions. */
	function selectImage(index: number) {
		const next = items[index];
		if (!next || index === activeIndex) return;

		if (edit && active) {
			const from = active.size;
			const to = next.size;
			if (from.width !== to.width || from.height !== to.height) {
				edit = carryOver(edit, from, to);
			}
			carried = true;
		}

		activeIndex = index;
		selection = null;
	}

	function removeImage(index: number) {
		const target = items[index];
		if (!target) return;

		URL.revokeObjectURL(target.url);
		const remaining = items.filter((_, position) => position !== index);
		const nextIndex = Math.min(activeIndex > index ? activeIndex - 1 : activeIndex, Math.max(0, remaining.length - 1));

		items = remaining;

		if (remaining.length === 0) {
			edit = null;
			activeIndex = 0;
			carried = false;
			selection = null;
			return;
		}

		const from = target.size;
		const to = remaining[nextIndex].size;
		if (edit && (from.width !== to.width || from.height !== to.height)) {
			edit = carryOver(edit, from, to);
		}
		activeIndex = nextIndex;
		selection = null;
	}

	function drawRegionOutlines(
		ctx: CanvasRenderingContext2D,
		state: EditState,
		crop: { x: number; y: number },
		matrix: DOMMatrix
	) {
		if (state.regions.length === 0) return;

		ctx.save();
		ctx.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
		ctx.lineWidth = 2 / Math.max(0.001, Math.hypot(matrix.a, matrix.b));
		ctx.setLineDash([ctx.lineWidth * 4, ctx.lineWidth * 3]);

		for (const region of state.regions) {
			const x = region.x - crop.x;
			const y = region.y - crop.y;

			ctx.beginPath();
			if (region.shape === 'ellipse') {
				ctx.ellipse(
					x + region.width / 2,
					y + region.height / 2,
					region.width / 2,
					region.height / 2,
					0,
					0,
					Math.PI * 2
				);
			} else {
				ctx.rect(x, y, region.width, region.height);
			}

			// Stroked twice so the guide stays visible over both light and dark pixels.
			ctx.strokeStyle = 'rgba(0,0,0,0.85)';
			ctx.stroke();
			ctx.lineDashOffset = ctx.lineWidth * 4;
			ctx.strokeStyle = 'rgba(255,255,255,0.85)';
			ctx.stroke();
			ctx.lineDashOffset = 0;
		}

		ctx.restore();
	}

	$effect(() => {
		if (!active || !edit || !canvasEl) return;

		const scale = Math.min(1, MAX_PREVIEW / Math.max(edit.width, edit.height));
		const result = render(active.image, edit, scale);
		previewMatrix = result.matrix;

		canvasEl.width = result.canvas.width;
		canvasEl.height = result.canvas.height;
		const ctx = canvasEl.getContext('2d');
		if (!ctx) return;
		ctx.drawImage(result.canvas, 0, 0);

		// Guides live on the displayed copy only — they are never part of an export.
		drawRegionOutlines(ctx, edit, cropRectFor(active.size, edit), result.matrix);
	});

	/* The export size is a real encode, so it only runs while that tab is open, debounced. */
	$effect(() => {
		if (tab !== 'export' || !active || !edit) {
			estimate = null;
			return;
		}

		const snapshot = $state.snapshot(edit) as EditState;
		const image = active.image;
		const mime = format;
		const q = quality;
		let cancelled = false;

		const timer = setTimeout(async () => {
			try {
				const { canvas } = render(image, snapshot, 1);
				const blob = await canvasToBlob(canvas, mime, q / 100);
				if (!cancelled) estimate = formatBytes(blob.size, BCP47[locale]);
			} catch {
				if (!cancelled) estimate = null;
			}
		}, 400);

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	});

	$effect(() => () => items.forEach((item) => URL.revokeObjectURL(item.url)));

	function setWidth(value: number) {
		if (!edit) return;
		const width = Math.max(1, Math.round(value));
		edit.width = width;
		if (lockAspect && natural.width) {
			edit.height = Math.max(1, Math.round(width * (natural.height / natural.width)));
		}
	}

	function setHeight(value: number) {
		if (!edit) return;
		const height = Math.max(1, Math.round(value));
		edit.height = height;
		if (lockAspect && natural.height) {
			edit.width = Math.max(1, Math.round(height * (natural.width / natural.height)));
		}
	}

	function setScale(percent: number) {
		if (!edit) return;
		edit.width = Math.max(1, Math.round((natural.width * percent) / 100));
		edit.height = Math.max(1, Math.round((natural.height * percent) / 100));
	}

	/** Re-fits the output box to the current geometry, keeping the user's chosen zoom. */
	function refitOutput(next: EditState, percent: number) {
		const size = naturalSizeFor(original, next);
		next.width = Math.max(1, Math.round((size.width * percent) / 100));
		next.height = Math.max(1, Math.round((size.height * percent) / 100));
	}

	function rotate(direction: -1 | 1) {
		if (!edit) return;
		const percent = scalePercent;
		edit.rotation = ((((edit.rotation + direction * 90) % 360) + 360) % 360) as Rotation;
		refitOutput(edit, percent);
	}

	function flip(axis: 'h' | 'v') {
		if (!edit) return;
		if (axis === 'h') edit.flipH = !edit.flipH;
		else edit.flipV = !edit.flipV;
	}

	function setSkew(axis: 'x' | 'y', value: number) {
		if (!edit) return;
		const percent = scalePercent;
		if (axis === 'x') edit.skewX = value;
		else edit.skewY = value;
		refitOutput(edit, percent);
	}

	function canvasPoint(clientX: number, clientY: number): DOMPoint {
		const rect = canvasEl!.getBoundingClientRect();
		return new DOMPoint(
			((clientX - rect.left) / rect.width) * canvasEl!.width,
			((clientY - rect.top) / rect.height) * canvasEl!.height
		);
	}

	/** Canvas pixels → source pixels, by inverting the matrix the preview was drawn with. */
	function toSource(point: DOMPoint): DOMPoint {
		const local = previewMatrix!.inverse().transformPoint(point);
		const crop = activeCrop!;
		return new DOMPoint(local.x + crop.x, local.y + crop.y);
	}

	/** The current drag, expressed as a rectangle in source pixels and clamped to the image. */
	function selectionInSource() {
		if (!selection || !previewMatrix || !activeCrop) return null;
		if (selection.width < 2 || selection.height < 2) return null;

		const corners = [
			[selection.x, selection.y],
			[selection.x + selection.width, selection.y],
			[selection.x + selection.width, selection.y + selection.height],
			[selection.x, selection.y + selection.height]
		].map(([x, y]) => toSource(new DOMPoint(x, y)));

		const xs = corners.map((point) => point.x);
		const ys = corners.map((point) => point.y);

		const x = Math.max(0, Math.round(Math.min(...xs)));
		const y = Math.max(0, Math.round(Math.min(...ys)));
		const right = Math.min(original.width, Math.round(Math.max(...xs)));
		const bottom = Math.min(original.height, Math.round(Math.max(...ys)));

		if (right - x < 1 || bottom - y < 1) return null;
		return { x, y, width: right - x, height: bottom - y };
	}

	function onPointerDown(event: PointerEvent) {
		if (!canvasEl || !edit) return;
		canvasEl.setPointerCapture(event.pointerId);
		const point = canvasPoint(event.clientX, event.clientY);
		dragOrigin = { x: point.x, y: point.y };
		selection = { x: point.x, y: point.y, width: 0, height: 0 };
	}

	function onPointerMove(event: PointerEvent) {
		if (!dragOrigin || !canvasEl) return;
		const point = canvasPoint(event.clientX, event.clientY);
		selection = {
			x: Math.min(dragOrigin.x, point.x),
			y: Math.min(dragOrigin.y, point.y),
			width: Math.abs(point.x - dragOrigin.x),
			height: Math.abs(point.y - dragOrigin.y)
		};
	}

	function onPointerUp() {
		dragOrigin = null;
	}

	function applySelection() {
		const area = selectionInSource();
		if (!area || !edit) return;

		const percent = scalePercent;
		edit.crop = area;
		refitOutput(edit, percent);
		selection = null;
	}

	function setCrop(field: 'x' | 'y' | 'width' | 'height', value: number) {
		if (!edit || !activeCrop) return;
		const current = { ...activeCrop };
		const next = Math.max(field === 'width' || field === 'height' ? 1 : 0, Math.round(value));

		current[field] = next;
		current.x = Math.min(current.x, original.width - 1);
		current.y = Math.min(current.y, original.height - 1);
		current.width = Math.min(current.width, original.width - current.x);
		current.height = Math.min(current.height, original.height - current.y);

		const percent = scalePercent;
		edit.crop = current;
		refitOutput(edit, percent);
	}

	function addRegionFromSelection(effect: RegionEffect) {
		if (!edit) return;
		const area = selectionInSource();
		if (!area) return;

		edit.regions = [...edit.regions, createRegion(effect, area)];
		selection = null;
	}

	/** Keyboard path: drops a region in the middle, to be positioned with the number fields. */
	function addRegionCentred(effect: RegionEffect) {
		if (!edit || !activeCrop) return;
		const crop = activeCrop;
		const width = Math.max(1, Math.round(crop.width / 3));
		const height = Math.max(1, Math.round(crop.height / 3));

		edit.regions = [
			...edit.regions,
			createRegion(effect, {
				x: Math.round(crop.x + (crop.width - width) / 2),
				y: Math.round(crop.y + (crop.height - height) / 2),
				width,
				height
			})
		];
	}

	function updateRegion(id: string, patch: Partial<Region>) {
		if (!edit) return;
		edit.regions = edit.regions.map((region) => {
			if (region.id !== id) return region;

			const next = { ...region, ...patch };
			next.x = Math.min(Math.max(0, next.x), Math.max(0, original.width - 1));
			next.y = Math.min(Math.max(0, next.y), Math.max(0, original.height - 1));
			next.width = Math.max(1, Math.min(next.width, original.width - next.x));
			next.height = Math.max(1, Math.min(next.height, original.height - next.y));
			return next;
		});
	}

	function removeRegion(id: string) {
		if (!edit) return;
		edit.regions = edit.regions.filter((region) => region.id !== id);
	}

	function clearSelection() {
		selection = null;
	}

	function resetAll() {
		if (!active) return;
		edit = initialState(active.size.width, active.size.height);
		selection = null;
		carried = false;
	}

	function save(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();

		// Revoking in the same tick can cancel the download before the browser reads it.
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	async function exportImage() {
		if (!active || !edit) return;
		try {
			const { canvas } = render(active.image, edit, 1);
			const blob = await canvasToBlob(canvas, activeFormat.mime, quality / 100);
			save(blob, `${active.name}.${activeFormat.ext}`);
		} catch {
			problem = t('ui.error');
		}
	}

	async function exportAll() {
		if (!active || !edit || items.length === 0) return;

		progress = { done: 0, total: items.length };
		const names = uniqueNames(items.map((item) => `${item.name}.${activeFormat.ext}`));
		const entries: ZipEntry[] = [];

		try {
			for (const [index, item] of items.entries()) {
				const state =
					index === activeIndex ? edit : carryOver(edit, active.size, item.size);
				const { canvas } = render(item.image, state, 1);
				const blob = await canvasToBlob(canvas, activeFormat.mime, quality / 100);

				entries.push({ name: names[index], data: new Uint8Array(await blob.arrayBuffer()) });
				progress = { done: index + 1, total: items.length };

				// Yield between images so the progress text actually repaints.
				await new Promise((resolve) => setTimeout(resolve, 0));
			}

			save(createZip(entries), 'webtools-images.zip');
		} catch {
			problem = t('ui.error');
		} finally {
			progress = null;
		}
	}

	function onTabKey(event: KeyboardEvent, index: number) {
		const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
		if (!delta) return;
		event.preventDefault();
		const next = (index + delta + TABS.length) % TABS.length;
		tab = TABS[next];
		document.getElementById(`tab-${TABS[next]}`)?.focus();
	}

	const hasSelection = $derived(!!selection && selection.width > 2 && selection.height > 2);
</script>

{#if problem}
	<p class="problem" role="alert">{problem}</p>
{/if}

<input
	bind:this={fileInput}
	class="visually-hidden"
	type="file"
	accept="image/*"
	multiple
	tabindex={-1}
	aria-label={t('ui.chooseFiles')}
	onchange={(event) => {
		addFiles(event.currentTarget.files);
		event.currentTarget.value = '';
	}}
/>

{#if !active || !edit}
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
			addFiles(event.dataTransfer?.files);
		}}
	>
		<p class="prompt">{t('editor.dropPrompt')}</p>
		<p class="hint">{t('editor.dropHint')}</p>
		<button type="button" onclick={() => fileInput?.click()}>{t('ui.chooseFiles')}</button>
	</div>
{:else}
	<div class="editor">
		<div class="stage">
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<canvas
				bind:this={canvasEl}
				onpointerdown={onPointerDown}
				onpointermove={onPointerMove}
				onpointerup={onPointerUp}
				onpointercancel={onPointerUp}
				aria-label={t('editor.cropHint')}
			></canvas>

			{#if selection && selection.width > 1 && canvasEl}
				<div
					class="selection"
					style="
						left: {(selection.x / canvasEl.width) * 100}%;
						top: {(selection.y / canvasEl.height) * 100}%;
						width: {(selection.width / canvasEl.width) * 100}%;
						height: {(selection.height / canvasEl.height) * 100}%;
					"
				></div>
			{/if}

			<p class="sizes">
				<span>{t('editor.originalSize', { width: original.width, height: original.height })}</span>
				<span>{t('editor.currentSize', { width: edit.width, height: edit.height })}</span>
			</p>

			<section class="batch" aria-labelledby="batch-heading">
				<div class="batch-head">
					<h3 id="batch-heading">{t('editor.batch')}</h3>
					<button type="button" onclick={() => fileInput?.click()}>{t('editor.addImages')}</button>
				</div>

				{#if items.length > 1}
					<p class="hint">{t('editor.appliesToAll')}</p>
				{:else if carried}
					<p class="hint">{t('editor.settingsKept')}</p>
				{/if}

				<ul class="strip">
					{#each items as item, index (item.id)}
						<li>
							<button
								type="button"
								class="thumb"
								class:selected={index === activeIndex}
								aria-current={index === activeIndex}
								onclick={() => selectImage(index)}
							>
								<img src={item.url} alt="" />
								<span class="thumb-name">{item.name}</span>
							</button>
							<button
								type="button"
								class="thumb-remove"
								onclick={() => removeImage(index)}
								aria-label="{t('editor.removeImage')}: {item.name}"
							>
								×
							</button>
						</li>
					{/each}
				</ul>
			</section>
		</div>

		<div class="panel">
			<div class="tabs" role="tablist" aria-label={t('editor.title')}>
				{#each TABS as name, index (name)}
					<button
						id="tab-{name}"
						type="button"
						role="tab"
						aria-selected={tab === name}
						aria-controls="panel-{name}"
						tabindex={tab === name ? 0 : -1}
						class:selected={tab === name}
						onclick={() => (tab = name)}
						onkeydown={(event) => onTabKey(event, index)}
					>
						{t(TAB_LABELS[name])}
					</button>
				{/each}
			</div>

			{#if tab === 'transform'}
				<div class="tabpanel" id="panel-transform" role="tabpanel" aria-labelledby="tab-transform">
					<fieldset>
						<legend>{t('editor.crop')}</legend>
						<p class="hint">{t('editor.cropHint')}</p>

						<div class="actions">
							<button type="button" onclick={applySelection} disabled={!hasSelection}>
								{t('editor.cropApply')}
							</button>
							<button type="button" onclick={clearSelection} disabled={!selection}>
								{t('editor.cropClear')}
							</button>
						</div>

						{#if activeCrop}
							<div class="pair">
								<NumberField
									label="X"
									value={activeCrop.x}
									min={0}
									max={original.width - 1}
									oninput={(v) => setCrop('x', v)}
								/>
								<NumberField
									label="Y"
									value={activeCrop.y}
									min={0}
									max={original.height - 1}
									oninput={(v) => setCrop('y', v)}
								/>
							</div>
							<div class="pair">
								<NumberField
									label={t('editor.width')}
									value={activeCrop.width}
									max={original.width - activeCrop.x}
									oninput={(v) => setCrop('width', v)}
								/>
								<NumberField
									label={t('editor.height')}
									value={activeCrop.height}
									max={original.height - activeCrop.y}
									oninput={(v) => setCrop('height', v)}
								/>
							</div>
						{/if}
					</fieldset>

					<fieldset>
						<legend>{t('editor.rotate')}</legend>
						<div class="actions">
							<button type="button" onclick={() => rotate(-1)}>{t('editor.rotateLeft')}</button>
							<button type="button" onclick={() => rotate(1)}>{t('editor.rotateRight')}</button>
						</div>
						<div class="actions">
							<button type="button" class:selected={edit.flipH} onclick={() => flip('h')}>
								{t('editor.flipHorizontal')}
							</button>
							<button type="button" class:selected={edit.flipV} onclick={() => flip('v')}>
								{t('editor.flipVertical')}
							</button>
						</div>
					</fieldset>

					<fieldset>
						<legend>{t('editor.resize')}</legend>
						<div class="pair">
							<NumberField
								label={t('editor.width')}
								value={edit.width}
								max={20000}
								oninput={setWidth}
							/>
							<NumberField
								label={t('editor.height')}
								value={edit.height}
								max={20000}
								oninput={setHeight}
							/>
						</div>

						<label class="check">
							<input type="checkbox" bind:checked={lockAspect} />
							{t('editor.lockAspect')}
						</label>

						<Slider
							label={t('editor.scale')}
							value={scalePercent}
							min={1}
							max={400}
							display={t('editor.percent', { value: scalePercent })}
							oninput={setScale}
						/>
					</fieldset>

					<fieldset>
						<legend>{t('editor.skew')}</legend>
						<Slider
							label={t('editor.skewX')}
							value={edit.skewX}
							min={-60}
							max={60}
							display={t('editor.degrees', { value: edit.skewX })}
							oninput={(v) => setSkew('x', v)}
						/>
						<Slider
							label={t('editor.skewY')}
							value={edit.skewY}
							min={-60}
							max={60}
							display={t('editor.degrees', { value: edit.skewY })}
							oninput={(v) => setSkew('y', v)}
						/>
					</fieldset>
				</div>
			{:else if tab === 'filters'}
				<div class="tabpanel" id="panel-filters" role="tabpanel" aria-labelledby="tab-filters">
					<Slider
						label={t('editor.brightness')}
						bind:value={edit.adjustments.brightness}
						min={0}
						max={200}
						display={t('editor.percent', { value: edit.adjustments.brightness })}
					/>
					<Slider
						label={t('editor.contrast')}
						bind:value={edit.adjustments.contrast}
						min={0}
						max={200}
						display={t('editor.percent', { value: edit.adjustments.contrast })}
					/>
					<Slider
						label={t('editor.saturation')}
						bind:value={edit.adjustments.saturation}
						min={0}
						max={300}
						display={t('editor.percent', { value: edit.adjustments.saturation })}
					/>
					<Slider
						label={t('editor.hueRotate')}
						bind:value={edit.adjustments.hueRotate}
						min={0}
						max={360}
						display={t('editor.degrees', { value: edit.adjustments.hueRotate })}
					/>
					<Slider
						label={t('editor.grayscale')}
						bind:value={edit.adjustments.grayscale}
						min={0}
						max={100}
						display={t('editor.percent', { value: edit.adjustments.grayscale })}
					/>
					<Slider
						label={t('editor.sepia')}
						bind:value={edit.adjustments.sepia}
						min={0}
						max={100}
						display={t('editor.percent', { value: edit.adjustments.sepia })}
					/>
					<Slider
						label={t('editor.invert')}
						bind:value={edit.adjustments.invert}
						min={0}
						max={100}
						display={t('editor.percent', { value: edit.adjustments.invert })}
					/>
				</div>
			{:else if tab === 'effects'}
				<div class="tabpanel" id="panel-effects" role="tabpanel" aria-labelledby="tab-effects">
					<Slider
						label={t('editor.blur')}
						bind:value={edit.adjustments.blur}
						min={0}
						max={40}
						display={t('editor.pixels', { value: edit.adjustments.blur })}
					/>
					<Slider
						label={t('editor.pixelate')}
						bind:value={edit.pixelate}
						min={1}
						max={64}
						display={t('editor.pixels', { value: edit.pixelate })}
					/>

					<fieldset>
						<legend>{t('editor.regions')}</legend>
						<p class="hint">{t('editor.regionsHint')}</p>

						<div class="actions">
							<button
								type="button"
								onclick={() => addRegionFromSelection('blur')}
								disabled={!hasSelection}
							>
								{t('editor.addBlurRegion')}
							</button>
							<button
								type="button"
								onclick={() => addRegionFromSelection('pixelate')}
								disabled={!hasSelection}
							>
								{t('editor.addPixelRegion')}
							</button>
						</div>

						<div class="actions">
							<button type="button" onclick={() => addRegionCentred('blur')}>
								{t('editor.addRegion')} — {t('editor.blur')}
							</button>
							<button type="button" onclick={() => addRegionCentred('pixelate')}>
								{t('editor.addRegion')} — {t('editor.pixelate')}
							</button>
						</div>

						{#if edit.regions.length === 0}
							<p class="hint">{t('editor.noRegions')}</p>
						{:else}
							<ul class="regions">
								{#each edit.regions as region (region.id)}
									<li>
										<div class="region-head">
											<span>
												{region.effect === 'blur'
													? t('editor.regionBlurName')
													: t('editor.regionPixelName')}
											</span>
											<button type="button" onclick={() => removeRegion(region.id)}>
												{t('editor.removeRegion')}
											</button>
										</div>

										<label class="inline">
											{t('editor.shape')}
											<select
												value={region.shape}
												onchange={(event) =>
													updateRegion(region.id, {
														shape: event.currentTarget.value as RegionShape
													})}
											>
												<option value="rect">{t('editor.shapeRect')}</option>
												<option value="ellipse">{t('editor.shapeEllipse')}</option>
											</select>
										</label>

										<Slider
											label={t('editor.regionStrength')}
											value={region.strength}
											min={region.effect === 'blur' ? 1 : 2}
											max={region.effect === 'blur' ? 60 : 80}
											display={t('editor.pixels', { value: region.strength })}
											oninput={(v) => updateRegion(region.id, { strength: v })}
										/>

										<div class="pair">
											<NumberField
												label="X"
												value={region.x}
												min={0}
												max={original.width - 1}
												oninput={(v) => updateRegion(region.id, { x: Math.round(v) })}
											/>
											<NumberField
												label="Y"
												value={region.y}
												min={0}
												max={original.height - 1}
												oninput={(v) => updateRegion(region.id, { y: Math.round(v) })}
											/>
										</div>
										<div class="pair">
											<NumberField
												label={t('editor.width')}
												value={region.width}
												max={original.width - region.x}
												oninput={(v) => updateRegion(region.id, { width: Math.round(v) })}
											/>
											<NumberField
												label={t('editor.height')}
												value={region.height}
												max={original.height - region.y}
												oninput={(v) => updateRegion(region.id, { height: Math.round(v) })}
											/>
										</div>
									</li>
								{/each}
							</ul>
						{/if}
					</fieldset>
				</div>
			{:else}
				<div class="tabpanel" id="panel-export" role="tabpanel" aria-labelledby="tab-export">
					<fieldset>
						<legend>{t('editor.format')}</legend>
						<div class="actions">
							{#each FORMATS as option (option.mime)}
								<button
									type="button"
									class:selected={format === option.mime}
									aria-pressed={format === option.mime}
									onclick={() => (format = option.mime)}
								>
									{option.label}
								</button>
							{/each}
						</div>
					</fieldset>

					{#if activeFormat.lossy}
						<Slider
							label={t('editor.quality')}
							bind:value={quality}
							min={1}
							max={100}
							display={t('editor.percent', { value: quality })}
						/>
					{/if}

					<p class="estimate" aria-live="polite">
						{#if progress}
							{t('editor.exporting', { done: progress.done, total: progress.total })}
						{:else if estimate}
							{t('editor.estimatedSize', { size: estimate })}
						{:else}
							{t('ui.working')}
						{/if}
					</p>

					<button type="button" class="primary" onclick={exportImage} disabled={!!progress}>
						{t('editor.exportAs', { format: activeFormat.label })}
					</button>

					{#if items.length > 1}
						<button type="button" class="primary" onclick={exportAll} disabled={!!progress}>
							{t('editor.exportAll', { count: items.length })}
						</button>
					{/if}
				</div>
			{/if}

			<div class="footer-actions">
				<button type="button" onclick={resetAll}>{t('editor.resetAll')}</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0 0 var(--gutter);
	}

	.dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: calc(var(--unit) * 3);
		padding: calc(var(--unit) * 20) calc(var(--unit) * 4);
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

	.hint {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.editor {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22rem;
		gap: var(--gutter);
		align-items: start;
	}

	@media (max-width: 60rem) {
		.editor {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.stage {
		position: relative;
		background: var(--surface);
		padding: var(--gutter);
	}

	canvas {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 0 auto;
		touch-action: none;
		cursor: crosshair;
		/* A checker under transparency, so a PNG's alpha is visible rather than guessed. */
		background-image:
			linear-gradient(45deg, var(--surface-2) 25%, transparent 25%),
			linear-gradient(-45deg, var(--surface-2) 25%, transparent 25%),
			linear-gradient(45deg, transparent 75%, var(--surface-2) 75%),
			linear-gradient(-45deg, transparent 75%, var(--surface-2) 75%);
		background-size: 16px 16px;
		background-position:
			0 0,
			0 8px,
			8px -8px,
			-8px 0;
	}

	.selection {
		position: absolute;
		border: 1px dashed var(--on-accent);
		outline: 1px dashed #000;
		background: rgb(255 255 255 / 0.15);
		pointer-events: none;
	}

	.sizes {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 4);
		margin: calc(var(--unit) * 3) 0 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.batch {
		margin-top: calc(var(--unit) * 4);
		padding-top: calc(var(--unit) * 3);
		border-top: 1px solid var(--rule);
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
	}

	.batch-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
	}

	.batch-head h3 {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.strip {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.strip li {
		position: relative;
	}

	.thumb {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		width: 92px;
		padding: calc(var(--unit));
		border: 1px solid var(--rule);
		background: var(--bg);
		cursor: pointer;
	}

	.thumb img {
		display: block;
		width: 100%;
		height: 56px;
		object-fit: cover;
	}

	/* Full-strength text on the panel background: at this size a muted grey would
	   sit too close to the 4.5:1 floor once the thumbnail is behind it. */
	.thumb-name {
		font-size: 0.75rem;
		color: var(--text);
		background: var(--bg);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.thumb.selected {
		border-color: var(--accent-cobalt);
		outline: 2px solid var(--accent-cobalt);
	}

	/* 24px is the WCAG 2.2 minimum target size; anything smaller fails 2.5.8. */
	.thumb-remove {
		position: absolute;
		top: -8px;
		right: -8px;
		width: 24px;
		height: 24px;
		padding: 0;
		line-height: 1;
		background: var(--bg);
		border: 1px solid var(--rule);
		cursor: pointer;
	}

	.panel {
		background: var(--surface);
		padding: var(--gutter);
	}

	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 1px;
		margin-bottom: calc(var(--unit) * 4);
	}

	.tabs button {
		flex: 1;
		background: transparent;
		border: 0;
		border-bottom: 2px solid transparent;
		padding: calc(var(--unit) * 2);
		font-size: var(--step-small);
		color: var(--text-muted);
		cursor: pointer;
	}

	/* Tabs opt out of the generic pressed-button fill — they mark selection with the rule below. */
	.tabs button.selected {
		background: transparent;
		color: var(--text);
		border-bottom-color: var(--accent-cobalt);
	}

	.tabpanel {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 4);
	}

	fieldset {
		border: 0;
		border-top: 1px solid var(--rule);
		margin: 0;
		padding: calc(var(--unit) * 3) 0 0;
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 3);
	}

	legend {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		padding: 0;
	}

	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: calc(var(--unit) * 2);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	.regions {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 3);
	}

	.regions li {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
		padding: calc(var(--unit) * 3);
		background: var(--bg);
		border-left: 3px solid var(--accent-violet);
	}

	.region-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
	}

	.inline {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	select {
		background: var(--bg);
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit)) calc(var(--unit) * 2);
		font-size: var(--step-small);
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

	button:hover:not(:disabled) {
		border-color: var(--text);
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	button.selected {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}

	button.primary {
		background: var(--accent-cobalt);
		color: var(--on-accent);
		border-color: var(--accent-cobalt);
		padding: calc(var(--unit) * 3);
	}

	.check {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
	}

	.estimate {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.footer-actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
		margin-top: calc(var(--unit) * 5);
		padding-top: calc(var(--unit) * 4);
		border-top: 1px solid var(--rule);
	}
</style>
