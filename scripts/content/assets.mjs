import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { OUTPUT } from '#scripts/content/config.mjs';
import { slugify, unescapeHtml } from '#scripts/content/text.mjs';

const IMAGE_DIR = path.join(OUTPUT.public, 'img');
const PDF_DIR = path.join(OUTPUT.public, 'files');
const MAX_IMAGE_WIDTH = 1600;

const images = new Map(); // source file -> promise of { src, width, height }
const pdfs = new Map(); // URL -> content hash

const hashOf = (buffer) => createHash('sha1').update(buffer).digest('hex').slice(0, 8);

/** Takes the src as written in a page in `dir`. */
export function publishImage(dir, src) {
	const file = path.join(dir, decodeURI(unescapeHtml(src)));
	if (!images.has(file)) images.set(file, convertImage(file));
	return images.get(file);
}

async function convertImage(file) {
	const buffer = readFileSync(file);
	const { name, ext } = path.parse(file);
	const type = ext.toLowerCase();
	const base = `${slugify(name) || 'image'}-${hashOf(buffer)}`;
	mkdirSync(IMAGE_DIR, { recursive: true });

	if (type === '.svg') {
		writeFileSync(path.join(IMAGE_DIR, `${base}.svg`), buffer);
		const { width, height } = await sharp(buffer).metadata();
		return { src: `/img/${base}.svg`, width: Math.round(width), height: Math.round(height) };
	}

	const output = path.join(IMAGE_DIR, `${base}.webp`);
	if (!existsSync(output)) {
		await sharp(buffer, { animated: type === '.gif' })
			.rotate()
			.resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
			.webp({ quality: 82 })
			.toFile(output);
	}
	const { width, height, pageHeight } = await sharp(output).metadata();
	return { src: `/img/${base}.webp`, width, height: pageHeight ?? height }; // one frame of a GIF
}

export function publishPdf(file) {
	const buffer = readFileSync(file);
	const hash = hashOf(buffer);
	const fileName = `${slugify(path.basename(file, '.pdf'))}.pdf`;
	const url = `/files/${fileName}`;
	if (pdfs.has(url) && pdfs.get(url) !== hash) throw new Error(`Two different PDFs want ${url}`);
	pdfs.set(url, hash);

	mkdirSync(PDF_DIR, { recursive: true });
	writeFileSync(path.join(PDF_DIR, fileName), buffer);

	const kilobytes = buffer.length / 1024;
	const size = kilobytes < 1024 ? `${Math.round(kilobytes)}KB` : `${Math.round(kilobytes / 1024)}MB`;
	return { url, name: path.basename(file), size };
}

export async function cleanAssets() {
	const used = new Set((await Promise.all(images.values())).map((image) => path.basename(image.src)));
	for (const name of readdirSync(IMAGE_DIR)) {
		if (!used.has(name)) rmSync(path.join(IMAGE_DIR, name));
	}
	return { images: used.size, pdfs: pdfs.size };
}
