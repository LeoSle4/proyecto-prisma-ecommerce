import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.ORDER_RATE_LIMIT_MAX = '2';
process.env.TRUST_PROXY = '1';

const { createApp } = await import('../app.js');

describe('public order rate limit', () => {
  let server;
  let url;

  before(async () => {
    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    url = `http://127.0.0.1:${server.address().port}/api/public/orders`;
  });

  after(() => server.close());

  // An empty body fails validation before any database access
  const post = (ip) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
      body: '{}',
    });

  it('rejects a client that exceeds the limit with 429 and Retry-After', async () => {
    assert.equal((await post('203.0.113.1')).status, 400);
    assert.equal((await post('203.0.113.1')).status, 400);

    const blocked = await post('203.0.113.1');
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    assert.ok((await blocked.json()).message);
  });

  it('keeps an independent allowance per client', async () => {
    assert.equal((await post('203.0.113.2')).status, 400);
  });
});
