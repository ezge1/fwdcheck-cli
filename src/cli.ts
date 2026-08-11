#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs, usage } from './args.ts';
import { checkTarget, formatCsv } from './check.ts';
import type { CliOptions } from './types.ts';

export async function main(argv: string[]): Promise<number> {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`fwdcheck: ${message}`);
    console.error(usage());
    return 2;
  }
  if (options.help) {
    console.log(usage());
    return 0;
  }
  const result = await checkTarget({
    target: options.target,
    timeoutMs: options.timeoutMs,
  });
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const rtt = result.rttMs === null ? '-' : `${result.rttMs.toFixed(2)}ms`;
    const suffix = result.error === null ? '' : ` error=${result.error}`;
    console.log(`${result.label} ${result.ok ? 'ok' : 'fail'} rtt=${rtt}${suffix}`);
  }
  if (options.csvPath !== null) {
    writeFileSync(options.csvPath, formatCsv([result]), 'utf8');
  }
  return result.ok ? 0 : 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
