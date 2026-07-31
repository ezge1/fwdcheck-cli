import { Socket } from 'node:net';
import { performance } from 'node:perf_hooks';
import type { CheckOptions, CheckResult } from './types.ts';

export function checkTarget(options: CheckOptions): Promise<CheckResult> {
  const { target, timeoutMs } = options;
  const label = options.label ?? `${target.host}:${target.port}`;
  const started = performance.now();
  return new Promise((resolve) => {
    const socket = new Socket();
    let settled = false;
    const finish = (ok: boolean, error: string | null): void => {
      if (settled) {
        return;
      }
      settled = true;
      const rttMs = ok ? Number((performance.now() - started).toFixed(2)) : null;
      socket.destroy();
      resolve({
        label,
        host: target.host,
        port: target.port,
        ok,
        rttMs,
        error,
        checkedAt: new Date().toISOString(),
      });
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true, null));
    socket.once('timeout', () => finish(false, `timeout after ${timeoutMs}ms`));
    socket.once('error', (error: Error) => finish(false, error.message));
    socket.connect(target.port, target.host);
  });
}

export function formatCsv(results: CheckResult[]): string {
  const header = ['label', 'host', 'port', 'ok', 'rtt_ms', 'error', 'checked_at'];
  const rows = results.map((result) => [
    result.label,
    result.host,
    String(result.port),
    result.ok ? 'true' : 'false',
    result.rttMs === null ? '' : result.rttMs.toFixed(2),
    result.error ?? '',
    result.checkedAt,
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n') + '\n';
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return '"' + value.replaceAll('"', '""') + '"';
  }
  return value;
}
