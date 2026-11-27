import assert from 'node:assert/strict';
import test from 'node:test';

import { buildCapabilityIndex } from '../lib/build.mjs';

const tools = [
  { name: 'bili_upload', description: 'upload a video' },
  { name: 'bili_edit', description: 'edit metadata' },
  { name: 'publish_npm', description: 'publish to npm' },
  { name: 'read_file' },
];
const skills = [
  { name: 'bilibili-upload', description: 'upload workflow', whenToUse: 'uploading' },
  { name: 'publish-release', description: 'release workflow' },
];

test('groups tools by prefix and lists skills', () => {
  const out = buildCapabilityIndex({ tools, skills });
  assert.match(out.text, /TOOLS \(4\)/);
  assert.match(out.text, /\[bili_\]/);
  assert.match(out.text, /\[publish_\]/);
  assert.match(out.text, /\[read_\]/);
  assert.match(out.text, /SKILLS \(2\)/);
  assert.match(out.text, /bilibili-upload/);
  assert.equal(out.toolCount, 4);
  assert.equal(out.skillCount, 2);
});

test('filters by query and respects maxTools', () => {
  const out = buildCapabilityIndex({ tools, skills, query: 'bili', maxTools: 1 });
  assert.match(out.text, /bili_upload/);
  assert.doesNotMatch(out.text, /publish_npm/);
  assert.equal(out.toolCount, 1);
});
