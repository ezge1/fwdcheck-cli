import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { parseArgs, parseTarget } from '../src/args.ts';
import { checkTarget, formatCsv } from '../src/check.ts';

test('parseTarget reads host and port', () => {
  assert.deepEqual(parseTarget('localhost:5432'), { host: 'localhost', port: 5432 });
});

test('parseTarget supports bracketed IPv6', () => {
  assert.deepEqual(parseTarget('[::1]:6379'), { host: '::1', port: 6379 });
});

test('parseTarget rejects missing port', () => {
  assert.throws(() => parseTarget('localhost'), /host:port/);
});

test('parseArgs applies defaults', () => {
  const options = parseArgs(['localhost:5432']);
  assert.equal(options.timeoutMs, 2000);
  assert.equal(options.csvPath, null);
  assert.equal(options.json, false);
});

test('parseArgs reads csv and timeout', () => {
  const options = parseArgs(['localhost:5432', '--timeout', '250', '--csv', 'out.csv']);
  assert.equal(options.timeoutMs, 250);
  assert.equal(options.csvPath, 'out.csv');
});

test('parseArgs rejects bad timeout', () => {
  assert.throws(() => parseArgs(['localhost:5432', '--timeout', '0']), /between 1 and 60000/);
});

test('checkTarget reaches a local listener', async () => {
  const server = createServer((socket) => socket.end());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  try {
    const result = await checkTarget({
      target: { host: '127.0.0.1', port: address.port },
      timeoutMs: 1000,
      label: 'local',
    });
    assert.equal(result.ok, true);
    assert.equal(result.label, 'local');
    assert.equal(typeof result.rttMs, 'number');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('formatCsv quotes labels with commas', () => {
  const csv = formatCsv([
    {
      label: 'db,primary',
      host: 'localhost',
      port: 5432,
      ok: true,
      rttMs: 1.25,
      error: null,
      checkedAt: '2024-01-01T00:00:00.000Z',
    },
  ]);
  assert.match(csv, /^label,host,port,ok,rtt_ms,error,checked_at\n/);
  assert.match(csv, /"db,primary",localhost,5432,true,1.25,,2024-01-01T00:00:00.000Z\n$/);
});
