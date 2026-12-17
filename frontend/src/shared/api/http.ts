/** The error body Spring sends (RFC 9457 Problem Details). Only the fields we use. */
export type ProblemDetail = {
  title?: string;
  detail?: string;
  errors?: Record<string, string>;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: ProblemDetail | null,
    readonly retryAfterSeconds: number | null,
  ) {
    super(problem?.detail ?? problem?.title ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

type Options = { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown };

/**
 * Calls the backend through the Next.js /api proxy. Cookies travel automatically because the
 * browser sees a single origin. Resolves with the parsed JSON body, or undefined for 204.
 */
export async function apiFetch<T = void>(path: string, options: Options = {}): Promise<T> {
  const { method = 'GET', body } = options;
  // The browser sets the multipart Content-Type (with its boundary) for FormData itself.
  const isForm = body instanceof FormData;
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined || isForm ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      await readProblem(response),
      parseRetryAfter(response.headers.get('Retry-After')),
    );
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

async function readProblem(response: Response): Promise<ProblemDetail | null> {
  try {
    return (await response.json()) as ProblemDetail;
  } catch {
    return null;
  }
}

function parseRetryAfter(value: string | null): number | null {
  if (value === null) return null;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
}
