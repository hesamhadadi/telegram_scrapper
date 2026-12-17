import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseMessage } from '../src/message.js';

test('normalize a synthetic photo message without losing zero counts or ID precision', () => {
  const input = JSON.parse(readFileSync(new URL('./message.json', import.meta.url), 'utf8'));
  input.media.photo.id = BigInt(input.media.photo.id);
  assert.deepEqual(parseMessage(input), {
    id: 1, date: '2024-01-01T00:00:00.000Z', text: 'Demo',
    views: 0, forwards: null, replies: null, editDate: null,
    hasPhoto: true, photo: null,
    media: { type: 'photo', photoId: '9007199254740993' },
    entities: [{ type: 'MessageEntityBold', offset: 0, length: 4 }],
    reactions: [{ emoji: '👍', count: 2 }],
  });
});

test('missing text, invalid dates and nested poll labels', () => {
  const result = parseMessage({
    id: 2, date: 'invalid',
    media: { className: 'MessageMediaPoll', poll: {
      question: { text: 'Pick one' }, answers: [{ text: { text: 'A' } }, { text: 'B' }],
    } },
  });
  assert.equal(result.date, null);
  assert.equal(result.text, '');
  assert.equal(result.hasPhoto, false);
  assert.deepEqual(result.media, { type: 'poll', question: 'Pick one', answers: ['A', 'B'] });
});
