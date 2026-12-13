import assert from 'node:assert/strict';
import test from 'node:test';

import { apply } from '../index.js';

function makeCtx({ skills, workingDirectory, toolApi }) {
  const registered = [];
  const tools = {
    register: (tool) => registered.push(tool),
    definitions: () => [],
    ...(toolApi || {}),
  };
  return {
    registered,
    workingDirectory,
    tools,
    get: (name) => (name === 'skills' ? skills : name === 'workingDirectory' ? workingDirectory : undefined),
    effect: (callback) => callback(),
  };
}

function makeSkills(calls, entries) {
  return {
    async list(options) {
      calls.push(options);
      return entries;
    },
    register() {},
  };
}

test('capability_index asks the scoped catalog with the agent cwd, so user skills are listed', async () => {
  const calls = [];
  const agent = { id: 'agent-1' };
  const skills = makeSkills(calls, [{ name: 'xiaping', description: '虾评平台对接', whenToUse: '发布技能时' }]);
  const ctx = makeCtx({
    skills,
    workingDirectory: { ensure: async (target, signal) => (target === agent && signal === undefined ? 'E:/ws' : '') },
  });
  apply(ctx);
  const tool = ctx.registered.find((item) => item.name === 'capability_index');
  const result = await tool.execute({}, { agent, signal: undefined });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].cwd, 'E:/ws');
  assert.equal(calls[0].scope, agent);
  assert.match(result.text, /SKILLS \(1\)/);
  assert.match(result.text, /xiaping/);
});

test('capability_index falls back to process.cwd when no agent is attached', async () => {
  const calls = [];
  const skills = makeSkills(calls, [{ name: 'role-guard', description: '身份自检' }]);
  const ctx = makeCtx({ skills, workingDirectory: { ensure: async () => 'E:/never' } });
  apply(ctx);
  const tool = ctx.registered.find((item) => item.name === 'capability_index');
  const result = await tool.execute({}, {});
  assert.equal(calls[0].cwd, process.cwd());
  assert.equal(calls[0].scope, undefined);
  assert.match(result.text, /role-guard/);
});

test('capability_index still works when the skills registry is unavailable', async () => {
  const ctx = makeCtx({ skills: undefined, workingDirectory: undefined });
  apply(ctx);
  const tool = ctx.registered.find((item) => item.name === 'capability_index');
  const result = await tool.execute({}, { agent: { id: 'a' } });
  assert.match(result.text, /SKILLS \(0\)/);
});

test('0.3 registry: uses getAll(scope) when present', async () => {
  const calls = [];
  const agent = { id: 'agent-7' };
  const ctx = makeCtx({
    toolApi: {
      getAll: (scope) => (calls.push(scope), [
        { name: 'bili_upload', description: 'upload a video' },
        { name: 'publish_npm', description: 'publish to npm' },
      ]),
    },
  });
  apply(ctx);
  const tool = ctx.registered.find((item) => item.name === 'capability_index');
  const result = await tool.execute({}, { agent });
  assert.equal(calls[0], agent);
  assert.match(result.text, /TOOLS \(2\)/);
  assert.match(result.text, /bili_upload/);
  assert.match(result.text, /publish_npm/);
});

test('0.2 registry: falls back to definitions() when getAll() is absent', async () => {
  const ctx = makeCtx({
    toolApi: {
      getAll: undefined,
      definitions: () => [{ name: 'read_file', description: 'read a file' }],
    },
  });
  apply(ctx);
  const tool = ctx.registered.find((item) => item.name === 'capability_index');
  const result = await tool.execute({}, {});
  assert.match(result.text, /TOOLS \(1\)/);
  assert.match(result.text, /read_file/);
});
