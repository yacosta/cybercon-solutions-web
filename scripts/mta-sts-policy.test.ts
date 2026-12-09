import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MTA_STS_MX,
  buildMtaStsPolicy,
  mtaStsResponse,
} from '../src/lib/mta-sts-policy.ts';

const POLICY_PATH = '/.well-known/mta-sts.txt';

test('testing policy is 200 text/plain with no redirect', async () => {
  const response = mtaStsResponse(POLICY_PATH, undefined);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(response.headers.get('cache-control'), 'max-age=300');
  assert.equal(response.headers.get('location'), null);
  assert.equal(response.headers.get('www-authenticate'), null);
  const body = await response.text();
  assert.equal(
    body,
    [
      'version: STSv1',
      'mode: testing',
      'mx: mail.protonmail.ch',
      'mx: mailsec.protonmail.ch',
      'max_age: 86400',
      '',
    ].join('\r\n'),
  );
  assert.equal(body.includes('\n') && body.split('\r\n').join('').includes('\n'), false);
  for (const mx of MTA_STS_MX) assert.ok(body.includes(`mx: ${mx}\r\n`));
});

test('enforce mode uses a 14-day max_age', async () => {
  const response = mtaStsResponse(`${POLICY_PATH}/`, ' enforce ');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('location'), null);
  const body = await response.text();
  assert.equal(body, buildMtaStsPolicy('enforce'));
  assert.match(body, /mode: enforce\r\n/);
  assert.match(body, /max_age: 1209600\r\n/);
});

test('any other mode stays in testing', async () => {
  const body = await mtaStsResponse(POLICY_PATH, 'none').text();
  assert.match(body, /mode: testing\r\n/);
  assert.match(body, /max_age: 86400\r\n/);
});

test('other paths are 404 and do not redirect', async () => {
  for (const path of ['/', '/client/', '/.well-known/security.txt', '/.well-known/mta-sts.txt/extra']) {
    const response = mtaStsResponse(path, 'enforce');
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.equal(response.headers.get('location'), null, path);
    assert.equal(await response.text(), 'Not found\r\n');
  }
});
