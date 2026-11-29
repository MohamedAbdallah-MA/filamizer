import { btn, current, esc, icon, mark, opt, panelTokens, pressed, tr } from './model.mjs';

export const scenarios = {
  operations: { label: 'Operations', brand: 'Northline Facilities', records: 'Work orders', one: 'Work order', prefix: 'WO', items: ['Cooling tower inspection', 'Loading bay lighting', 'Lift maintenance', 'Fire panel inspection', 'Water pressure check', 'Door access audit', 'Generator load test', 'Lobby ventilation', 'Roof drainage survey', 'Replace corridor lights', 'Boiler pressure test', 'Warehouse sensor calibration', 'Dock seal replacement'] },
  commerce: { label: 'Commerce', brand: 'Alder Supply', records: 'Orders', one: 'Order', prefix: 'OR', items: ['Oak sample set', 'Workshop shelving', 'Linen towel bundle', 'Studio task lamp', 'Ceramic sample pack', 'Workshop hooks', 'Folding workbench', 'Canvas storage kit', 'Wall rail pair', 'Brass fittings', 'Packing paper', 'Desk organizer', 'Modular display stand'] },
  content: { label: 'Publishing', brand: 'Fieldnote Press', records: 'Articles', one: 'Article', prefix: 'AR', items: ['The city after sunset', 'An atlas of public gardens', 'Notes on repairing clothes', 'Small workshops and their tools', 'Under the old railway', 'Stories from the harbour', 'A week away from the grid', 'Where the night buses go', 'Reading old maps', 'Bread across borders', 'In the city archives', 'The history of a public square', 'Walking the northern shoreline'] },
};
const owners = ['Mariam Hassan', 'Omar Nasser', 'Daniel Park', 'Leila Farouk', 'Iman Said', 'Salma Adel'];
export const statuses = { Open: 'Open', Scheduled: 'Scheduled', Complete: 'Complete', 'Needs review': 'Needs review' };
const statusTone = { Open: 'info', Scheduled: 'warning', Complete: 'success', 'Needs review': 'danger' };
const extendedNavigation = [
  ['Service locations', 'relations'], ['Parts and materials catalog', 'list'], ['Work assignment queue', 'list'], ['Service agreements and renewals', 'relations'], ['Regional inspection schedule', 'list'], ['Staff and shift coverage', 'relations'], ['Equipment maintenance histories', 'list'], ['Procurement review', 'list'], ['Compliance documentation', 'components'], ['External partners', 'relations'], ['Fulfillment and handover notes', 'relations'], ['Operating procedures and checklists', 'components'], ['Quarterly performance reviews', 'components'], ['Maintenance backlog', 'list'], ['Audit snapshots', 'components'], ['Escalation rules and service contacts', 'components'],
];
export const screens = { dashboard: 'Dashboard', list: 'Resource table', create: 'Create record', edit: 'Edit record', view: 'Record details', relations: 'Related records', components: 'Components', auth: 'Sign in' };
export const demoRecords = () => Object.fromEntries(Object.entries(scenarios).map(([key, s]) => [key, s.items.map((name, index) => ({ id: `${s.prefix}-${2418 - index}`, name, status: Object.keys(statuses)[index % 4], owner: owners[index % owners.length], date: `2026-11-${String(28 - index).padStart(2, '0')}`, notes: 'Confirm the handover details with the assigned team before closing this record.' }))]));
const label = (u, text) => esc(tr(u, text));
const pb = (u, text, action, value, variant = '', id = '', attrs = '') => btn(label(u, text), action, value, `p-btn ${variant}`, id, attrs);
const picon = (u, name, text, action, value, id) => btn(icon(name), action, value, 'p-btn p-icon', id, `aria-label="${label(u, text)}" title="${label(u, text)}"`);
const badge = (u, status) => `<span class="status ${statusTone[status] ?? 'info'}"><i></i>${label(u, status)}</span>`;
const fmtDate = (ui, value) => new Intl.DateTimeFormat(ui.direction === 'rtl' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));

function sidebar(ui, s, look) {
  const nav = look.navigation;
  const navLabel = (ui.direction === 'rtl' ? nav.labelAr : nav.label) || tr(ui, 'Operations and regional service coordination');
  const icons = { dashboard: 'grid', records: 'records', customers: 'person', reports: 'reports', partners: 'team', components: 'layers', auth: 'lock' };
  const entry = (text, screen, id) => btn(`${icon(icons[id] ?? 'records')}<span>${label(ui, text)}</span>`, 'panel-screen', screen, 'p-btn nav-link', `panel.nav.${id}`, `${current(ui.screen === screen && id === (screen === 'list' ? 'records' : screen))} title="${label(ui, text)}"`);
  const reports = nav.hideReports === 'yes' ? '' : entry('Reporting and performance metrics', 'components', 'reports');
  const extended = ui.navigationSize === 'long' ? `<div class="p-nav-set"><p>Extended fixture navigation</p>${extendedNavigation.map(([text, screen], index) => entry(text, screen, `extended-${index}`)).join('')}</div>` : '';
  return `<aside class="p-sidebar nav-${nav.style}" ${mark('panel.sidebar', 'sidebar')} aria-label="Panel sidebar"><nav aria-label="Panel navigation"><div class="p-nav-set">${entry('Dashboard', 'dashboard', 'dashboard')}</div><div class="p-nav-set" ${mark('panel.navigation.operations', 'navigation-group')}><p>${esc(navLabel)}</p>${nav.reportsFirst === 'yes' ? reports : ''}${entry(s.records, 'list', 'records')}${entry('Customers', 'relations', 'customers')}${nav.reportsFirst === 'no' ? reports : ''}${entry('Regional teams and partner organizations', 'relations', 'partners')}</div>${extended}<div class="p-nav-set"><p>${label(ui, 'Settings')}</p>${entry('Components', 'components', 'components')}${entry('Sign in', 'auth', 'auth')}</div></nav></aside>`;
}

function topbar(u, s) {
  return `<header class="p-top" ${mark('panel.topbar', 'topbar')}>
    ${picon(u, 'menu', 'Toggle panel navigation', 'panel-nav', '', 'panel.nav-toggle')}<span class="p-brand">${esc(s.brand)}</span>
    <div class="p-top-actions">${picon(u, 'search', 'Global search', 'panel-search', '', 'panel.search')}${picon(u, 'bell', 'Notifications', 'panel-notifications', '', 'panel.notifications')}<details class="p-menu" ${mark('panel.user-menu', 'user-menu')}><summary aria-label="MH, user menu"><span>MH</span></summary><div><strong>Mariam Hassan</strong><small>Workspace administrator</small>${pb(u, 'My appearance', 'panel-personal', '', 'quiet')}${pb(u, 'Sign in', 'panel-screen', 'auth', 'quiet')}</div></details></div></header>`;
}

function dashboard(ui, s, records) {
  const counts = ['Open', 'Scheduled', 'Complete'].map(status => records.filter(record => record.status === status).length);
  const number = new Intl.NumberFormat(ui.direction === 'rtl' ? 'ar-EG' : 'en-GB');
  return `<div class="p-heading"><div><p>${label(ui, s.label)}</p><h2>${label(ui, 'Dashboard')}</h2></div>${pb(ui, 'New record', 'panel-screen', 'create', 'p-primary', 'panel.primary-action')}</div>
    <div class="p-kpis" ${mark('panel.widgets', 'stats-widget')}>${['Open', 'Scheduled', 'Complete'].map((name, index) => `<div class="p-widget"><span>${label(ui, name)}</span><strong>${number.format(counts[index])}</strong></div>`).join('')}</div>
    <section class="p-card" ${mark('panel.table.recent', 'table')}><header class="p-card-head"><h3>${label(ui, s.records)}</h3>${pb(ui, 'View all', 'panel-screen', 'list', 'quiet')}</header>${records.length ? `<div class="recent-list">${records.slice(0, 4).map(record => `<div ${mark(`panel.recent.${record.id}`, 'table-row')}><span><small>${esc(record.id)}</small>${esc(record.name)}</span>${badge(ui, record.status)}</div>`).join('')}</div>` : '<p class="p-empty">Nothing to display yet.</p>'}</section>`;
}

export function tableBody(ui, records) {
  if (ui.condition === 'loading') return '<div class="p-skeleton" role="status"><span class="sr-only">Loading records</span><i></i><i></i><i></i><i></i></div>';
  if (ui.condition === 'error') return `<div class="p-empty" role="alert"><strong>Couldn’t load records</strong><p>The simulated request failed.</p>${pb(ui, 'Retry', 'table-retry', '', 'p-primary')}</div>`;
  const [key, direction] = ui.sort.split('-');
  const term = ui.search.trim().toLowerCase();
  const matching = records.filter(record => (!ui.status || record.status === ui.status) && [record.id, record.name, record.owner].some(value => value.toLowerCase().includes(term)));
  matching.sort((a, b) => a[key].localeCompare(b[key]) * (direction === 'asc' ? 1 : -1));
  if (!matching.length) return `<div class="p-empty"><strong>${records.length ? 'No matching records' : 'No records yet'}</strong><p>${records.length ? 'Try a different search or status.' : 'Create a record to start the list.'}</p>${records.length ? pb(ui, 'Reset filters', 'table-reset', '', 'quiet') : pb(ui, 'New record', 'panel-screen', 'create', 'p-primary')}</div>`;
  const size = 5;
  const page = Math.min(ui.page, Math.ceil(matching.length / size) - 1);
  const heading = (field, name) => `<th scope="col" ${field === key ? `aria-sort="${direction === 'asc' ? 'ascending' : 'descending'}"` : ''}>${pb(ui, `${name}${key === field ? direction === 'asc' ? ' ↑' : ' ↓' : ''}`, 'table-sort', field, 'quiet')}</th>`;
  return `<div class="p-table-wrap" tabindex="0" role="region" aria-label="Scrollable resource table"><table><caption class="sr-only">Resource records</caption><thead><tr><th scope="col"><span class="sr-only">Select</span></th>${heading('id', 'Reference')}${heading('name', 'Name')}${heading('status', 'Status')}${heading('owner', 'Owner')}${heading('date', 'Updated')}<th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>${matching.slice(page * size, page * size + size).map(record => `<tr ${mark(`panel.row.${record.id}`, 'table-row')}><td><input type="checkbox" aria-label="Select ${esc(record.id)}" data-record-check="${esc(record.id)}" ${ui.selected.includes(record.id) ? 'checked' : ''}></td><td><bdi>${esc(record.id)}</bdi></td><td>${esc(record.name)}</td><td>${badge(ui, record.status)}</td><td>${esc(record.owner)}</td><td>${fmtDate(ui, record.date)}</td><td>${pb(ui, 'Edit', 'panel-edit', record.id, 'quiet', `panel.row.${record.id}.edit`)}${pb(ui, 'View', 'panel-view', record.id, 'quiet', `panel.row.${record.id}.view`)}</td></tr>`).join('')}</tbody></table></div><footer class="table-footer"><span>${page * size + 1}–${Math.min((page + 1) * size, matching.length)} of ${matching.length}</span><div class="actions">${pb(ui, 'Previous', 'table-page', -1, 'quiet', '', page === 0 ? 'disabled' : '')}${pb(ui, 'Next', 'table-page', 1, 'quiet', '', page >= Math.ceil(matching.length / size) - 1 ? 'disabled' : '')}</div></footer>`;
}

function listing(ui, s, records) {
  return `<div class="p-heading"><div><p>${label(ui, s.label)}</p><h2>${label(ui, s.records)}</h2></div>${pb(ui, 'New record', 'panel-screen', 'create', 'p-primary', 'panel.primary-action')}</div>
    <section class="p-card" ${mark('panel.resource-table', 'table')}><div class="table-tools"><label class="p-search">${icon('search')}<span class="sr-only">Search records</span><input type="search" placeholder="${label(ui, 'Search')}…" data-table-search value="${esc(ui.search)}"></label><label><span class="sr-only">Filter status</span><select data-ui="status">${opt({ '': 'All statuses', ...Object.fromEntries(Object.keys(statuses).map(key => [key, tr(ui, key)])) }, ui.status)}</select></label><div data-bulk>${bulk(ui)}</div></div><div data-table-body>${tableBody(ui, records)}</div></section>`;
}

export const bulk = ui => ui.selected.length ? pb(ui, `Review ${ui.selected.length} selected`, 'panel-bulk', '', 'p-primary', 'panel.table.bulk') : '';

const panels = (u, values) => `<nav class="p-tabs" aria-label="Record sections">${Object.entries(values).map(([id, text]) => pb(u, text, 'panel-tab', id, 'quiet', `panel.tab.${id}`, current(u.formTab === id))).join('')}</nav>`;

function info(u, record) {
  return `<dl class="p-infolist" ${mark('panel.infolist', 'infolist')}><div><dt>${label(u, 'Reference')}</dt><dd><bdi>${esc(record.id)}</bdi></dd></div><div><dt>${label(u, 'Status')}</dt><dd>${badge(u, record.status)}</dd></div><div><dt>${label(u, 'Owner')}</dt><dd>${esc(record.owner)}</dd></div><div><dt>Updated</dt><dd>${fmtDate(u, record.date)}</dd></div><div class="wide"><dt>Notes</dt><dd>${esc(record.notes)}</dd></div></dl>`;
}

function relations(ui, record) {
  return `<section class="p-card" ${mark('panel.relation-manager', 'relation-manager')}><div class="p-card-head"><h3>${label(ui, 'Relations')}</h3>${pb(ui, 'Add note', 'panel-note', record?.id ?? '', 'p-primary', 'panel.relations.create')}</div><div class="recent-list">${(record?.relations ?? ['Handover checklist', 'Site verification']).map((name, index) => `<div ${mark(`panel.relations.row.${index}`, 'relation-row')}><span>${esc(name)}</span>${pb(ui, 'View', 'panel-activity', name, 'quiet')}</div>`).join('')}</div></section>`;
}

function recordView(ui, s, record) {
  return `<div class="p-heading"><div><p>${label(ui, s.one)} <bdi>${esc(record.id)}</bdi></p><h2>${esc(record.name)}</h2></div>${pb(ui, 'Edit', 'panel-edit', record.id, 'p-primary', 'panel.primary-action')}</div>${panels(ui, { details: 'Details', relations: 'Relations' })}${ui.formTab === 'relations' ? relations(ui, record) : `<div class="p-card">${info(ui, record)}<div class="p-form-actions">${pb(ui, 'View activity', 'panel-activity', record.name, 'quiet', 'panel.record.activity')}${pb(ui, 'Archive record', 'panel-archive', record.id, 'p-danger', 'panel.record.archive')}</div></div>`}`;
}

function recordForm(ui, s, record) {
  const editing = ui.screen === 'edit';
  const values = editing ? record : { name: '', owner: '', status: 'Open', notes: '' };
  return `<div class="p-heading"><div><p>${label(ui, s.records)}</p><h2>${editing ? label(ui, 'Edit') + ' ' + esc(record.id) : label(ui, 'New record')}</h2></div></div><form class="p-card p-form" data-form="record" data-id="${editing ? esc(record.id) : ''}" novalidate ${mark('panel.record-form', 'schema-form')}><label class="field" ${mark('panel.record.name', 'text-input')}><span>${label(ui, 'Name')}</span><input required name="name" maxlength="100" value="${esc(values.name)}" aria-describedby="record-name-error"><small id="record-name-error" class="form-error"></small></label><label class="field"><span>${label(ui, 'Owner')}</span><select required name="owner" aria-describedby="record-owner-error">${opt({ '': 'Choose an owner', ...Object.fromEntries(owners.map(owner => [owner, owner])) }, values.owner)}</select><small id="record-owner-error" class="form-error"></small></label><label class="field"><span>${label(ui, 'Status')}</span><select name="status">${opt(Object.fromEntries(Object.keys(statuses).map(key => [key, tr(ui, key)])), values.status)}</select></label><label class="field wide"><span>Notes</span><textarea name="notes" maxlength="500">${esc(values.notes)}</textarea></label><div class="p-form-actions wide"><button type="submit" class="button p-btn p-primary" ${mark('panel.primary-action', 'button')}>${label(ui, 'Save')}</button>${pb(ui, 'Cancel', 'panel-screen', 'list', 'quiet')}</div></form>`;
}

function components(ui) {
  return `<div class="p-heading"><div><p>Panel primitives</p><h2>${label(ui, 'Components')}</h2></div></div>
    <section class="p-card component-card" ${mark('panel.component.actions', 'actions')}><h3>Actions and overlays</h3><div class="actions">${pb(ui, 'Open modal', 'panel-example-modal', '', 'p-primary', 'panel.component.modal')}${pb(ui, 'Open slide-over', 'panel-activity', 'Component example', '', 'panel.component.slideover')}${pb(ui, 'Send notification', 'panel-notify', '', 'quiet')}${pb(ui, 'Disabled action', 'noop', '', '', '', 'disabled')}</div><details class="p-dropdown"><summary>More actions</summary><div>${pb(ui, 'Show success message', 'panel-notify', '', 'quiet')}${pb(ui, 'Open global search', 'panel-search', '', 'quiet')}</div></details></section>
    <section class="p-card component-card" ${mark('panel.component.inputs', 'form-inputs')}><h3>Form inputs</h3><form data-form="component" novalidate><div class="component-fields"><label class="field"><span>Text input</span><input name="sample" required placeholder="Enter a label" aria-describedby="component-error"><small id="component-error" class="form-error"></small></label><label class="field"><span>Select</span><select><option>Queued</option><option>Active</option></select></label><label class="check-label"><input type="checkbox"> Notify team</label><label class="check-label"><input type="checkbox" role="switch"> Group updates</label><fieldset><legend>Priority</legend><label class="check-label"><input type="radio" name="priority" checked> Normal</label><label class="check-label"><input type="radio" name="priority"> High</label></fieldset><label class="field"><span>Due date</span><input type="date"></label><label class="field wide"><span>Notes</span><textarea placeholder="Write a note"></textarea></label><label class="field"><span>Attachment (demo)</span><input type="file"></label></div><button type="submit" class="button p-btn p-primary">Validate example</button></form></section>
    <section class="p-card component-card" ${mark('panel.component.states', 'status-states')}><h3>Status and alerts</h3><div class="actions">${Object.keys(statuses).map(status => badge(ui, status)).join('')}</div><div class="p-callout">A warning callout with an explanatory label.</div></section>
    <section class="p-card component-card"><h3>Tabs and disclosures</h3>${panels(ui, { details: 'Details', relations: 'Relations' })}<p>${ui.formTab === 'relations' ? 'Related records and notes are shown here.' : 'The selected record’s main fields are shown here.'}</p><details><summary>Additional details</summary><p>The panel expands this section in place.</p></details></section>`;
}

function auth(ui, s) {
  return `<div class="p-auth" ${mark('panel.auth', 'auth-page')}><div class="p-card"><h2>${label(ui, 'Sign in')}</h2><p>${esc(s.brand)} · Demo authentication</p><form data-form="auth" novalidate><div class="field" ${mark('panel.auth.email', 'text-input')}><label for="auth-email">Email address</label><input id="auth-email" type="email" required name="email" autocomplete="off" aria-describedby="auth-email-error"><small class="form-error" id="auth-email-error"></small></div><div class="field" ${mark('panel.auth.password', 'text-input')}><label for="auth-password">Password</label><input id="auth-password" type="password" required name="password" autocomplete="off" aria-describedby="auth-password-error"><small class="form-error" id="auth-password-error"></small></div><label class="check-label"><input type="checkbox"> Remember me</label><button type="submit" class="button p-btn p-primary">${label(ui, 'Sign in')}</button></form></div></div>`;
}

export function panel(ui, look, all) {
  const s = scenarios[ui.scenario];
  const source = all[ui.scenario];
  const records = ui.condition === 'empty' ? [] : source;
  const record = source.find(item => item.id === ui.record) ?? source[0];
  const content = { dashboard: () => dashboard(ui, s, records), list: () => listing(ui, s, records), create: () => recordForm(ui, s, record), edit: () => record ? recordForm(ui, s, record) : listing(ui, s, records), view: () => record ? recordView(ui, s, record) : listing(ui, s, records), relations: () => `<div class="p-heading"><h2>${label(ui, 'Relations')}</h2></div>${relations(ui, record)}`, components: () => components(ui), auth: () => auth(ui, s) }[ui.screen]();
  return `<div class="device device-${ui.device}" ${mark('panel.device', 'device-frame')}><div class="panel" lang="${ui.direction === 'rtl' ? 'ar' : 'en'}" dir="${ui.direction}" data-panel-mode="${ui.mode}" data-skin="${look.skin}" data-backdrop="${look.backdrop}" data-motion="${look.motion}" style="${panelTokens(look, ui.direction)}" ${mark('panel.layout', 'panel-layout')}>
    ${ui.screen === 'auth' ? content : `${topbar(ui, s)}<div class="p-layout ${ui.compact && look.navigation.collapsible === 'yes' ? 'compact' : ''} ${ui.navOpen ? 'nav-open' : ''}" data-collapsible="${look.navigation.collapsible}">${sidebar(ui, s, look)}<main class="p-main" ${mark(`panel.screen.${ui.screen}`, 'panel-screen')}>${content}</main></div>`}</div></div>`;
}
