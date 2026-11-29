import { btn, checks, colorLabels, current, effective, eq, esc, hex, icon, mark, opt, presets, pressed, skinNotes, skins, title } from './model.mjs';
import { targetId } from './versions.mjs';

const groups = { skin: 'Looks', colors: 'Colors', type: 'Typography', background: 'Background', sidebar: 'Sidebar', profiles: 'Profiles' };
const steps = ['Look & scope', 'Reading & navigation', 'Background & details', 'Review & apply'];
const help = {
  skin: 'Start with a skin and a palette, then adjust what matters.',
  colors: 'Set the colors used on surfaces, controls and status messages.',
  type: 'Change how text fits and reads across the panel.',
  background: 'Set the canvas behind the panel surfaces.',
  sidebar: 'Change how shared navigation is presented.',
  profiles: 'Keep a look for later without applying it to the panel.',
};

function select(label, path, options, value) {
  return `<label class="field" ${mark(`editor.${path}`, 'select')}><span>${label}</span><select aria-label="${esc(label)}" data-look="${path}">${opt(options, value)}</select></label>`;
}
function field(label, path, value, limit = 60) {
  return `<label class="field" ${mark(`editor.${path}`, 'text-input')}><span>${label}</span><input data-look="${path}" maxlength="${limit}" value="${esc(value)}"></label>`;
}
function range(label, key, value, min, max, units = '') {
  return `<label class="field range" ${mark(`editor.${key}`, 'slider')}><span>${label} <output>${esc(value)}${units}</output></span><input type="range" data-look="${key}" min="${min}" max="${max}" value="${esc(value)}" data-units="${units}"></label>`;
}
function color(ui, key, value, label = colorLabels[key]) {
  const id = targetId(ui.concept, ui.version, `editor.color.${key}`);
  return `<label class="color-field" ${mark(id, 'color-picker')}><span>${label}</span><span class="color-value"><code>${hex(value).toUpperCase()}</code><input aria-label="${label} color" type="color" data-look="${key}" value="${hex(value)}"></span></label>`;
}

function skinGroup(ui, look, ws) {
  const allowed = ui.scope === 'personal' ? ws.shared.saved.policy.allowed : Object.keys(skins);
  const cards = Object.entries(skins).filter(([key]) => allowed.includes(key)).map(([key, name]) =>
    `<button type="button" class="skin-option" data-action="skin" data-value="${key}" ${pressed(look.skin === key)} ${mark(`editor.skin.${key}`, 'skin-card')}><span class="skin-sample ${key}" aria-hidden="true"><i></i><b></b><em></em></span><span class="skin-name">${name}</span><small>${skinNotes[key]}</small></button>`).join('');
  return `<section class="control-block" ${mark('editor.skin-selector', 'skin-picker')}><h3>Skin</h3><div class="skin-grid">${cards || '<p>Personal editing is disabled by shared policy.</p>'}</div></section>
    <section class="control-block" ${mark('editor.palette', 'palette-picker')}><h3>Starting palette</h3><div class="palette-grid">${Object.entries(presets).map(([key, [label, light, dark]]) => `<button class="palette" type="button" data-action="preset" data-value="${key}" ${pressed(look.primary === (ui.mode === 'dark' ? dark : light))} ${mark(`editor.palette.${key}`)}><i style="--swatch:${ui.mode === 'dark' ? dark : light}"></i>${label}</button>`).join('')}</div></section>
    ${ui.advanced && look.skin === 'glass' ? `<section class="control-block"><h3>Glass</h3>${select('Readability safeguard', 'readable', { on: 'Adjust text on glass', off: 'Keep chosen text colors' }, look.readable)}${range('Tint opacity', 'opacity', look.opacity, 45, 100, '%')}${range('Surface blur', 'blur', look.blur, 4, 32, 'px')}</section>` : ''}
    ${ui.advanced && look.skin === 'neon' ? range('Glow strength', 'glow', look.glow, 0, 100, '%') : ''}`;
}

function colorGroup(ui, look) {
  const keys = ui.advanced ? Object.keys(colorLabels).filter(key => ui.scope === 'shared' || !['success', 'warning', 'danger', 'info'].includes(key)) : ['primary', 'background', 'surface', 'text'];
  return `<section class="control-block"><div class="color-list">${keys.map(key => color(ui, key, look[key])).join('')}</div></section>`;
}

function typeGroup(ui, look) {
  return `<section class="control-block"><div class="type-sample" style="--sample-font:${({ Serif: 'Georgia', Mono: 'Consolas', Humanist: 'Trebuchet MS', System: 'system-ui' })[look.font] ?? 'system-ui'}"><span>Aa أب</span><small>Work orders · أوامر العمل · 012345</small></div>
    ${select('Text size', 'fontSize', { 13: 'Small', 14: 'Standard', 16: 'Large', 18: 'Extra large' }, look.fontSize)}
    ${ui.scope === 'shared' ? select('Latin font', 'font', { System: 'System sans', Serif: 'Georgia', Mono: 'Consolas', Humanist: 'Trebuchet MS' }, look.font) : '<p class="muted">Fonts, spacing and corners follow the shared appearance.</p>'}
    ${ui.scope === 'shared' && ui.advanced ? `${select('Arabic font', 'arabicFont', { Tahoma: 'Tahoma', 'Segoe UI': 'Segoe UI', Arial: 'Arial' }, look.arabicFont)}${select('Density', 'density', { compact: 'Compact', comfortable: 'Comfortable', spacious: 'Spacious' }, look.density)}${select('Corner radius', 'radius', { 0: 'Square', 4: 'Subtle', 8: 'Standard', 14: 'Rounded' }, look.radius)}` : ''}</section>`;
}

function backgroundGroup(ui, look) {
  const effects = { none: 'Panel canvas', solid: 'Solid', gradient: 'Gradient', mesh: 'Mesh', aurora: 'Aurora', ...(ui.scope === 'shared' ? { image: 'Sample image' } : {}) };
  return `<section class="control-block">${select('Backdrop', 'backdrop', effects, look.backdrop)}
    ${look.backdrop === 'image' ? '<p class="muted">A bundled pattern represents an uploaded image.</p>' : ''}
    ${look.backdrop !== 'none' && look.backdrop !== 'image' ? color(ui, 'stopOne', look.stopOne, look.backdrop === 'solid' ? 'Solid color' : 'First stop') : ''}
    ${['gradient', 'mesh', 'aurora'].includes(look.backdrop) && ui.advanced ? `${color(ui, 'stopTwo', look.stopTwo, 'Second stop')}${color(ui, 'stopThree', look.stopThree, 'Third stop')}${range('Intensity', 'intensity', look.intensity, 0, 100, '%')}${look.backdrop === 'gradient' ? range('Angle', 'angle', look.angle, 0, 360, '°') : ''}` : ''}
    ${look.backdrop === 'aurora' ? `${select('Motion', 'motion', { off: 'Still', on: 'Animate' }, look.motion)}${look.motion === 'on' ? range('Cycle duration', 'speed', look.speed, 4, 30, 's') : ''}<p class="muted">Reduced motion keeps the backdrop still.</p>` : ''}</section>`;
}

function sidebarGroup(ui, look) {
  if (ui.scope === 'personal') return '<p class="notice">Sidebar presentation follows the shared appearance.</p>';
  const nav = look.navigation;
  return `<section class="control-block">${select('Style', 'navigation.style', { standard: 'Standard', floating: 'Inset', flush: 'Flush' }, nav.style)}
    ${select('Collapse on desktop', 'navigation.collapsible', { yes: 'Available', no: 'Always expanded' }, nav.collapsible)}
    ${ui.advanced ? `${field('Navigation group label (English)', 'navigation.label', nav.label)}${field('Navigation group label (Arabic)', 'navigation.labelAr', nav.labelAr)}${select('Reports visibility', 'navigation.hideReports', { no: 'Show in navigation', yes: 'Hide from navigation' }, nav.hideReports)}${select('Reports position', 'navigation.reportsFirst', { no: 'Below records', yes: 'Above records' }, nav.reportsFirst)}<p class="muted">Presentation only. Routes and permissions belong to the panel.</p>` : ''}</section>`;
}

function profilesGroup(ui, ws) {
  const list = ws.profiles.filter(profile => profile.scope === 'shared' || ui.scope === 'personal');
  return `<div class="profile-list" ${mark('editor.profile-list', 'profile-list')}>${list.length ? list.map(profile => `<div class="profile-row" ${mark(`editor.profile.${profile.id}`, 'profile')}><div><strong>${esc(profile.name)}</strong><small>${title(profile.scope)}</small></div><div class="actions">${btn('Apply to draft', 'profile-apply', profile.id, 'small', `editor.profile.${profile.id}.apply`)}${profile.scope === ui.scope ? btn('Manage', 'profile-manage', profile.id, 'small quiet') : ''}</div></div>`).join('') : '<p class="muted">There are no profiles in this scope yet.</p>'}</div>${btn(`${icon('plus')} Save draft as profile`, 'profile-create', '', 'secondary', 'editor.profile-create')}`;
}

function highlights(ui, look, dirty) {
  const test = checks(look);
  const failed = test.filter(check => check.ratio < 4.5);
  return `<details class="checks" ${failed.length ? 'open' : ''} ${mark('editor.contrast-checks', 'contrast-checks')}><summary>Readability checks <span class="${failed.length ? 'warning' : 'good'}">${failed.length ? `${failed.length} to review` : '5 checked pairs pass'}</span></summary><div>${test.map(check => `<p><span>${check.label}</span><strong class="${check.ratio < 4.5 ? 'warning' : ''}">${check.ratio.toFixed(2)}:1</strong></p>`).join('')}<small>Solid token pairs. Evaluate glass, backdrops and component states in the panel.</small></div></details>${dirty ? '<span class="sr-only">You have unsaved appearance changes.</span>' : ''}`;
}

const groupContent = (name, ui, look, ws) => ({ skin: () => skinGroup(ui, look, ws), colors: () => colorGroup(ui, look), type: () => typeGroup(ui, look), background: () => backgroundGroup(ui, look), sidebar: () => sidebarGroup(ui, look), profiles: () => profilesGroup(ui, ws) })[name]();
const block = (name, ui, look, ws) => `<section class="editor-section" ${mark(`editor.section.${name}`, 'editor-section')}><h2>${groups[name]}</h2><p class="muted section-help">${help[name]}</p>${groupContent(name, ui, look, ws)}</section>`;

function context(ui, ws) {
  return `<div class="editor-context"><div class="segmented" role="group" aria-label="Appearance scope">${['shared', 'personal'].map(scope => btn(title(scope), 'scope', scope, '', `editor.scope.${scope}`, pressed(ui.scope === scope))).join('')}</div>
    <div class="segmented" role="group" aria-label="Mode to edit">${['light', 'dark'].map(mode => btn(`${icon(mode === 'light' ? 'sun' : 'moon')} ${title(mode)}`, 'mode', mode, '', `editor.mode.${mode}`, pressed(ui.mode === mode))).join('')}</div></div>
    ${ui.scope === 'personal' ? `<p class="scope-note">${ws.shared.saved.policy.allowed.length ? 'Only your panel appearance changes.' : 'Shared policy currently disables personal customization.'}</p>` : ''}`;
}

function policy(ui, ws) {
  if (!ui.advanced || ui.scope !== 'shared') return '';
  const rules = ws.shared.draft.policy;
  return `<details class="checks" ${mark('editor.policy', 'policy')}><summary>Panel policy</summary><div>${select('Default display mode', 'policy.appearance', { system: 'Follow system', light: 'Light', dark: 'Dark' }, rules.appearance)}<fieldset><legend>Skins available for personal appearance</legend>${Object.entries(skins).map(([key, name]) => `<label class="check-label"><input type="checkbox" data-allowed="${key}" ${rules.allowed.includes(key) ? 'checked' : ''}>${name}</label>`).join('')}</fieldset></div></details>`;
}

function saveBar(ui, ws, label = 'Save appearance') {
  const { draft, saved } = ws[ui.scope];
  const dirty = !eq(draft, saved);
  return `<div class="save-bar" ${mark('editor.save-bar', 'save-bar')}><div class="save-label" aria-live="polite"><span class="save-dot ${dirty ? 'changed' : ''}"></span>${dirty ? 'Unsaved changes' : 'All changes saved'}</div><div class="actions">${dirty ? btn('Discard', 'discard', '', 'quiet', 'editor.discard') : ''}${btn(label, 'save', '', 'primary', 'editor.save', !dirty || (ui.scope === 'personal' && !ws.shared.saved.policy.allowed.length) ? 'disabled' : '')}</div></div>`;
}

function extras(ui) {
  return `<div class="actions editor-tools">${btn(ui.advanced ? 'Show quick tools' : 'Show advanced tools', 'advanced', '', 'quiet small', 'editor.advanced', pressed(ui.advanced))}${btn('Copy to ' + (ui.mode === 'light' ? 'dark' : 'light'), 'copy-mode', '', 'quiet small', 'editor.copy-mode')}${btn('Restore defaults', 'reset-look', '', 'quiet small', 'editor.reset')}</div>`;
}

export function editor(ui, ws, panel) {
  const look = effective(ws, ui.scope, ui.mode);
  const dirty = !eq(ws[ui.scope].draft, ws[ui.scope].saved);
  if (ui.concept === 'desk') {
    return `<div class="desk" ${mark('editor.desk', 'editor-layout')}><header class="desk-head"><div><h1>Appearance settings</h1><p class="muted">${ui.scope === 'shared' ? 'Set the starting appearance for everyone.' : 'Set the appearance of your own panel.'}</p></div>${btn(`${icon('panel')} Open panel preview`, 'section', 'panel', 'secondary', 'editor.open-preview')}</header>${context(ui, ws)}<div class="desk-work"><nav aria-label="Appearance sections">${Object.entries(groups).map(([key, name]) => btn(name, 'group', key, 'text-nav', `editor.group.${key}`, current(ui.group === key))).join('')}</nav><div>${block(ui.group, ui, look, ws)}${extras(ui)}${policy(ui, ws)}${highlights(ui, look, dirty)}</div></div>${saveBar(ui, ws)}</div>`;
  }
  if (ui.concept === 'guide') {
    const step = ui.step;
    const mapped = [['skin'], ['type', 'sidebar'], ['background', 'colors'], ['profiles']][step];
    const summary = step === 3 ? `<section class="guide-summary" ${mark('editor.review', 'review-summary')}><h2>Review your appearance</h2><p><strong>${title(ui.scope)}</strong> · ${skins[effective(ws, ui.scope, 'light').skin]} in light, ${skins[effective(ws, ui.scope, 'dark').skin]} in dark.</p>${highlights(ui, look, dirty)}${saveBar(ui, ws, 'Apply appearance')}</section>` : `<p class="guide-draft muted" aria-live="polite">${dirty ? 'Unsaved changes · Apply on step 4' : 'All changes saved'}</p>`;
    return `<div class="guide" ${mark('editor.guide', 'editor-layout')}><header class="guide-head"><h1>Set up appearance</h1><ol class="steps">${steps.map((label, index) => `<li>${btn(`<span>${index + 1}</span>${label}`, 'step', index, '', `editor.step.${index}`, step === index ? 'aria-current="step"' : '')}</li>`).join('')}</ol></header>${context(ui, ws)}<div class="guide-work"><div>${summary}${mapped.map(name => block(name, ui, look, ws)).join('')}${extras(ui)}${policy(ui, ws)}<div class="guide-next actions">${step > 0 ? btn('Back', 'step', step - 1, 'secondary') : ''}${step < 3 ? btn(`Continue ${icon('arrow')}`, 'step', step + 1, 'primary', 'editor.next') : ''}</div></div><aside class="guide-preview"><div class="preview-caption">Draft preview</div>${panel}</aside></div></div>`;
  }
  if (ui.concept === 'baseline') {
    return `<section class="baseline-doc" ${mark('baseline.source', 'baseline')}><h1>Current Filamizer</h1><p class="muted">Source reference for the package currently in this workspace.</p><div class="baseline-grid"><div><h2>Dashboard appearance</h2><ol><li>Open Dashboard appearance and select Appearance or Sidebar.</li><li>Choose a mode to edit and Quick setup or Full customization.</li><li>Start with a palette or skin. Mini preview gives a schematic example and live preview recolors the editor page.</li><li>Save to apply changes for everyone. My appearance in the user menu edits personal overrides.</li></ol><p>Apply a profile to populate the form. Save as profile creates a snapshot. Reset prepares default values in the form.</p></div><div><h2>Run the native reference</h2><p>The isolated reference uses the installed Filament and Filamizer code.</p><a class="button secondary" href="http://127.0.0.1:4318/preview" target="_blank" rel="noopener">Open native editor ${icon('arrow')}</a><p class="muted">If the reference server is stopped, start it with <code>node native/start.mjs</code> from design-lab.</p></div></div></section>`;
  }
  const latest = ui.version === 'v2';
  return `<div class="studio ${latest ? 'studio-v2' : 'studio-v1'}" ${mark('editor.studio', 'editor-layout')}>
    <section class="studio-canvas" aria-label="Live panel" tabindex="-1" ${mark('studio.preview', 'panel-preview')}><div class="preview-caption"><span><i></i> Draft preview</span><div class="actions">${btn('Back to controls', 'preview-jump', 'controls', 'preview-jump small quiet')}<label><span class="sr-only">Preview screen</span><select data-ui="screen">${opt({ dashboard: 'Dashboard', list: 'Resource table', create: 'Create record', edit: 'Edit record', view: 'Record details', relations: 'Related records', components: 'Components', auth: 'Sign in' }, ui.screen)}</select></label></div></div>${panel}</section>
    <aside class="inspector" aria-label="Appearance inspector" tabindex="-1" ${mark('editor.inspector', 'appearance-inspector')}><header class="inspector-head"><div class="inspector-title"><h1>Appearance</h1>${btn('Jump to preview', 'preview-jump', 'panel', 'preview-jump small secondary')}</div>${context(ui, ws)}</header>
    ${latest ? `<nav class="inspector-nav" aria-label="Appearance sections">${Object.entries(groups).map(([key, name]) => btn(name, 'group', key, 'text-nav', `editor.group.${key}`, current(ui.group === key))).join('')}</nav>` : `<label class="field v1-group"><span>Edit section</span><select data-ui="group">${opt(groups, ui.group)}</select></label>`}
    <div class="inspector-scroll">${block(ui.group, ui, look, ws)}${extras(ui)}${policy(ui, ws)}${highlights(ui, look, dirty)}</div>${saveBar(ui, ws)}</aside></div>`;
}
