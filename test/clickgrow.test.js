import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ClickGrowError, createClient, normalizeGarden } from '../src/clickgrow.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('normalizeGarden maps the cloud shape and clamps the level', () => {
  assert.deepEqual(
    normalizeGarden({ id: 7, name: 'Kitchen', water_level: 140, light_on: 1, plant_name: 'Basil' }),
    { id: '7', name: 'Kitchen', plant: 'Basil', waterLevel: 100, lightOn: true },
  );
  assert.equal(normalizeGarden({ name: 'no id' }), undefined);
});

test('listGardens logs in once, then reuses the token', async () => {
  const calls = [];
  const client = createClient(
    { email: 'a@b.c', password: 'pw' },
    {
      fetch: async (url, init) => {
        calls.push({ url, auth: init.headers.authorization });
        return url.endsWith('/auth/login') ? json({ token: 'T' }) : json({ gardens: [{ id: 1 }] });
      },
    },
  );
  assert.equal((await client.listGardens()).length, 1);
  await client.listGardens();
  assert.equal(calls.filter((c) => c.url.endsWith('/auth/login')).length, 1);
  assert.equal(calls.at(-1).auth, 'Bearer T');
});

test('an expired session logs in again once', async () => {
  let logins = 0;
  let first = true;
  const client = createClient(
    { email: 'a@b.c', password: 'pw' },
    {
      fetch: async (url) => {
        if (url.endsWith('/auth/login')) {
          logins += 1;
          return json({ token: 'T' });
        }
        if (first) {
          first = false;
          return json({}, 401);
        }
        return json({ gardens: [{ id: 1 }] });
      },
    },
  );
  assert.equal((await client.listGardens()).length, 1);
  assert.equal(logins, 2);
});

test('missing credentials and network errors raise a ClickGrowError', async () => {
  await assert.rejects(createClient({ email: '', password: '' }).listGardens(), ClickGrowError);
  const down = createClient(
    { email: 'a@b.c', password: 'pw' },
    {
      fetch: async () => {
        throw new Error('offline');
      },
    },
  );
  await assert.rejects(down.listGardens(), /unreachable/);
});

test('the error never carries the password', async () => {
  const client = createClient(
    { email: 'a@b.c', password: 'secret-pw' },
    { fetch: async () => json({}, 403) },
  );
  await assert.rejects(client.listGardens(), (err) => !err.message.includes('secret-pw'));
});
