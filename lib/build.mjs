/** Group tools by their name prefix and render a compact capability index. */
export function buildCapabilityIndex({ tools = [], skills = [], maxTools = 120, query = '' } = {}) {
  const needle = String(query ?? '').toLowerCase();
  const match = (item) => !needle
    || String(item.name ?? '').toLowerCase().includes(needle)
    || String(item.description ?? '').toLowerCase().includes(needle);

  const toolList = tools.filter(match).slice(0, Math.max(1, maxTools));
  const skillList = skills.filter(match);

  const groups = new Map();
  for (const tool of toolList) {
    const name = String(tool.name ?? '');
    const prefix = name.includes('_') ? `${name.split('_')[0]}_` : '(core)';
    if (!groups.has(prefix)) groups.set(prefix, []);
    groups.get(prefix).push(tool);
  }

  const lines = [];
  lines.push(`TOOLS (${toolList.length}${tools.length > toolList.length ? ` of ${tools.length}` : ''})`);
  for (const [prefix, list] of [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`[${prefix}]`);
    for (const tool of list) {
      lines.push(`- ${tool.name}${tool.description ? ` — ${String(tool.description).slice(0, 160)}` : ''}`);
    }
  }
  lines.push('');
  lines.push(`SKILLS (${skillList.length})`);
  for (const skill of skillList) {
    const hint = skill.whenToUse ? ` (use when ${skill.whenToUse})` : '';
    lines.push(`- ${skill.name}${skill.description ? ` — ${String(skill.description).slice(0, 160)}` : ''}${hint}`);
  }
  return {
    text: lines.join('\n'),
    toolCount: toolList.length,
    skillCount: skillList.length,
  };
}
