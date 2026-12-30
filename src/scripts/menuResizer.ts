const DEFAULT_WIDTH = 304;
const MIN_WIDTH = 200;
const HIDE_BELOW = 140;
const KEY_STEP = 20;

const root = document.documentElement;
const pane = document.querySelector<HTMLElement>('#starlight__sidebar');
const resizer = document.querySelector<HTMLElement>('.menu-resizer');
const showButton = document.querySelector<HTMLElement>('.menu-show');

if (pane && resizer && showButton) {
	const maxWidth = () => Math.max(DEFAULT_WIDTH, Math.min(480, innerWidth * 0.35));
	const measure = () => (root.hasAttribute('data-menu-hidden') ? 0 : pane.getBoundingClientRect().width);
	let width = measure();

	const setWidth = (wanted: number) => {
		width = wanted < HIDE_BELOW ? 0 : Math.round(Math.min(maxWidth(), Math.max(MIN_WIDTH, wanted)));
		root.setAttribute('data-menu-ready', ''); // no animation while the page loads
		root.style.setProperty('--menu-width', `${width}px`);
		root.toggleAttribute('data-menu-hidden', width === 0);
		describe();
	};
	const describe = () => {
		resizer.ariaValueNow = String(Math.round(width));
		resizer.ariaValueMax = String(Math.round(maxWidth()));
	};
	const save = () => {
		try {
			localStorage.setItem('menu-width', String(Math.round(width)));
		} catch {
			// storage is blocked
		}
	};

	describe();

	resizer.addEventListener('pointerdown', (event) => {
		if (event.button !== 0) return;
		event.preventDefault(); // no text selection
		const offset = measure() - event.clientX;
		const drag = new AbortController();
		const stop = () => {
			drag.abort();
			root.removeAttribute('data-menu-resizing');
			save();
		};
		root.setAttribute('data-menu-resizing', '');
		// on window: the line is gone while the menu is hidden
		window.addEventListener('pointermove', (move) => setWidth(move.clientX + offset), drag);
		window.addEventListener('pointerup', stop, drag);
		window.addEventListener('pointercancel', stop, drag);
	});

	resizer.addEventListener('dblclick', () => {
		setWidth(DEFAULT_WIDTH);
		save();
	});

	resizer.addEventListener('keydown', (event) => {
		const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[event.key];
		if (!step) return;
		event.preventDefault();
		const wanted = width + step;
		setWidth(wanted < MIN_WIDTH ? 0 : wanted);
		save();
		if (width === 0) showButton.focus();
	});

	showButton.addEventListener('click', () => {
		setWidth(DEFAULT_WIDTH);
		save();
		resizer.focus({ focusVisible: false } as FocusOptions);
	});
}

export {}; // makes this file a module
