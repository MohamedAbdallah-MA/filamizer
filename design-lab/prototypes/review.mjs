import { btn, esc, icon, opt } from './model.mjs';
import { concepts, targetAliases } from './versions.mjs';

const categories = ['', 'Visual design', 'UX', 'Layout', 'Typography', 'Color', 'Accessibility', 'Responsiveness', 'Interaction', 'Bug', 'Feature suggestion'];
const states = ['open', 'awaiting review', 'resolved'];
const kinds = { element: 'Element', component: 'Component', page: 'Page', layout: 'Layout', global: 'Global', token: 'Design token', region: 'Element bounds (region)' };
const options = values => Object.fromEntries(values.map(name => [name, name || 'Uncategorized']));
const rectData = rect => Object.fromEntries(['x', 'y', 'width', 'height'].map(key => [key, Math.round(rect?.[key] ?? 0)]));

function selectorFor(element) {
  if (!element) return '';
  const chain = [];
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    if (node.dataset?.target) {
      chain.unshift(`[data-target="${CSS.escape(node.dataset.target)}"]`);
      break;
    }
    if (node.id) { chain.unshift(`#${CSS.escape(node.id)}`); break; }
    const siblings = Array.from(node.parentElement?.children ?? []).filter(sibling => sibling.tagName === node.tagName);
    chain.unshift(`${node.localName}${siblings.length > 1 ? `:nth-of-type(${siblings.indexOf(node) + 1})` : ''}`);
    if (chain.length === 5) break;
  }
  return chain.join(' > ');
}

const scopeId = ui => ui.section === 'editor' && !['guide', 'studio'].includes(ui.concept) ? 'editor' : ui.section === 'editor' ? `editor/${ui.screen}` : ui.section === 'panel' ? ui.screen : ui.section;
const eligible = element => element instanceof Element ? element.closest('[data-reviewable] button, [data-reviewable] input, [data-reviewable] select, [data-reviewable] summary, [data-reviewable] [data-target], [data-reviewable] [data-annotate-content]') : null;

export function createReview({ env, overlay, close, message, refresh, jump }) {
  let entries = [];
  let filter = 'open';
  let loaded = false;
  let error = '';
  let hover;
  const marks = document.querySelector('#markers');
  const outline = document.querySelector('#annotation-outline');
  const chrome = document.querySelector('#feedback-panel');

  async function request(path = '', method = 'GET', data) {
    const response = await fetch(`/api/feedback${path}`, data ? { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { method });
    const value = await response.json();
    if (!response.ok) throw new Error(value.error);
    return value;
  }

  async function load() {
    try { entries = await request(); loaded = true; error = ''; }
    catch (failure) { error = failure.message; }
    redraw();
  }

  function capture(element, kind) {
    const { ui, look } = env();
    const semantic = element?.closest('[data-target]');
    const component = element?.closest('[data-component]');
    const bounding = element?.getBoundingClientRect();
    const label = (element?.getAttribute('aria-label') ?? element?.labels?.[0]?.innerText ?? element?.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 140);
    const source = semantic?.dataset.target.startsWith('panel.') || element?.closest('.panel') ? 'prototypes/panel.mjs' : element?.closest('.desk,.studio,.guide') ? 'prototypes/editor.mjs' : 'prototypes/app.mjs';
    const scrollTarget = element?.closest('.p-main,.inspector-scroll,.p-sidebar,.p-table-wrap');
    return {
      concept: ui.concept, version: ui.version, screen: scopeId(ui),
      target: semantic?.dataset.target ?? (kind === 'token' ? 'design.tokens' : ''),
      component: component?.dataset.component ?? '', label, selector: selectorFor(element), source: element ? source : 'prototypes/app.mjs',
      tag: element?.localName ?? '', rect: rectData(bounding), viewport: { width: window.innerWidth, height: window.innerHeight, frameWidth: element?.closest('.device')?.clientWidth ?? document.querySelector('.device')?.clientWidth ?? 0 },
      scroll: { x: scrollX, y: scrollY, target: scrollTarget?.scrollTop ?? 0 }, mode: ui.mode, direction: ui.direction, skin: look.skin,
      tokens: Object.fromEntries(['skin', 'primary', 'background', 'surface', 'input', 'text', 'muted', 'font', 'radius', 'density', 'backdrop'].map(key => [key, look[key]])),
      interaction: `${ui.scope} / ${ui.condition} / ${ui.device} / ${ui.scenario} / ${ui.group} / ${ui.step} / ${ui.formTab} / ${ui.record} / ${element?.closest('dialog') ? 'overlay' : 'page'} / ${ui.navigationSize}`, screenshot: '',
    };
  }

  function elementFor(entry, version = env().ui.version) {
    const c = entry.context;
    const stable = targetAliases[`${c.concept}:${c.version}>${version}`]?.[c.target] ?? c.target;
    if (c.version === version && c.selector) {
      try {
        const exact = document.querySelector(`[data-reviewable] ${c.selector}`);
        if (exact && (!stable || exact.closest('[data-target]')?.dataset.target === stable)) return exact;
      } catch { /* Historical selector may no longer parse. */ }
    }
    return stable ? [...document.querySelectorAll('[data-reviewable] [data-target]')].find(element => element.dataset.target === stable) : null;
  }

  function editor(element, kind = 'element', entry = null) {
    const context = entry?.context ?? capture(element, kind);
    const button = entry ? 'Save feedback' : 'Add comment';
    const history = entry?.history?.length ? `<details><summary>Revision history (${entry.history.length})</summary><ol>${entry.history.slice().reverse().map(revision => `<li><strong>${esc(revision.status)}</strong> · ${esc(revision.updatedAt)}<p>${esc(revision.text)}</p>${revision.note ? `<p>${esc(revision.note)}</p>` : ''}</li>`).join('')}</ol></details>` : '';
    overlay(entry ? 'Edit feedback' : 'New feedback', `<form data-form="feedback" data-id="${entry?.id ?? ''}" class="dialog-form"><p class="muted"><strong>${esc(context.target || context.label || context.screen)}</strong> · ${esc(context.concept)} ${esc(context.version)}</p><label class="field"><span>Type</span><select aria-label="Type" name="kind" ${entry ? 'disabled' : ''}>${opt(kinds, entry?.kind ?? kind)}</select></label><label class="field"><span>Comment</span><textarea name="text" required maxlength="4000" rows="4" autofocus>${esc(entry?.text)}</textarea></label><div class="field-pair"><label class="field"><span>Category</span><select aria-label="Category" name="category">${opt(options(categories), entry?.category ?? '')}</select></label><label class="field"><span>Priority</span><select aria-label="Priority" name="priority">${opt(options(['Normal', 'High', 'Low']), entry?.priority ?? 'Normal')}</select></label></div>${entry ? `<div class="field-pair"><label class="field"><span>Status</span><select aria-label="Status" name="status">${opt(options(states), entry.status)}</select></label><label class="field"><span>Resolution note</span><input name="note" value="${esc(entry.note)}" maxlength="2000"></label></div>${history}` : ''}<p data-feedback-error role="alert" class="form-error"></p><div class="actions"><button class="button primary" type="submit">${button}</button>${btn('Cancel', 'close-dialog', '', 'quiet')}</div></form>`, { feedbackContext: context, focusFrom: element?.matches("button,input,select,textarea,summary,a") ? element : undefined });
  }

  function position() {
    const { ui } = env();
    if (hover && ui.annotate) {
      const rect = hover.getBoundingClientRect();
      Object.assign(outline.style, { display: hover.isConnected ? 'block' : 'none', left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    } else outline.style.display = 'none';
    const eligibleEntries = entries.filter(entry => entry.status !== 'resolved' && entry.context.concept === ui.concept && entry.context.screen === scopeId(ui));
    const positions = [];
    if (ui.annotate || ui.feedback) for (const entry of eligibleEntries) {
      const target = elementFor(entry);
      if (!target?.getClientRects().length) continue;
      const rect = target.getBoundingClientRect();
      const clip = target.closest('.p-main,.inspector-scroll,.p-sidebar,.p-table-wrap');
      const bounds = clip?.getBoundingClientRect();
      const visible = rect.right > 0 && rect.x < innerWidth && rect.bottom > 0 && rect.y < innerHeight && (!bounds || (rect.y < bounds.bottom && rect.bottom > bounds.top));
      if (visible) positions.push({ entry, x: Math.max(5, Math.min(innerWidth - 31, rect.right - 15)), y: Math.max(5, bounds?.top ?? 0, rect.y - 8) });
    }
    const old = marks.querySelectorAll('button');
    if ([...old].map(button => button.dataset.value).join() !== positions.map(position => position.entry.id).join()) {
      marks.innerHTML = positions.map(({ entry }, index) => btn(String(index + 1), 'feedback-edit', entry.id, 'marker', '', `aria-label="Open feedback ${index + 1}"`)).join('');
    }
    [...marks.children].forEach((button, index) => {
      button.style.left = `${positions[index].x}px`;
      button.style.top = `${positions[index].y}px`;
    });
  }

  function redraw() {
    const { ui } = env();
    chrome.hidden = !ui.feedback;
    const filtered = entries.filter(entry => filter === 'all' || entry.status === filter);
    chrome.innerHTML = `<header><div><h2>Feedback</h2><p class="muted">${entries.filter(entry => entry.status === 'open').length} open across the lab</p></div>${btn(icon('close'), 'feedback-toggle', '', 'icon-button', '', 'aria-label="Close feedback"')}</header><div class="feedback-tools"><label><span class="sr-only">Feedback status</span><select aria-label="Feedback status" data-feedback-filter>${opt(options(['all', ...states]), filter)}</select></label>${btn('Add comment', 'feedback-new', '', 'small primary')}<a class="button small" href="/api/feedback/export?format=md" download>Markdown</a><a class="button small" href="/api/feedback/export?format=json" download>JSON</a></div><div class="feedback-list" aria-live="polite">${error ? `<p class="form-error">${esc(error)}</p>${btn('Retry', 'feedback-refresh', '', 'small')}` : !loaded ? '<p>Loading feedback…</p>' : !filtered.length ? '<p class="notice">No comments in this view.</p>' : filtered.map(entry => `<article><strong>${esc(entry.context.label || entry.context.target || entry.kind)}</strong><small>${esc(concepts[entry.context.concept]?.label ?? entry.context.concept)} ${esc(entry.context.version)} · ${esc(entry.context.screen)} · ${esc(entry.status)} · ${esc(entry.priority)}</small><p>${esc(entry.text)}</p>${entry.note ? `<p class="muted">${esc(entry.note)}</p>` : ''}<div class="actions">${btn('Go to target', 'feedback-jump', entry.id, 'small')}${btn('Edit', 'feedback-edit', entry.id, 'small quiet')}${btn('Delete', 'feedback-delete', entry.id, 'small quiet danger')}</div></article>`).join('')}</div>`;
    position();
  }

  const editing = id => entries.find(entry => entry.id === id);
  const actions = {
    'feedback-new': () => editor(null, 'page'),
    'feedback-edit': id => { const entry = editing(id); if (entry) editor(null, entry.kind, entry); },
    'feedback-refresh': load,
    'feedback-delete': id => overlay('Delete feedback?', `<p>This removes the comment from the review list. Its previous revisions remain in the export.</p><div class="actions">${btn('Delete comment', 'feedback-delete-confirm', id, 'danger')}${btn('Cancel', 'close-dialog', '', 'quiet')}</div>`),
    'feedback-delete-confirm': async id => {
      try { await request(`/${id}`, 'DELETE', { revision: editing(id).revision }); close(); await load(); message('Comment deleted.'); }
      catch (failure) { message(failure.message); await load(); }
    },
    'feedback-jump': id => {
      const entry = editing(id);
      if (!entry) return;
      if (!jump(entry.context)) { message('The original concept is unavailable. Its context remains in the export.'); return; }
      refresh();
      const target = elementFor(entry);
      if (!target) { message('Opened the review location. The original element is absent in this state.'); return; }
      target.scrollIntoView({ block: 'center', inline: 'nearest' });
      target.classList.add('target-flash');
      if (!target.matches('a,button,input,select,textarea,summary,[tabindex]')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      setTimeout(() => target.classList.remove('target-flash'), 2000);
      position();
    },
  };

  let outlineFrame = 0;
  const schedule = () => {
    if (outlineFrame) return;
    outlineFrame = requestAnimationFrame(() => { outlineFrame = 0; position(); });
  };
  document.addEventListener('pointermove', event => {
    if (!env().ui.annotate) return;
    const next = eligible(event.target);
    if (next === hover) return;
    hover = next;
    schedule();
  });
  document.addEventListener('focusin', event => { if (env().ui.annotate) { hover = eligible(event.target); schedule(); } });
  document.addEventListener('pointerdown', event => {
    if (!env().ui.annotate || !eligible(event.target)) return;
    if (event.target.matches('select,input,textarea')) event.preventDefault();
  }, true);
  document.addEventListener('click', event => {
    const target = eligible(event.target);
    if (!env().ui.annotate || !target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const token = target.closest('[data-token]');
    editor(token || target, token ? 'token' : 'element');
  }, true);
  document.addEventListener('keydown', event => {
    if (!env().ui.annotate || !['Enter', ' '].includes(event.key) || !eligible(event.target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const target = eligible(event.target);
    const token = target.closest('[data-token]');
    editor(token || target, token ? 'token' : 'element');
  }, true);
  window.addEventListener('scroll', schedule, { capture: true, passive: true });
  window.addEventListener('resize', schedule);
  return {
    load, redraw, position: schedule, actions,
    setFilter(value) { filter = value; redraw(); chrome.querySelector('[data-feedback-filter]')?.focus(); },
    async submit(event, context) {
      const form = event.target;
      const entry = editing(form.dataset.id);
      const data = Object.fromEntries(new FormData(form));
      const submit = form.querySelector('[type=submit]');
      submit.disabled = true;
      try {
        await request(entry ? `/${entry.id}` : '', entry ? 'PATCH' : 'POST', { ...data, revision: entry?.revision, context });
        close();
        await load();
        message(entry ? 'Feedback updated.' : 'Comment saved to workspace.');
      } catch (failure) {
        form.querySelector('[data-feedback-error]').textContent = failure.message;
        submit.disabled = false;
        if (failure.message.includes('Refresh')) await load();
      }
    },
  };
}
