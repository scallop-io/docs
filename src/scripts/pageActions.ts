const root = document.querySelector<HTMLElement>('.page-actions')!;
const menu = root.querySelector('details')!;
const dialog = root.querySelector('dialog')!;
const copyLabel = root.querySelector<HTMLElement>('button > span')!;

const timers = new WeakMap<HTMLElement, number>();

async function showResult(label: HTMLElement, copying: Promise<void>) {
	label.dataset.label ??= label.textContent!;
	const copied = await copying.then(
		() => true,
		() => false,
	);
	label.textContent = copied ? root.dataset.copied! : root.dataset.failed!;
	clearTimeout(timers.get(label));
	const reset = () => {
		label.textContent = label.dataset.label!;
	};
	timers.set(label, window.setTimeout(reset, 1500));
}

async function fetchMarkdown() {
	const response = await fetch(root.dataset.copy!);
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return new Blob([await response.text()], { type: 'text/plain' });
}

for (const button of root.querySelectorAll('[data-copy-page]')) {
	button.addEventListener('click', () => {
		menu.open = false;
		// Pass the promise: Safari blocks the copy after an await.
		showResult(copyLabel, navigator.clipboard.write([new ClipboardItem({ 'text/plain': fetchMarkdown() })]));
	});
}

for (const button of root.querySelectorAll<HTMLElement>('[data-copy-text]')) {
	button.addEventListener('click', () => {
		showResult(button, navigator.clipboard.writeText(button.dataset.copyText!));
	});
}

root.querySelector('[data-open-mcp]')!.addEventListener('click', () => {
	menu.open = false;
	dialog.showModal();
});
dialog.addEventListener('click', (event) => {
	if (event.target === dialog) dialog.close(); // click on the backdrop
});

document.addEventListener('click', (event) => {
	const target = event.target as Element;
	if (!menu.contains(target) || target.closest('.page-actions a')) menu.open = false;
});
document.addEventListener('keydown', (event) => {
	if (event.key !== 'Escape' || !menu.open) return;
	menu.open = false;
	menu.querySelector('summary')!.focus();
});

export {}; // makes this file a module
