import { execFileSync } from 'node:child_process';

const git = (...args) =>
	execFileSync('git', ['-c', 'core.quotepath=off', ...args], {
		encoding: 'utf8',
		maxBuffer: 100 * 1024 * 1024,
	});

/** Source file -> date of its newest commit. */
export function readLastUpdated() {
	const dates = new Map();
	// shallow clones give wrong dates (vercel.json fetches full history)
	if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
		console.warn('Shallow clone: pages get no "Last updated" date');
		return dates;
	}

	// newest first: "@date", then the files in that commit
	let date;
	for (const line of git('log', '--format=@%cI', '--name-only', '--', 'en', 'zh').split('\n')) {
		if (line.startsWith('@')) date = line.slice(1);
		else if (line && !dates.has(line)) dates.set(line, date);
	}
	return dates;
}
