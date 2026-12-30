for (const list of document.querySelectorAll<HTMLElement>('.tabs > [role=tablist]')) {
	const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role=tab]')];

	const select = (selected: HTMLButtonElement) => {
		for (const tab of tabs) {
			const isSelected = tab === selected;
			tab.ariaSelected = String(isSelected);
			tab.tabIndex = isSelected ? 0 : -1;
			document.getElementById(tab.getAttribute('aria-controls')!)!.hidden = !isSelected;
		}
	};

	list.addEventListener('click', (event) => {
		const tab = (event.target as Element).closest<HTMLButtonElement>('[role=tab]');
		if (tab) select(tab);
	});
	list.addEventListener('keydown', (event) => {
		const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
		if (!step) return;
		const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
		const next = tabs.at((current + step) % tabs.length)!;
		select(next);
		next.focus();
	});
}
