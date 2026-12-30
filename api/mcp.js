// Read-only MCP server without sessions (https://modelcontextprotocol.io).
import { findPage, linkTo, site } from '#api/_docs.js';
import { search } from '#api/_search.js';

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const DEFAULT_VERSION = '2025-06-18';
const MAX_INPUT_LENGTH = 500;
const EXCERPT_LENGTH = 500;

const HEADERS = {
	'access-control-allow-origin': '*',
	'access-control-allow-methods': 'POST, OPTIONS',
	'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id',
};

const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;
const INTERNAL_ERROR = -32603;

class RpcError extends Error {
	constructor(code, message) {
		super(message);
		this.code = code;
	}
}

const textResult = (text) => ({ content: [{ type: 'text', text }] });
const errorResult = (text) => ({ ...textResult(text), isError: true });

const toolInput = (name, description) => ({
	type: 'object',
	properties: { [name]: { type: 'string', description, maxLength: MAX_INPUT_LENGTH } },
	required: [name],
});
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const TOOLS = {
	searchDocumentation: {
		description:
			'Search the Scallop docs (lending, SCA and veSCA, contract addresses, Move and TypeScript guides). Takes a question or keywords, in English or Traditional Chinese. Returns the best sections with links. Use getPage to read a full page.',
		inputSchema: toolInput('query', 'What to look for'),
		annotations: { title: 'Search documentation', ...readOnly },
		run: searchDocumentation,
	},
	getPage: {
		description: `Get the full Markdown of one Scallop docs page. Takes a URL, such as ${site}/scallop-lend/lending. A URL with a #anchor returns only that section.`,
		inputSchema: toolInput('url', 'The URL of the page'),
		annotations: { title: 'Get page content', ...readOnly },
		run: getPage,
	},
};

function searchDocumentation({ query }) {
	const results = search(query).map(({ page, section }) =>
		[
			`Title: ${page.title}${section.heading ? ` > ${section.heading}` : ''}`,
			`Link: ${linkTo(page, section.anchor)}`,
			`Content: ${section.text.slice(0, EXCERPT_LENGTH)}`,
		].join('\n'),
	);
	return textResult(results.length ? results.join('\n\n---\n\n') : `No results for "${query}".`);
}

function getPage({ url }) {
	const found = findPage(url);
	if (!found) return errorResult(`Page not found: ${url}. Use searchDocumentation to find it.`);

	const { page, anchor } = found;
	const linked = page.sections.filter((section) => anchor && section.anchor === anchor);
	const sections = linked.length ? linked : page.sections;
	const markdown = sections.map(({ level, heading, text }) =>
		heading ? `${'#'.repeat(level)} ${heading}\n\n${text}` : text,
	);
	return textResult([`# ${page.title}`, ...markdown].join('\n\n'));
}

const METHODS = {
	initialize: ({ protocolVersion }) => ({
		protocolVersion: VERSIONS.includes(protocolVersion) ? protocolVersion : DEFAULT_VERSION,
		capabilities: { tools: {} },
		serverInfo: { name: 'scallop-docs', title: 'Scallop Docs', version: '1.0.0' },
	}),
	ping: () => ({}),
	'tools/list': () => ({
		tools: Object.entries(TOOLS).map(([name, { run, ...tool }]) => ({ name, ...tool })),
	}),
	'tools/call': callTool,
};

function callTool({ name, arguments: input }) {
	if (!Object.hasOwn(TOOLS, name)) throw new RpcError(INVALID_PARAMS, `Unknown tool: ${name}`);
	const tool = TOOLS[name];
	const [key] = tool.inputSchema.required;
	const value = input?.[key];
	if (typeof value !== 'string' || !value.trim() || value.length > MAX_INPUT_LENGTH) {
		return errorResult(`"${key}" must be text, 1 to ${MAX_INPUT_LENGTH} characters.`);
	}
	return tool.run(input);
}

const reply = (body, status = 200) =>
	Response.json({ jsonrpc: '2.0', ...body }, { status, headers: HEADERS });
const replyError = (id, code, message, status) => reply({ id, error: { code, message } }, status);

export async function POST(request) {
	const message = await request.json().catch(() => undefined);
	if (message === undefined) return replyError(null, PARSE_ERROR, 'Not valid JSON', 400);
	if (typeof message?.method !== 'string')
		return replyError(null, INVALID_REQUEST, 'Not a valid request', 400);

	const { id, method, params } = message;
	if (id === undefined) return new Response(null, { status: 202, headers: HEADERS }); // notices get no answer

	try {
		if (!Object.hasOwn(METHODS, method)) throw new RpcError(METHOD_NOT_FOUND, `Unknown method: ${method}`);
		return reply({ id, result: METHODS[method](params ?? {}) });
	} catch (error) {
		if (error instanceof RpcError) return replyError(id, error.code, error.message);
		console.error(error);
		return replyError(id, INTERNAL_ERROR, 'Internal error');
	}
}

export const OPTIONS = () => new Response(null, { status: 204, headers: HEADERS });

export const GET = () =>
	new Response(`This is an MCP server for AI apps. Read the docs at ${site}\n`, {
		status: 405,
		headers: { ...HEADERS, allow: 'POST, OPTIONS' },
	});
