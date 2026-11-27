export const SKILL_NAME = 'capability-index';

export const SKILL_DESCRIPTION = 'Find which installed DSH plugin tools and skills can handle a task, then use the matching plugin + skill combination instead of re-implementing the work.';

export const SKILL_CONTENT = `# Capability index

Use this skill when the task needs a capability you are not sure this profile already has, or when several plugins might overlap.

## Steps

1. Call \`capability_index\` with a short \`query\` (for example \`bilibili\`, \`publish\`, \`memory\`).
2. Read the two sections:
   - \`TOOLS\` lists executable actions, grouped by plugin prefix.
   - \`SKILLS\` lists on-demand workflows; prefer a skill when it matches, because it carries the process and pitfalls.
3. Pick the smallest combination that covers the task:
   - one skill for the workflow, plus the tools it names;
   - tools only when no skill matches.
4. If nothing matches, say so and fall back to a manual command; do not invent tool names.

## Rules

- Do not call every tool you see; pick one suite and follow its skill.
- Prefer suites that keep resident cost low: a skill loads on demand, a tool schema is always resident.
- When two tools overlap, note both and choose the one whose description matches the task most closely.
`;

export const SKILL_REGISTRATION = {
  name: SKILL_NAME,
  description: SKILL_DESCRIPTION,
  whenToUse: 'when the task needs a capability you are not sure is installed, or several plugins overlap',
  source: 'custom',
  content: SKILL_CONTENT,
};
