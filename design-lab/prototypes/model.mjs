import { concepts } from './versions.mjs';

export const skins = { classic: 'Classic', glass: 'Liquid Glass', neon: 'Neon', soft: 'Soft', minimal: 'Minimal' };
export const skinNotes = { classic: 'Neutral surfaces', glass: 'Translucent depth', neon: 'Luminous edge', soft: 'Tinted, rounded surfaces', minimal: 'Flat, line-led surfaces' };
export const colorLabels = { primary: 'Primary', background: 'Canvas', surface: 'Surface', input: 'Input', text: 'Text', muted: 'Secondary text', border: 'Border', success: 'Success', warning: 'Warning', danger: 'Danger', info: 'Information' };
export const presets = { indigo: ['Royal Indigo', '#4f46e5', '#a5b4fc'], navy: ['Corporate Navy', '#1a4a7c', '#8ec5f5'], forest: ['Forest', '#27604f', '#8ed4b8'], clay: ['Terracotta', '#9c3c29', '#ffad94'] };
export const defaults = {
  light: { skin: 'classic', primary: '#4f46e5', background: '#f9fafb', surface: '#ffffff', input: '#ffffff', text: '#030712', muted: '#505a68', border: '#d6dbe3', success: '#166534', warning: '#854d0e', danger: '#a32118', info: '#174c92', backdrop: 'none', motion: 'off', speed: '14', intensity: '66', angle: '135', stopOne: '#b9cbc0', stopTwo: '#d9cbea', stopThree: '#b6cbe0', glow: '45', opacity: '84', blur: '16', readable: 'on' },
  dark: { skin: 'classic', primary: '#a5b4fc', background: '#0c101b', surface: '#151a29', input: '#1b2030', text: '#f5f5fa', muted: '#b2b9ca', border: '#434b60', success: '#86efac', warning: '#fde68a', danger: '#fca5a5', info: '#93c5fd', backdrop: 'none', motion: 'off', speed: '14', intensity: '66', angle: '135', stopOne: '#20433b', stopTwo: '#462e62', stopThree: '#243455', glow: '45', opacity: '84', blur: '16', readable: 'on' },
  typography: { font: 'System', arabicFont: 'Tahoma', fontSize: '14', density: 'comfortable', radius: '8' },
  navigation: { style: 'standard', collapsible: 'yes', label: '', labelAr: '', hideReports: 'no', reportsFirst: 'no' },
  policy: { allowed: Object.keys(skins), appearance: 'system' },
};
export const personalDefaults = { light: {}, dark: {}, typography: {}, navigation: {}, policy: {} };
export const defaultsFor = scope => structuredClone(scope === 'shared' ? defaults : personalDefaults);
export const uiDefaults = { concept: 'studio', version: 'v2', section: 'editor', screen: 'dashboard', group: 'skin', advanced: false, step: 0, scope: 'shared', mode: 'light', direction: 'ltr', device: 'desktop', scenario: 'operations', condition: 'filled', navigationSize: 'standard', compare: 'baseline:v5.11-reference', compareScreen: 'panel', annotate: false, feedback: false, compact: false, navOpen: false, showSaved: false, formTab: 'details', record: 'WO-2418', search: '', status: '', sort: 'id-desc', page: 0, selected: [] };

export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const title = value => value.charAt(0).toUpperCase() + value.slice(1);
export const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const hex = value => /^#[0-9a-f]{6}$/i.test(value) ? value : '#777777';
export const opt = (options, value) => Object.entries(options).map(([key, name]) => `<option value="${esc(key)}" ${String(value) === key ? 'selected' : ''}>${esc(name)}</option>`).join('');
export const mark = (id, component) => `data-target="${esc(id)}"${component ? ` data-component="${esc(component)}"` : ''}`;
export const btn = (label, command, value = '', cls = '', id = '', attrs = '') => `<button type="button" class="button ${cls}" data-action="${command}" data-value="${esc(value)}"${id ? ` ${mark(id)}` : ''} ${attrs}>${label}</button>`;
export const pressed = on => `aria-pressed="${Boolean(on)}"`;
export const current = on => on ? 'aria-current="page"' : '';
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 6-2 6-2 8h16c0-2-2-2-2-8m-8 12h4"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>', chat: '<path d="M20 15a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>',
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>', check: '<path d="m5 12 4 4L19 6"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  records: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  person: '<circle cx="12" cy="8" r="3"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  reports: '<path d="M4 19h16M7 16v-4m5 4V6m5 10V9"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0m1-14a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon: '<path d="M20 15a8.5 8.5 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z"/>',
  compare: '<rect x="3" y="5" width="7" height="14" rx="1"/><rect x="14" y="5" width="7" height="14" rx="1"/>',
  cursor: '<path d="m5 3 14 9-7 1-3 6-4-16Z"/>',
})[name] ?? ''}</svg>`;

const lexicon = { Dashboard: 'لوحة المعلومات', 'Work orders': 'أوامر العمل', Operations: 'العمليات', Customers: 'العملاء', 'New record': 'سجل جديد', Search: 'بحث', Notifications: 'الإشعارات', Summary: 'ملخص', Details: 'التفاصيل', Relations: 'السجلات المرتبطة', Status: 'الحالة', Name: 'الاسم', Owner: 'المسؤول', Reference: 'المرجع', Save: 'حفظ', Cancel: 'إلغاء', Edit: 'تعديل', Open: 'مفتوح', Scheduled: 'مجدول', Complete: 'مكتمل', 'Needs review': 'قيد المراجعة', 'My appearance': 'المظهر الشخصي', 'Sign in': 'تسجيل الدخول', 'Components': 'المكونات', Settings: 'الإعدادات', 'Operations and regional service coordination': 'العمليات وتنسيق الخدمات عبر المناطق والفروع الإقليمية', Orders: 'الطلبات', Articles: 'المقالات', Commerce: 'التجارة', Publishing: 'النشر', 'Reset filters': 'إعادة تعيين عوامل التصفية' };
export const tr = (ui, label) => ui.direction === 'rtl' ? lexicon[label] ?? label : label;
Object.assign(lexicon, { 'View all': 'عرض الكل', 'Reporting and performance metrics': 'التقارير ومؤشرات قياس الأداء', 'Regional teams and partner organizations': 'الفرق الإقليمية والمؤسسات الشريكة', 'Global search': 'بحث عام', 'Toggle panel navigation': 'تبديل قائمة التنقل', 'All statuses': 'كل الحالات', Updated: 'آخر تحديث', Previous: 'السابق', Next: 'التالي', View: 'عرض', 'Open modal': 'فتح نافذة', 'Open slide-over': 'فتح لوحة جانبية' });

export function readDemo() {
  try { return JSON.parse(localStorage.getItem('filamizer-design-lab-1')) ?? {}; }
  catch { return {}; }
}
export function persistDemo(data) {
  try { localStorage.setItem('filamizer-design-lab-1', JSON.stringify(data)); return true; }
  catch { return false; }
}

export function newWorkspace() {
  const forest = defaultsFor('shared');
  forest.light.primary = presets.forest[1];
  forest.dark.primary = presets.forest[2];
  return {
    shared: { saved: defaultsFor('shared'), draft: defaultsFor('shared') },
    personal: { saved: defaultsFor('personal'), draft: defaultsFor('personal') },
    profiles: [{ id: 'fieldwork', name: 'Fieldwork green', scope: 'shared', data: forest }],
  };
}

export function getWorkspace(data, concept, version = concepts[concept].versions[0]) {
  const key = `${concept}:${version}`;
  return data.workspaces[key] ??= newWorkspace();
}

export function effective(ws, scope, mode, draft = true) {
  const shared = ws.shared[scope === 'shared' && draft ? 'draft' : 'saved'];
  const personal = scope === 'personal' && shared.policy.allowed.length ? ws.personal[draft ? 'draft' : 'saved'] : personalDefaults;
  const look = { ...shared[mode], ...personal[mode] };
  if (scope === 'personal' && !shared.policy.allowed.includes(look.skin)) look.skin = shared[mode].skin;
  return { ...look, ...shared.typography, ...personal.typography, navigation: shared.navigation };
}

const luminance = color => {
  const channels = hex(color).slice(1).match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
};
export function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + .05) / (low + .05);
}
export const ink = color => contrast(color, '#ffffff') > contrast(color, '#0a0e14') ? '#ffffff' : '#0a0e14';
export const checks = look => [['Text on surface', look.text, look.surface], ['Text on canvas', look.text, look.background], ['Secondary text on surface', look.muted, look.surface], ['Text on input', look.text, look.input], ['Primary button label', ink(look.primary), look.primary]].map(([label, fg, bg]) => ({ label, ratio: contrast(fg, bg) }));

export function panelTokens(look, direction) {
  const font = ({ System: 'system-ui', Serif: 'Georgia, serif', Mono: 'Consolas, monospace', Humanist: '"Trebuchet MS", sans-serif', Tahoma: 'Tahoma, sans-serif', 'Segoe UI': '"Segoe UI", sans-serif', Arial: 'Arial, sans-serif' })[direction === 'rtl' ? look.arabicFont : look.font] ?? 'system-ui';
  const readable = look.skin === 'glass' && look.readable === 'on';
  const foreground = (value, surface) => readable && contrast(value, surface) < 4.5 ? ink(surface) : hex(value);
  const inputBorder = [look.border, '#777777', '#999999', ink(look.input)].find(color => contrast(color, look.input) >= 3 && contrast(color, look.surface) >= 3) ?? ink(look.input);
  const colors = Object.keys(colorLabels).filter(key => !['text', 'muted'].includes(key)).map(key => `--p-${key}:${hex(look[key])}`);
  return [...colors, `--p-text:${foreground(look.text, look.surface)}`, `--p-muted:${foreground(look.muted, look.surface)}`, `--p-canvas-ink:${foreground(look.text, look.background)}`, `--p-input-ink:${foreground(look.text, look.input)}`, `--p-input-border:${hex(inputBorder)}`, `--p-ink:${ink(look.primary)}`, `--p-focus:${contrast(look.primary, look.surface) >= 3 ? hex(look.primary) : ink(look.surface)}`, `--p-font:${font}`, `--p-size:${Number(look.fontSize)}px`, `--p-radius:${Number(look.radius)}px`, `--p-space:${({ compact: 6, comfortable: 10, spacious: 14 })[look.density]}px`, `--p-angle:${Number(look.angle)}deg`, `--p-intensity:${Number(look.intensity)}%`, `--p-opacity:${Number(look.opacity)}%`, `--p-glow:${Number(look.glow)}%`, `--p-blur:${Number(look.blur)}px`, `--p-speed:${Number(look.speed)}s`, ...['stopOne', 'stopTwo', 'stopThree'].map(key => `--p-${key}:${hex(look[key])}`)].join(';');
}
