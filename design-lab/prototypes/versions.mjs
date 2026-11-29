export const concepts = Object.freeze({
  desk: { label: 'Desk', description: 'Familiar settings, one decision at a time', versions: ['v1'] },
  studio: { label: 'Studio', description: 'Live panel with an appearance inspector', versions: ['v2', 'v1'] },
  guide: { label: 'Guide', description: 'A four-step setup with review before apply', versions: ['v1'] },
  baseline: { label: 'Current', description: 'Installed Filamizer and source reference', versions: ['v5.11-reference'] },
});

export const targetAliases = Object.freeze({
  'studio:v1>v2': { 'editor.primary-color': 'editor.color.primary' },
  'studio:v2>v1': { 'editor.color.primary': 'editor.primary-color' },
});

export const targetId = (concept, version, id) => targetAliases[`${concept}:v2>${version}`]?.[id] ?? id;
