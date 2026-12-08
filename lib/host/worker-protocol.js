export const MAX_PENDING_REQUESTS = 16;
export const MAX_REQUEST_BYTES = 64 * 1024;
export const MAX_SCOPE_BYTES = 8 * 1024 * 1024;
export const MAX_RESPONSE_BYTES = 128 * 1024 * 1024;
export const MAX_DIAGNOSTIC_CHARS = 4096;

// The child serializes only a successful route payload. The Host still owns
// its HTTP status, headers and envelope, without reserializing large text.
export class WorkerResult {
  constructor(json) {
    this.json = json;
  }
}

export function workerError(code, message) {
  return Object.assign(new Error(message), { code });
}
