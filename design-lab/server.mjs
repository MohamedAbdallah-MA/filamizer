import { createServer } from 'node:http';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const root = fileURLToPath(new URL('.', import.meta.url));
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ...['app', 'model', 'editor', 'panel', 'review', 'versions'].map(name => [`/${name}.mjs`, [`${name}.mjs`, 'text/javascript']]),
  ['/lab.css', ['lab.css', 'text/css']],
]);

const statuses = ['open', 'awaiting review', 'resolved'];
const kinds = ['element', 'component', 'page', 'layout', 'global', 'token', 'region'];
const categories = ['Visual design', 'UX', 'Layout', 'Typography', 'Color', 'Accessibility', 'Responsiveness', 'Interaction', 'Bug', 'Feature suggestion'];
const priorities = ['Normal', 'High', 'Low'];
const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const fieldList = (object, fields) => Object.fromEntries(fields.map(field => [field, clean(object?.[field], 240)]));
const metrics = (object, fields) => Object.fromEntries(fields.map(field => [field, Number.isFinite(object?.[field]) ? Math.round(object[field]) : 0]));

function contextFrom(input) {
  const fields = fieldList(input, ['concept', 'version', 'screen', 'component', 'target', 'selector', 'source', 'tag', 'label', 'mode', 'direction', 'skin', 'interaction', 'screenshot']);
  if (!fields.concept || !fields.version || !fields.screen) throw Object.assign(new Error('Concept, version and screen are required.'), { status: 422 });
  return {
    ...fields,
    rect: metrics(input.rect, ['x', 'y', 'width', 'height']),
    viewport: metrics(input.viewport, ['width', 'height', 'frameWidth']),
    scroll: metrics(input.scroll, ['x', 'y', 'target']),
    tokens: fieldList(input.tokens, ['skin', 'primary', 'background', 'surface', 'input', 'text', 'muted', 'font', 'radius', 'density', 'backdrop']),
  };
}

function markdown(entries) {
  const lines = ['# Filamizer Design Lab feedback', '', 'Generated from annotations.json. Edit entries through the Design Lab.', ''];
  for (const entry of entries) {
    const c = entry.context;
    const quote = value => value.split(/\r?\n/).map(line => `> ${line}`).join('\n');
    lines.push(`## ${entry.id} · ${entry.status}`, '',
      `- ${c.concept} / ${c.version} / ${c.screen} / ${entry.kind}`,
      `- Target ${c.target || 'screen'} · ${c.component || 'workspace'} · ${c.source || 'unmapped'}`,
      `- ${c.mode} · ${c.direction} · ${c.skin} · ${c.viewport.width} × ${c.viewport.height}`,
      `- ${entry.category || 'Uncategorized'} · ${entry.priority} priority`,
      `- Updated ${entry.updatedAt} · ${entry.history.length} revision(s)`, '', quote(entry.text), '');
    if (entry.note) lines.push('Resolution note', '', quote(entry.note), '');
  }
  return lines.join('\n');
}

export async function start({ port = 4317, qa = false } = {}) {
  const folder = join(root, 'feedback', ...(qa ? ['qa'] : []));
  const jsonPath = join(folder, 'annotations.json');
  const mdPath = join(folder, 'FEEDBACK.md');
  await mkdir(folder, { recursive: true });
  let entries;
  try { entries = JSON.parse(await readFile(jsonPath, 'utf8')).annotations; }
  catch (error) { if (error.code !== 'ENOENT') throw error; entries = []; }
  async function atomic(path, content) {
    const temporary = `${path}.${randomUUID()}.tmp`;
    await writeFile(temporary, content, { flag: 'wx' });
    await rename(temporary, path);
  }
  async function persist(next) {
    await atomic(jsonPath, JSON.stringify({ schema: 1, annotations: next }, null, 2) + '\n');
    entries = next;
    await atomic(mdPath, markdown(entries));
  }
  await persist(entries);
  let pending = Promise.resolve();

  const server = createServer(async (request, response) => {
    const origin = `http://127.0.0.1:${server.address().port}`;
    const reply = (status, data, type = 'application/json', headers = {}) => {
      response.writeHead(status, {
        'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-src 'self' http://127.0.0.1:4318; frame-ancestors 'self'; base-uri 'none'; form-action 'self'",
        ...headers,
      });
      response.end(type === 'application/json' ? JSON.stringify(data) : data);
    };
    try {
      if (request.headers.host !== new URL(origin).host) return reply(403, { error: 'Use 127.0.0.1.' });
      const url = new URL(request.url, origin);
      if (url.origin !== origin) return reply(403, { error: 'Invalid origin.' });
      const { pathname } = url;
      if (request.method === 'GET' && assets.has(pathname)) {
        const [file, type] = assets.get(pathname);
        return reply(200, await readFile(join(root, 'prototypes', file), 'utf8'), type);
      }
      if (request.method === 'GET' && pathname === '/api/feedback') return reply(200, entries.filter(entry => !entry.deletedAt));
      if (request.method === 'GET' && pathname === '/api/feedback/export') {
        const asJson = url.searchParams.get('format') === 'json';
        return reply(200, asJson ? { schema: 1, annotations: entries } : markdown(entries), asJson ? 'application/json' : 'text/markdown', {
          'Content-Disposition': `attachment; filename="${asJson ? 'annotations.json' : 'FEEDBACK.md'}"`,
        });
      }
      const match = pathname.match(/^\/api\/feedback(?:\/([0-9a-f-]{36}))?$/);
      const creating = request.method === 'POST' && match && !match[1];
      const updating = ['PATCH', 'DELETE'].includes(request.method) && match?.[1];
      if (!creating && !updating) return reply(404, { error: 'Unknown Design Lab route.' });
      if (request.headers.origin !== origin || !request.headers['content-type']?.startsWith('application/json')) {
        return reply(403, { error: 'Same-origin JSON requests only.' });
      }
      const chunks = [];
      let bytes = 0;
      for await (const chunk of request) {
        bytes += chunk.length;
        if (bytes > 32_768) return reply(413, { error: 'Feedback payload is too large.' });
        chunks.push(chunk);
      }
      let input;
      try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
      catch { return reply(400, { error: 'Invalid JSON.' }); }
      if (!input || typeof input !== 'object' || Array.isArray(input)) return reply(422, { error: 'Expected an annotation object.' });
      const operation = pending.then(async () => {
        const current = creating ? null : entries.find(entry => entry.id === match[1] && !entry.deletedAt);
        if (!creating && !current) return reply(404, { error: 'Annotation no longer exists.' });
        if (current && current.revision !== input.revision) return reply(409, { error: 'Feedback changed. Refresh and try again.' });
        const now = new Date().toISOString();
        const deleting = request.method === 'DELETE';
        const next = deleting ? { ...current, deletedAt: now } : {
          id: current?.id ?? randomUUID(),
          kind: current?.kind ?? (kinds.includes(input.kind) ? input.kind : 'element'),
          context: current?.context ?? contextFrom(input.context),
          text: clean(input.text, 4000),
          note: clean(input.note, 2000),
          category: categories.includes(input.category) ? input.category : '',
          priority: priorities.includes(input.priority) ? input.priority : 'Normal',
          status: creating ? 'open' : statuses.includes(input.status) ? input.status : current.status,
          createdAt: current?.createdAt ?? now,
        };
        if (!next.text) return reply(422, { error: 'Enter a comment.' });
        next.updatedAt = now;
        next.revision = (current?.revision ?? 0) + 1;
        next.history = current ? [...current.history, { revision: current.revision, text: current.text, note: current.note, status: current.status, category: current.category, priority: current.priority, updatedAt: current.updatedAt }] : [];
        await persist(current ? entries.map(entry => entry.id === next.id ? next : entry) : [...entries, next]);
        reply(creating ? 201 : 200, next);
      });
      pending = operation.catch(() => {});
      await operation;
    } catch (error) {
      if (!error.status) console.error(error);
      if (!response.headersSent) reply(error.status ?? 500, { error: error.status ? error.message : 'Feedback storage is unavailable.' });
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const port = Number(process.argv[2] ?? 4317);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Choose a port between 1024 and 65535.');
  await start({ port });
  console.log(`Filamizer Design Lab at http://127.0.0.1:${port}`);
}
