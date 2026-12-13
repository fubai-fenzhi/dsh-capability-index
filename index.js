import { buildCapabilityIndex } from './lib/build.mjs';
import { SKILL_REGISTRATION } from './lib/skill.mjs';

export const name = 'dsh-capability-index';
export const inject = ['tools', 'workingDirectory'];

const textOutput = {
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['text'],
    properties: { text: { type: 'string' } },
  },
  render: (_args, value) => [{ type: 'text', text: value.text }],
};

const present = (title) => (args) => ({ card: 'generic', title, kind: 'other', rawInput: args });

function objectSchema(properties, required = []) {
  return { type: 'object', additionalProperties: false, properties, required };
}

export function apply(ctx) {
  ctx.tools.register({
    name: 'capability_index',
    description: 'List installed DSH tools and skills grouped by plugin suite, so you can pick the right plugin + skill combination for a task. Use it when you are unsure whether a capability exists or several plugins overlap.',
    parameters: objectSchema({
      query: { type: 'string', description: 'Optional keyword filter, for example "bilibili", "publish" or "memory".' },
      maxTools: { type: 'integer', description: 'Maximum tools listed (default 120).' },
    }, []),
    output: textOutput,
    async execute(args, exec) {
      let tools = [];
      try {
        // DSH 0.3 (Native/PTC registries) exposes getAll(scope); DSH 0.2
        // exposes definitions(). Prefer getAll, fall back to definitions for the
        // old runtime. Pass the calling agent as scope so scoped tools resolve.
        const readTools = () => {
          if (typeof ctx.tools.getAll === 'function') {
            try {
              return ctx.tools.getAll(exec?.agent);
            } catch (error) {
              if (typeof ctx.tools.definitions !== 'function') throw error;
            }
          }
          return typeof ctx.tools.definitions === 'function' ? ctx.tools.definitions() : [];
        };
        tools = (readTools() || []).map((definition) => ({
          name: definition.name,
          description: definition.description ?? '',
        }));
      } catch {
        tools = [];
      }
      let skills = [];
      try {
        const registry = ctx.get('skills');
        if (registry) {
          // The session catalog is scoped to the calling agent and its working
          // directory. Listing without them only returns runtime (plugin)
          // skills, so user/project skills such as `xiaping` were invisible.
          const agent = exec?.agent;
          let cwd;
          try {
            cwd = agent && ctx.workingDirectory ? await ctx.workingDirectory.ensure(agent, exec?.signal) : process.cwd();
          } catch {
            cwd = process.cwd();
          }
          skills = await registry.list({ cwd, signal: exec?.signal, scope: agent });
        }
      } catch {
        skills = [];
      }
      const result = buildCapabilityIndex({
        tools,
        skills,
        maxTools: Number.isInteger(args.maxTools) ? args.maxTools : 120,
        query: typeof args.query === 'string' ? args.query : '',
      });
      return { text: result.text };
    },
    presentCall: present('能力索引'),
  });

  const skills = ctx.get('skills');
  if (skills) ctx.effect(() => skills.register(SKILL_REGISTRATION));
}
