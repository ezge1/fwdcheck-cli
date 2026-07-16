export interface Target {
  host: string;
  port: number;
}

export interface CheckOptions {
  target: Target;
  timeoutMs: number;
  label?: string;
}

export interface CheckResult {
  label: string;
  host: string;
  port: number;
  ok: boolean;
  rttMs: number | null;
  error: string | null;
  checkedAt: string;
}

export interface CliOptions {
  target: Target;
  timeoutMs: number;
  csvPath: string | null;
  json: boolean;
  help: boolean;
}
