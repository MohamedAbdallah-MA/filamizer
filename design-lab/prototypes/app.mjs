import { btn, checks, colorLabels, current, defaultsFor, effective, eq, esc, icon, mark, opt, persistDemo, presets, pressed, readDemo, skins, title, uiDefaults } from './model.mjs';
import { getWorkspace } from './model.mjs';
import { concepts } from './versions.mjs';
import { editor } from './editor.mjs';
import { bulk, demoRecords, panel, scenarios, screens, tableBody } from './panel.mjs';
import { createReview } from './review.mjs';

const search = new URLSearchParams(location.search);
const embedded = search.get('embed') === 'yes';
const ui = { ...uiDefaults, ...readDemo().ui, annotate: false, feedback: false, navOpen: false, selected: [] };
const data = { workspaces: readDemo().workspaces ?? {}, records: readDemo().records ?? demoRecords() };
if (Object.hasOwn(concepts, search.get('concept'))) {
  const concept = search.get('concept');
  const viewOptions = { concept: Object.keys(concepts), version: concepts[concept].versions, section: ['editor', 'panel', 'system'], screen: Object.keys(screens), scope: ['shared', 'personal'], mode: ['light', 'dark'], direction: ['ltr', 'rtl'], device: ['desktop', 'tablet', 'mobile'], scenario: Object.keys(scenarios), condition: ['filled', 'empty', 'loading', 'error'], navigationSize: ['standard', 'long'], group: ['skin', 'colors', 'type', 'background', 'sidebar', 'profiles'] };
  for (const [key, options] of Object.entries(viewOptions)) {
    if (options.includes(search.get(key))) ui[key] = search.get(key);
  }
  if (search.has('advanced')) ui.advanced = search.get('advanced') === 'true';
}
if (embedded) { ui.showSaved = false; document.body.classList.add('embedded'); }
if (!concepts[ui.concept]) ui.concept = 'studio';
if (!concepts[ui.concept].versions.includes(ui.version)) ui.version = concepts[ui.concept].versions[0];
if (!screens[ui.screen]) ui.screen = 'dashboard';
if (!scenarios[ui.scenario]) ui.scenario = 'operations';
const header = document.querySelector('#lab-header');
const content = document.querySelector('#workspace');
const modeStrip = document.querySelector('#review-mode');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const ws = () => getWorkspace(data, ui.concept, ui.version);
const isSavedPreview = () => ui.section === 'panel' && ui.showSaved;
const look = () => effective(ws(), ui.scope, ui.mode, !isSavedPreview());
const personalBlocked = () => ui.scope === 'personal' && !ws().shared.saved.policy.allowed.length;
let dialogSettings = {};
let lastFocus;
let clickTrigger;
let toastTimer;
let restoreToast;
let retryTimer;

function saveDemo() {
  const stored = readDemo();
  const view = { ...ui, annotate: false, feedback: false, selected: [] };
  const ok = persistDemo({ ui: embedded ? stored.ui : view, records: data.records, workspaces: { ...stored.workspaces, [`${ui.concept}:${ui.version}`]: ws() } });
  if (!ok) message('Browser storage is unavailable. Demo changes will last until reload.');
}

function message(text, undo) {
  clearTimeout(toastTimer);
  restoreToast = undo;
  toast.innerHTML = `<span>${esc(text)}</span>${undo ? btn('Undo', 'undo', '', 'small') : ''}`;
  toast.classList.add('show');
  toastTimer = setTimeout(() => { toast.classList.remove('show'); toast.textContent = ''; restoreToast = null; }, undo ? 10000 : 4300);
}

function overlay(heading, body, settings = {}) {
  if (!dialog.open) lastFocus = settings.focusFrom ?? clickTrigger ?? document.activeElement;
  dialogSettings = settings;
  dialog.className = `${settings.slide ? 'slide' : ''} ${settings.panel ? 'panel-dialog' : ''}`;
  dialog.toggleAttribute('data-reviewable', Boolean(settings.panel));
  dialog.toggleAttribute('data-annotate-content', Boolean(settings.panel));
  dialog.innerHTML = `<div class="dialog-shell ${settings.panel ? 'panel' : ''}" ${settings.panel ? `dir="${ui.direction}" style="${document.querySelector('.panel:not(dialog .panel)')?.getAttribute('style') ?? ''}" ${mark(`panel.overlay.${settings.id ?? 'dialog'}`, 'overlay')}` : ''}><header><h2 id="dialog-title" ${settings.panel ? mark(`panel.overlay.${settings.id ?? 'dialog'}.title`, 'overlay-heading') : ''}>${esc(heading)}</h2>${btn(icon('close'), 'close-dialog', '', 'icon-button', '', 'aria-label="Close dialog"')}</header><div class="dialog-body">${body}</div></div>`;
  if (!dialog.open) dialog.showModal();
  (dialog.querySelector('[autofocus]') ?? dialog.querySelector('button')).focus();
}

function close() { if (dialog.open) dialog.close(); }
dialog.addEventListener('close', () => {
  dialogSettings = {};
  if (lastFocus?.isConnected && !lastFocus.disabled) lastFocus.focus({ preventScroll: true });
  else content.focus({ preventScroll: true });
});
dialog.addEventListener('click', event => { if (event.target === dialog) close(); });

function switchVersion(concept, version = concepts[concept].versions[0]) {
  ui.concept = concept;
  ui.version = version;
  const latest = readDemo().workspaces?.[`${concept}:${version}`];
  if (latest) data.workspaces[`${concept}:${version}`] = latest;
}

function jump(context) {
  if (!concepts[context.concept]) return false;
  if (ui.concept !== context.concept) switchVersion(context.concept, concepts[context.concept].versions.includes(context.version) ? context.version : undefined);
  const [scope, condition, device, scenario, group, step, formTab, record, state, navigationSize] = context.interaction.split(' / ');
  if (['shared', 'personal'].includes(scope)) ui.scope = scope;
  if (['filled', 'empty', 'loading', 'error'].includes(condition)) ui.condition = condition;
  if (['desktop', 'tablet', 'mobile'].includes(device)) ui.device = device;
  if (scenarios[scenario]) ui.scenario = scenario;
  if (['standard', 'long'].includes(navigationSize)) ui.navigationSize = navigationSize;
  if (['skin', 'colors', 'type', 'background', 'sidebar', 'profiles'].includes(group)) ui.group = group;
  if (/^[0-3]$/.test(step)) ui.step = Number(step);
  if (['details', 'relations'].includes(formTab)) ui.formTab = formTab;
  if (record) ui.record = record;
  if (['light', 'dark'].includes(context.mode)) ui.mode = context.mode;
  if (['ltr', 'rtl'].includes(context.direction)) ui.direction = context.direction;
  if (context.screen.startsWith('editor')) {
    ui.section = 'editor';
    const panelScreen = context.screen.split('/')[1];
    if (screens[panelScreen]) ui.screen = panelScreen;
  } else if (screens[context.screen]) {
    ui.section = 'panel'; ui.screen = context.screen;
  } else if (['system', 'compare'].includes(context.screen)) ui.section = context.screen;
  if (context.target?.startsWith('editor.color.') || context.target === 'editor.primary-color') ui.group = 'colors';
  if (state === 'overlay' && context.target.startsWith('panel.overlay.')) {
    const id = context.target.split('.')[2];
    if (id === 'example') actions['panel-example-modal']();
    if (id === 'activity') actions['panel-activity']('Record activity');
    if (id === 'search') actions['panel-search']();
    if (id === 'notifications') actions['panel-notifications']();
  }
  return true;
}

const review = createReview({ env: () => ({ ui, look: look() }), overlay, close, message, refresh: render, jump });

const selectControl = (label, key, options, value) => `<label class="toolbar-control"><span>${label}</span><select data-ui="${key}">${opt(options, value)}</select></label>`;

function renderHeader() {
  header.innerHTML = `<div class="lab-top"><div class="brand"><span class="brand-icon">${icon('layers')}</span><div><strong>Filamizer <span>Design Lab</span></strong><small>Appearance prototypes</small></div></div><nav class="concept-nav" aria-label="Concepts">${Object.entries(concepts).map(([key, c]) => btn(c.label, 'concept', key, '', '', current(ui.concept === key))).join('')}</nav><div class="lab-actions">${btn(`${icon('cursor')} <span>${ui.annotate ? 'Annotating' : 'Annotate'}</span>`, 'annotate', '', 'quiet', '', pressed(ui.annotate))}${btn(`${icon('chat')} <span>Feedback</span>`, 'feedback-toggle', '', 'secondary', '', pressed(ui.feedback))}</div></div>
    <div class="lab-toolbar"><nav class="surface-nav" aria-label="Lab screens">${Object.entries({ editor: 'Appearance', panel: 'Panel', system: 'Design system', compare: 'Compare' }).map(([key, name]) => btn(name, 'section', key, 'quiet', '', current(ui.section === key))).join('')}</nav><div class="viewport-tools">${selectControl('Version', 'version', Object.fromEntries(concepts[ui.concept].versions.map(version => [version, version])), ui.version)}${selectControl('Device', 'device', { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' }, ui.device)}${selectControl('Display', 'mode', { light: 'Light', dark: 'Dark' }, ui.mode)}${selectControl('Direction', 'direction', { ltr: 'LTR', rtl: 'RTL · العربية' }, ui.direction)}<details class="lab-menu" ${embedded ? 'hidden' : ''}><summary>Fixtures</summary><div>${selectControl('Scenario', 'scenario', Object.fromEntries(Object.entries(scenarios).map(([key, value]) => [key, value.label])), ui.scenario)}${selectControl('Data state', 'condition', { filled: 'Filled', empty: 'Empty', loading: 'Loading', error: 'Error' }, ui.condition)}${selectControl('Navigation', 'navigationSize', { standard: 'Standard', long: 'Extended' }, ui.navigationSize)}${btn('Reset demo data', 'demo-reset', '', 'small danger')}</div></details></div></div>`;
  modeStrip.hidden = !ui.annotate;
  modeStrip.innerHTML = `<span>${icon('cursor')} Select an element to comment. Prototype actions are paused.</span><div class="actions">${btn('Page comment', 'feedback-new', '', 'small')}${btn('Exit annotation mode', 'annotate', '', 'small secondary')}</div>`;
}

function tokenPlayground() {
  const view = look();
  return `<section class="system-page" ${mark('design.tokens', 'token-system')}><header><h1>Design system</h1><p class="muted">${title(ui.scope)} · ${title(ui.mode)} · ${skins[view.skin]}. Change a value to see it in the preview.</p></header><div class="system-grid"><div><h2>Panel tokens</h2><div class="token-list">${Object.entries(colorLabels).map(([key, name]) => `<label class="color-field" data-token="${key}" ${mark(`design.token.${key}`, 'design-token')}><span>${name}</span><span class="color-value"><code>${esc(view[key].toUpperCase())}</code><input type="color" aria-label="${name} color" data-look="${key}" value="${esc(view[key])}" ${ui.scope === 'personal' && ['success', 'warning', 'danger', 'info'].includes(key) ? 'disabled' : ''}></span></label>`).join('')}</div><h2>Contrast pairs</h2><dl class="token-ratios">${checks(view).map(check => `<div><dt>${check.label}</dt><dd class="${check.ratio < 4.5 ? 'warning' : ''}">${check.ratio.toFixed(2)}:1</dd></div>`).join('')}</dl><p class="muted">These checks use the solid inputs. Inspect translucency and interaction states in the panel.</p>${btn('Return to appearance', 'section', 'editor', 'secondary')}</div><div><h2>Component playground</h2>${panel({ ...ui, screen: 'components' }, view, data.records)}</div></div></section>`;
}

function reference(screen = '') {
  const source = `http://127.0.0.1:4318/${screen === 'auth' ? 'studio/login' : `preview${screen ? `/${screen}` : ''}`}`;
  const note = ['components', 'relations'].includes(screen) ? '<p class="muted">Work Orders represents this surface in the native fixture.</p>' : '';
  return `<section class="reference" ${mark('baseline.native', 'native-frame')}><header><strong>Installed Filament reference</strong><a href="${source}" target="_blank" rel="noopener">Open in new tab ${icon('arrow')}</a></header>${note}<iframe title="Native Filamizer reference" src="${source}"></iframe><p class="muted">Start the isolated reference with <code>node native/start.mjs</code> if the frame is unavailable. Native content uses its own controls and state.</p></section>`;
}

function compare() {
  const left = ui.concept === 'baseline' ? ['studio', 'v2'] : [ui.concept, ui.version];
  const [rightConcept, rightVersion] = ui.compare.split(':');
  const right = concepts[rightConcept]?.versions.includes(rightVersion) ? [rightConcept, rightVersion] : ['baseline', 'v5.11-reference'];
  const options = Object.fromEntries(Object.entries(concepts).flatMap(([id, c]) => c.versions.map(version => [`${id}:${version}`, `${c.label} ${version}`])));
  const frame = ([concept, version]) => {
    if (concept === 'baseline') return reference(ui.compareScreen === 'panel' ? ui.screen : '');
    const params = new URLSearchParams({ embed: 'yes', concept, version, section: ui.compareScreen, ...Object.fromEntries(['screen', 'scope', 'mode', 'direction', 'device', 'scenario', 'condition', 'navigationSize', 'group', 'advanced'].map(key => [key, ui[key]])) });
    return `<section class="reference"><header><strong>${concepts[concept].label} ${version}</strong><a href="/?${esc(new URLSearchParams({ ...Object.fromEntries(params), embed: 'no' }))}" target="_blank" rel="noopener">Open concept ${icon('arrow')}</a></header><iframe src="/?${esc(params)}" title="${concepts[concept].label} ${version} comparison"></iframe></section>`;
  };
  return `<section class="compare-page" ${mark('lab.comparison', 'comparison')}><div class="compare-head"><div><h1>Compare appearances</h1><p class="muted">Each preview has its own draft. Open a concept to annotate it.</p></div><div class="actions">${selectControl('Show', 'compareScreen', { panel: 'Panel', editor: 'Appearance editor' }, ui.compareScreen)}${ui.compareScreen === 'panel' ? selectControl('Screen', 'screen', screens, ui.screen) : ''}${selectControl('Compare with', 'compare', options, right.join(':'))}</div></div><div class="compare-grid">${frame(left)}${frame(right)}</div></section>`;
}

function render({ preserve = true } = {}) {
  const focused = document.activeElement;
  const focusKey = focused?.closest('button,select,input')?.outerHTML;
  const scrollSelectors = ['.inspector-scroll', '.p-main', '.p-sidebar', '.p-table-wrap'];
  const positions = preserve ? scrollSelectors.map(selector => { const node = content.querySelector(selector); return node ? [node.scrollTop, node.scrollLeft] : null; }) : [];
  saveDemo();
  renderHeader();
  const preview = panel(ui, look(), data.records);
  content.dataset.section = ui.section;
  content.classList.toggle('annotating', ui.annotate);
  const singlePanel = `<section class="standalone-panel"><header class="preview-caption"><span><i></i> ${isSavedPreview() ? 'Saved' : 'Draft'} panel · ${esc(scenarios[ui.scenario].label)}</span><div class="actions">${btn(isSavedPreview() ? 'Show draft' : 'Show saved appearance', 'toggle-saved', '', 'small secondary', 'panel.show-saved', pressed(isSavedPreview()))}${selectControl('Screen', 'screen', screens, ui.screen)}</div></header>${preview}</section>`;
  content.innerHTML = ({ editor: () => editor(ui, ws(), preview), panel: () => ui.concept === 'baseline' ? `${selectControl('Screen', 'screen', screens, ui.screen)}${reference(ui.screen)}` : singlePanel, system: tokenPlayground, compare })[ui.section]();
  scrollSelectors.forEach((selector, index) => { const node = content.querySelector(selector); if (node && positions[index]) [node.scrollTop, node.scrollLeft] = positions[index]; });
  review.redraw();
  if (focusKey && !focused.isConnected && !dialog.open) {
    const same = [...document.querySelectorAll('button,select,input')].find(element => element.outerHTML === focusKey);
    if (same) same.focus({ preventScroll: true });
    else if (focused.dataset.action) {
      const candidate = [...document.querySelectorAll('[data-action]')].find(element => element.dataset.action === focused.dataset.action && element.dataset.value === focused.dataset.value);
      if (candidate && !candidate.disabled) candidate.focus({ preventScroll: true });
      else content.focus({ preventScroll: true });
    } else if (focused.dataset.ui) document.querySelector(`[data-ui="${focused.dataset.ui}"]`)?.focus({ preventScroll: true });
  }
}

function write(path, value) {
  if (personalBlocked()) { message('Shared policy disables personal editing.'); return; }
  const draft = ws()[ui.scope].draft;
  const [group, field] = path.includes('.') ? path.split('.') : [Object.hasOwn(draft.light, path) || !['font', 'arabicFont', 'fontSize', 'density', 'radius'].includes(path) ? ui.mode : 'typography', path];
  draft[group][field] = value;
}

function screen(value, id) {
  if (ui.section === 'system') ui.section = 'panel';
  if (id) ui.record = id;
  ui.screen = value;
  ui.formTab = 'details';
  ui.navOpen = false;
  render({ preserve: false });
}

function nameEditor(profile) {
  if (personalBlocked()) { message('Shared policy disables personal editing.'); return; }
  const heading = profile ? 'Manage profile' : 'Save draft as profile';
  overlay(heading, `<form data-form="profile" data-id="${profile?.id ?? ''}" class="dialog-form"><p class="muted">${profile ? 'Update replaces this profile with the current draft for both modes.' : 'Save both modes and typography for later use.'}</p><label class="field"><span>Profile name</span><input name="name" maxlength="40" value="${esc(profile?.name)}" required autofocus></label><p class="form-error" data-profile-error role="alert"></p><div class="actions"><button type="submit" class="button primary">${profile ? 'Update from draft' : 'Create profile'}</button>${profile ? btn('Delete profile', 'profile-delete', profile.id, 'danger') : ''}${btn('Cancel', 'close-dialog', '', 'quiet')}</div></form>`);
}

function applyProfile(id) {
  if (personalBlocked()) { message('Shared policy disables personal editing.'); return; }
  const profile = ws().profiles.find(item => item.id === id);
  const scope = ws()[ui.scope];
  const old = structuredClone(scope.draft);
  const next = { ...structuredClone(profile.data), navigation: old.navigation, policy: old.policy };
  if (ui.scope === 'personal' && profile.scope === 'shared') {
    for (const group of ['light', 'dark']) {
      for (const key of ['success', 'warning', 'danger', 'info']) delete next[group][key];
      if (!ws().shared.saved.policy.allowed.includes(next[group].skin)) delete next[group].skin;
      if (next[group].backdrop === 'image') delete next[group].backdrop;
    }
    next.typography = { fontSize: next.typography.fontSize };
    next.navigation = {};
    next.policy = {};
  }
  scope.draft = next;
  message(`${profile.name} loaded into the draft.`, () => { scope.draft = old; render(); });
  render();
}

function countRows() { return ui.condition === 'empty' ? [] : data.records[ui.scenario]; }
function redrawTable() {
  const body = content.querySelector('[data-table-body]');
  if (body) body.innerHTML = tableBody(ui, countRows());
  saveDemo();
  review.position();
}

const pButton = (text, action, value = '', cls = 'p-primary') => btn(text, action, value, `p-btn ${cls}`);
const panelOverlay = (id, heading, body, slide = false) => overlay(heading, body, { panel: true, id, slide });

const actions = {
  concept: value => { switchVersion(value); ui.section = 'editor'; ui.group = 'skin'; ui.step = 0; ui.advanced = false; ui.compact = false; clearTimeout(toastTimer); toast.classList.remove('show'); render({ preserve: false }); },
  section: value => { ui.section = value; render({ preserve: false }); },
  scope: value => { ui.scope = value; render(); },
  mode: value => { ui.mode = value; render(); },
  group: value => { ui.group = value; render({ preserve: false }); },
  step: value => { ui.step = Number(value); render({ preserve: false }); },
  advanced: () => { ui.advanced = !ui.advanced; render(); },
  skin: value => { write('skin', value); render(); },
  preset: value => { write('primary', presets[value][ui.mode === 'light' ? 1 : 2]); render(); },
  'copy-mode': () => {
    if (personalBlocked()) { message('Shared policy disables personal editing.'); return; }
    const other = ui.mode === 'light' ? 'dark' : 'light';
    const scope = ws()[ui.scope];
    const prior = scope.draft[other];
    scope.draft[other] = structuredClone(scope.draft[ui.mode]);
    render(); message(`Copied to the ${other} draft.`, () => { scope.draft[other] = prior; render(); });
  },
  'reset-look': () => {
    const scope = ws()[ui.scope];
    const before = scope.draft;
    scope.draft = { ...defaultsFor(ui.scope), navigation: before.navigation, policy: before.policy };
    render(); message(ui.scope === 'shared' ? 'Package defaults loaded into the draft.' : 'Shared appearance restored in the draft.', () => { scope.draft = before; render(); });
  },
  discard: () => {
    const scope = ws()[ui.scope];
    const before = scope.draft;
    scope.draft = structuredClone(scope.saved);
    render(); message('Draft discarded.', () => { scope.draft = before; render(); });
  },
  save: () => {
    if (personalBlocked()) return;
    const scope = ws()[ui.scope];
    if (eq(scope.saved, scope.draft)) return;
    if (ui.scope === 'personal') for (const key of ['light', 'dark', 'typography']) {
      const global = ws().shared.saved[key];
      scope.draft[key] = Object.fromEntries(Object.entries(scope.draft[key]).filter(([field, value]) => value !== global[field]));
    }
    scope.saved = structuredClone(scope.draft);
    render(); message(ui.scope === 'shared' ? 'Shared demo appearance applied.' : 'Personal demo appearance applied.');
  },
  'profile-create': () => nameEditor(),
  'profile-manage': id => nameEditor(ws().profiles.find(profile => profile.id === id)),
  'profile-apply': applyProfile,
  'profile-delete': id => {
    const scope = ws();
    const index = scope.profiles.findIndex(profile => profile.id === id && profile.scope === ui.scope);
    if (index < 0) return;
    const [removed] = scope.profiles.splice(index, 1);
    close(); render(); message('Profile deleted.', () => { scope.profiles.splice(index, 0, removed); render(); });
  },
  'demo-reset': () => overlay('Reset demo data?', `<p>Restore all prototype drafts, saved looks, profiles and fixture records on this browser. Workspace feedback stays available.</p><div class="actions">${btn('Reset demo', 'demo-reset-confirm', '', 'danger')}${btn('Cancel', 'close-dialog', '', 'quiet')}</div>`),
  'demo-reset-confirm': () => { localStorage.removeItem('filamizer-design-lab-1'); data.workspaces = {}; data.records = demoRecords(); Object.assign(ui, uiDefaults); close(); render({ preserve: false }); message('Demo data reset.'); },
  annotate: () => { ui.annotate = !ui.annotate; if (ui.annotate) ui.feedback = true; render(); },
  'feedback-toggle': () => { ui.feedback = !ui.feedback; render(); if (ui.feedback) review.load(); },
  'close-dialog': close,
  'preview-jump': value => {
    const target = content.querySelector(value === 'panel' ? '.studio-canvas' : '.inspector');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  },
  'toggle-saved': () => {
    ui.showSaved = !ui.showSaved;
    if (ui.showSaved) {
      const preference = ws().shared.saved.policy.appearance;
      ui.mode = preference === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light' : preference;
    }
    render();
  },
  undo: () => { const restore = restoreToast; if (restore) restore(); message('Change undone.'); },
  'panel-nav': () => {
    const viewport = content.querySelector('.device');
    const layout = content.querySelector('.p-layout');
    if (!viewport || !layout) return;
    if (viewport.clientWidth < 650) ui.navOpen = !ui.navOpen;
    else if (layout.dataset.collapsible === 'yes') ui.compact = !ui.compact;
    else { message('Desktop collapse is disabled in the shared sidebar settings.'); return; }
    render();
  },
  'panel-screen': screen,
  'panel-edit': id => screen('edit', id),
  'panel-view': id => { close(); screen('view', id); },
  'panel-tab': value => { ui.formTab = value; render(); },
  'panel-personal': () => { ui.scope = 'personal'; ui.section = 'editor'; render(); },
  'panel-example-modal': () => panelOverlay('example', 'Confirm changes', `<p>Confirm to demonstrate the action and its success notification.</p><div class="actions">${pButton('Confirm', 'panel-confirm')}${pButton('Cancel', 'close-dialog', '', 'quiet')}</div>`),
  'panel-activity': value => panelOverlay('activity', 'Activity', `<p><strong>${esc(value)}</strong></p><ol class="activity-list"><li>Today · Mariam Hassan reviewed the details.</li><li>Yesterday · Omar Nasser assigned the next action.</li></ol>${pButton('Close activity', 'close-dialog', '', 'quiet')}`, true),
  'panel-confirm': () => { close(); message('Action completed.'); },
  'panel-notify': () => message('The team update was sent in this demo.'),
  'panel-notifications': () => panelOverlay('notifications', 'Notifications', `<p><strong>Work order assigned</strong><br>Mariam Hassan added you to a new record.</p><p><strong>Weekly review is ready</strong><br>Two items are waiting for approval.</p>${pButton('Dismiss', 'close-dialog', '', 'quiet')}`, true),
  'panel-search': () => panelOverlay('search', 'Global search', '<label class="field"><span>Find a record</span><input type="search" data-global-search placeholder="Search by name or reference" autofocus></label><div class="global-results" data-global-results></div>'),
  'panel-bulk': () => panelOverlay('bulk', 'Review selection', `<p>${ui.selected.length} record(s) selected.</p><ul>${ui.selected.map(id => `<li>${esc(id)}</li>`).join('')}</ul>${pButton('Clear selection', 'panel-clear-selection', '', 'quiet')}`),
  'panel-clear-selection': () => { ui.selected = []; close(); render(); },
  'panel-archive': id => panelOverlay('archive', 'Archive record?', `<p>${esc(id)} will be removed from the demo table.</p><div class="actions">${pButton('Archive', 'panel-archive-confirm', id, 'p-danger')}${pButton('Cancel', 'close-dialog', '', 'quiet')}</div>`),
  'panel-archive-confirm': id => {
    const records = data.records[ui.scenario];
    const index = records.findIndex(record => record.id === id);
    if (index < 0) return;
    const [removed] = records.splice(index, 1);
    close(); screen('list'); message('Record archived.', () => { records.splice(index, 0, removed); render(); });
  },
  'panel-note': id => panelOverlay('note', 'Add related note', `<form class="dialog-form" data-form="note" data-id="${esc(id)}"><label class="field"><span>Note</span><textarea name="note" required maxlength="140" autofocus></textarea></label><button type="submit" class="button p-btn p-primary">Add note</button></form>`),
  'table-reset': () => { Object.assign(ui, { search: '', status: '', page: 0 }); render(); },
  'table-page': value => { ui.page += Number(value); render(); },
  'table-sort': key => { ui.sort = `${key}-${ui.sort === `${key}-asc` ? 'desc' : 'asc'}`; ui.page = 0; render(); },
  'table-retry': () => { ui.condition = 'loading'; render(); clearTimeout(retryTimer); retryTimer = setTimeout(() => { if (ui.condition === 'loading') { ui.condition = 'filled'; render(); } }, 650); },
  ...review.actions,
};

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  clickTrigger = button;
  try { actions[button.dataset.action]?.(button.dataset.value); }
  finally { clickTrigger = null; }
});

function updateLook(target, refresh) {
  if (ui.scope === 'personal' && !ws().shared.saved.policy.allowed.length) { render(); return; }
  write(target.dataset.look, target.value);
  if (refresh) render();
  else {
    const patch = panel(ui, look(), data.records);
    const template = document.createElement('template');
    template.innerHTML = patch;
    const style = template.content.querySelector('.panel').getAttribute('style');
    content.querySelectorAll('.panel').forEach(node => node.setAttribute('style', style));
    const colorLabel = target.closest('.color-value')?.querySelector('code');
    if (colorLabel) colorLabel.textContent = target.value.toUpperCase();
    const output = target.closest('.range')?.querySelector('output');
    if (output) output.textContent = `${target.value}${target.dataset.units ?? ''}`;
    const saveLabel = content.querySelector('.save-label');
    if (saveLabel) saveLabel.innerHTML = '<span class="save-dot changed"></span>Unsaved changes';
    const saveButton = content.querySelector('[data-action="save"]');
    if (saveButton) saveButton.disabled = false;
    saveDemo();
  }
}

document.addEventListener('input', event => {
  const target = event.target;
  if (target.dataset.look && target.matches('input')) updateLook(target, false);
  if (target.hasAttribute('data-table-search')) { ui.search = target.value; ui.page = 0; redrawTable(); }
  if (target.hasAttribute('data-global-search')) {
    const term = target.value.trim().toLowerCase();
    const hits = data.records[ui.scenario].filter(record => `${record.id} ${record.name}`.toLowerCase().includes(term)).slice(0, 7);
    dialog.querySelector('[data-global-results]').innerHTML = term ? hits.length ? hits.map(record => pButton(`${esc(record.id)} · ${esc(record.name)}`, 'panel-view', record.id, 'quiet')).join('') : '<p>No results.</p>' : '';
  }
  if (target.getAttribute('aria-invalid') === 'true') validate(target, target.name === 'name' ? 'Enter a name.' : target.name === 'owner' ? 'Choose an owner.' : 'Complete this field.');
});

document.addEventListener('change', event => {
  const target = event.target;
  if (target.dataset.look) { updateLook(target, true); return; }
  if (target.dataset.allowed) {
    const rules = ws().shared.draft.policy;
    rules.allowed = Object.keys(skins).filter(key => key === target.dataset.allowed ? target.checked : rules.allowed.includes(key));
    saveDemo();
    const block = target.closest('details');
    render();
    if (block.open) content.querySelector('[data-target="editor.policy"]').open = true;
    content.querySelector(`[data-allowed="${target.dataset.allowed}"]`).focus();
    return;
  }
  if (target.hasAttribute('data-feedback-filter')) { review.setFilter(target.value); return; }
  if (target.dataset.recordCheck) {
    ui.selected = target.checked ? [...ui.selected, target.dataset.recordCheck] : ui.selected.filter(id => id !== target.dataset.recordCheck);
    content.querySelector('[data-bulk]').innerHTML = bulk(ui); return;
  }
  const key = target.dataset.ui;
  if (!key) return;
  if (key === 'version') switchVersion(ui.concept, target.value);
  else ui[key] = target.value;
  if (['status', 'scenario', 'condition'].includes(key)) ui.page = 0;
  if (key === 'scenario') Object.assign(ui, { selected: [], record: '', search: '', status: '' });
  render({ preserve: key !== 'screen' });
});

function validate(input, messageText) {
  const valid = input.checkValidity() && Boolean(input.value.trim());
  input.setAttribute('aria-invalid', String(!valid));
  const error = document.getElementById(input.getAttribute('aria-describedby'));
  if (error) error.textContent = valid ? '' : messageText;
  return valid;
}
function validateFields(form, fields) {
  const invalid = Object.entries(fields).filter(([name, text]) => !validate(form.elements[name], text));
  if (invalid.length) form.elements[invalid[0][0]].focus();
  return !invalid.length;
}

const forms = {
  feedback: event => review.submit(event, dialogSettings.feedbackContext),
  profile: event => {
    const form = event.target;
    const name = form.elements.name.value.trim();
    const workspace = ws();
    const profile = workspace.profiles.find(item => item.id === form.dataset.id && item.scope === ui.scope);
    const duplicates = workspace.profiles.some(item => item.scope === ui.scope && item.name.toLowerCase() === name.toLowerCase() && item.id !== profile?.id);
    if (!name || duplicates) { form.querySelector('[data-profile-error]').textContent = duplicates ? 'That profile name is already in use.' : 'Enter a profile name.'; form.elements.name.focus(); return; }
    const { light, dark, typography } = workspace[ui.scope].draft;
    const draft = structuredClone({ light, dark, typography });
    if (profile) Object.assign(profile, { name, data: draft });
    else workspace.profiles.push({ id: crypto.randomUUID(), name, scope: ui.scope, data: draft });
    close(); render(); message(profile ? 'Profile updated.' : 'Profile created from the draft.');
  },
  record: event => {
    const form = event.target;
    if (!validateFields(form, { name: 'Enter a name.', owner: 'Choose an owner.' })) return;
    const values = Object.fromEntries(new FormData(form));
    const records = data.records[ui.scenario];
    const existing = records.find(record => record.id === form.dataset.id);
    const max = Math.max(2418, ...records.map(record => Number(record.id.split('-')[1])));
    const record = existing ?? { id: `${scenarios[ui.scenario].prefix}-${max + 1}` };
    Object.assign(record, values, { name: values.name.trim(), date: '2026-11-28' });
    if (!existing) records.unshift(record);
    ui.condition = 'filled';
    screen('view', record.id); message(existing ? 'Record updated.' : 'Record created.');
  },
  component: event => { if (validateFields(event.target, { sample: 'Enter a value.' })) message('Example passed validation.'); },
  auth: event => { if (validateFields(event.target, { email: 'Enter an email address.', password: 'Enter a password.' })) { screen('dashboard'); message('Demo signed in.'); } },
  note: event => {
    const form = event.target;
    const record = data.records[ui.scenario].find(item => item.id === form.dataset.id);
    const note = form.elements.note.value.trim();
    if (!record || !note) { message('Enter a note for this record.'); return; }
    (record.relations ??= ['Handover checklist', 'Site verification']).push(note);
    close(); render(); message('Related note added.');
  },
};

document.addEventListener('submit', event => { event.preventDefault(); forms[event.target.dataset.form]?.(event); });
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || dialog.open || event.target.closest('input,select,textarea,button,summary')) return;
  if (event.key === '/' && document.querySelector('[data-table-search]')) { event.preventDefault(); document.querySelector('[data-table-search]').focus(); }
  if (event.key === 'Escape' && ui.annotate) actions.annotate();
});

render();
if (!embedded) review.load();
