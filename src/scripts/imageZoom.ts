const dialog = document.createElement('dialog');
dialog.className = 'zoom';
dialog.addEventListener('click', () => dialog.close());
document.body.append(dialog);

function open(image: HTMLImageElement) {
	const big = new Image();
	big.src = image.currentSrc || image.src;
	big.alt = image.alt;
	dialog.ariaLabel = image.alt || image.ariaLabel;
	dialog.replaceChildren(big);
	dialog.showModal();
}

for (const image of document.querySelectorAll<HTMLImageElement>('.sl-markdown-content figure img')) {
	if (image.closest('a')) continue;

	image.tabIndex = 0;
	image.role = 'button';
	image.ariaHasPopup = 'dialog';
	if (!image.alt) image.ariaLabel = document.documentElement.lang === 'en' ? 'Enlarge picture' : '放大圖片';

	image.addEventListener('click', () => open(image));
	image.addEventListener('keydown', (event) => {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		open(image);
	});
}

export {}; // makes this file a module
