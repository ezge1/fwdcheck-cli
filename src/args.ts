import type { CliOptions, Target } from './types.ts';

export function parseTarget(raw: string): Target {
  const value = raw.trim();
  if (value.length === 0) {
    throw new Error('target must not be empty');
  }
  let host = '';
  let portText = '';
  if (value.startsWith('[')) {
    const end = value.indexOf(']');
    if (end === -1 || value[end + 1] !== ':') {
      throw new Error('IPv6 target must look like [::1]:5432');
    }
    host = value.slice(1, end);
    portText = value.slice(end + 2);
  } else {
    const colon = value.lastIndexOf(':');
    if (colon <= 0 || colon === value.length - 1) {
      throw new Error('target must look like host:port');
    }
    host = value.slice(0, colon);
    portText = value.slice(colon + 1);
  }
  if (host.length === 0) {
    throw new Error('host must not be empty');
  }
  if (!/^[0-9]+$/.test(portText)) {
    throw new Error('port must be a number');
  }
  const port = Number(portText);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('port must be between 1 and 65535');
  }
  return { host, port };
}

export function parseArgs(argv: string[]): CliOptions {
  let target: Target | null = null;
  let timeoutMs = 2000;
  let csvPath: string | null = null;
  let json = false;
  let help = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      help = true;
      continue;
    }
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--timeout') {
      const next = argv[index + 1];
      if (next === undefined) {
        throw new Error('--timeout needs a value');
      }
      timeoutMs = parseTimeout(next);
      index += 1;
      continue;
    }
    if (arg === '--csv') {
      const next = argv[index + 1];
      if (next === undefined || next.length === 0) {
        throw new Error('--csv needs a path');
      }
      csvPath = next;
      index += 1;
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    }
    if (target !== null) {
      throw new Error('only one target may be provided');
    }
    target = parseTarget(arg);
  }
  if (help) {
    return { target: target ?? { host: 'localhost', port: 1 }, timeoutMs, csvPath, json, help };
  }
  if (target === null) {
    throw new Error('target is required');
  }
  return { target, timeoutMs, csvPath, json, help };
}

function parseTimeout(raw: string): number {
  if (!/^[0-9]+$/.test(raw)) {
    throw new Error('timeout must be a positive integer');
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 60000) {
    throw new Error('timeout must be between 1 and 60000 milliseconds');
  }
  return value;
}

export function usage(): string {
  return [
    'Usage: fwdcheck <host:port> [options]',
    '',
    'Options:',
    '  --timeout <ms>   connect timeout in milliseconds (default: 2000)',
    '  --csv <path>     write a one-row CSV report',
    '  --json           print the result as JSON',
    '  --help, -h       show this help',
  ].join('\n');
}
