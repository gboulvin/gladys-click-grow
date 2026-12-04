import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults with empty credentials', () => {
  assert.deepEqual(normalizeConfig(), { ...DEFAULT_CONFIG, email: '', password: '' });
});

test('normalizeConfig trims the email and coerces numeric strings', () => {
  const config = normalizeConfig({
    email: ' a@b.c ',
    poll_frequency: '600',
    low_water_threshold: '30',
  });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.poll_frequency, 600);
  assert.equal(config.low_water_threshold, 30);
});

test('normalizeConfig bounds the interval and the threshold', () => {
  const config = normalizeConfig({ poll_frequency: 5, low_water_threshold: 500 });
  assert.equal(config.poll_frequency, 60);
  assert.equal(config.low_water_threshold, 100);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});
