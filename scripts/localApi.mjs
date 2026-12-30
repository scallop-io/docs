// Dev and preview only: Vercel runs api/ on the real site.
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';

const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const PATHS = ['/api/mcp', ...rewrites.map(({ source }) => source)];

const addRoutes = ({ middlewares }) => {
	middlewares.use(async (req, res, next) => {
		if (!PATHS.includes(req.url.split('?')[0])) return next();
		try {
			// imported late: it reads src/generated/docs.json
			const handler = (await import('#api/mcp.js'))[req.method];
			if (!handler) return res.writeHead(405).end();

			const body = req.method === 'POST' ? await new Response(Readable.toWeb(req)).text() : undefined;
			const response = await handler(new Request(`http://localhost${req.url}`, { method: req.method, body }));
			res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text());
		} catch (error) {
			next(error);
		}
	});
};

export const localApi = { name: 'local-api', configureServer: addRoutes, configurePreviewServer: addRoutes };
