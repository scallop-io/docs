import assert from 'node:assert/strict';
import { test } from 'node:test';
import { POST } from '#api/mcp.js';

async function send(body) {
	const response = await POST(new Request('http://localhost/mcp', { method: 'POST', body }));
	return response.json();
}
const call = (method, params) => send(JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }));

async function useTool(name, input) {
	const { result } = await call('tools/call', { name, arguments: input });
	return { text: result.content[0].text, isError: result.isError };
}

test('starts with the version the client asks for', async () => {
	const { result } = await call('initialize', { protocolVersion: '2025-03-26' });
	assert.equal(result.protocolVersion, '2025-03-26');
});

test('lists both tools', async () => {
	const { result } = await call('tools/list');
	assert.deepEqual(
		result.tools.map((tool) => tool.name),
		['searchDocumentation', 'getPage'],
	);
});

test('searches in English and Chinese', async () => {
	assert.match(
		(await useTool('searchDocumentation', { query: 'how do I get veSCA' })).text,
		/\/token\/vesca/,
	);
	assert.match((await useTool('searchDocumentation', { query: '怎麼避免清算' })).text, /\/zh\//);
});

test('splits Chinese from the English word next to it', async () => {
	const { text } = await useTool('searchDocumentation', { query: 'veSCA是什麼' });
	assert.equal(text, (await useTool('searchDocumentation', { query: 'veSCA 是什麼' })).text);
});

test('reads a page', async () => {
	assert.match((await useTool('getPage', { url: '/scallop-lend/lending' })).text, /^# Lending/);
});

test('rejects bad input', async () => {
	assert.equal((await send('{')).error.code, -32700);
	assert.equal((await call('nope')).error.code, -32601);
	assert.equal((await call('tools/call', { name: 'nope' })).error.code, -32602);
	assert.ok((await useTool('searchDocumentation', {})).isError);
	assert.ok((await useTool('getPage', { url: '/%' })).isError);
	assert.ok((await useTool('getPage', { url: 'https://example.com/token/vesca' })).isError);
});
