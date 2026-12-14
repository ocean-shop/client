import { vi } from "vitest";

/** A JSON `Response` with the given status (200 by default). */
export const jsonResponse = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), {
    status: 200,
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
  });

/** An empty `Response`, e.g. a 204 or an error status with no body. */
export const emptyResponse = (status: number) => new Response(null, { status });

/**
 * Replaces the global `fetch` for one test. Each call answers with the next response in order,
 * and the last one repeats, so `mockFetch(jsonResponse(x))` answers every request with `x`.
 */
export const mockFetch = (...responses: (Response | Error)[]) => {
  let index = 0;

  const fetchMock = vi.fn(async () => {
    const next = responses[Math.min(index, responses.length - 1)];
    index += 1;

    if (next instanceof Error) throw next;

    return next.clone();
  });

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
};

/** The URL and init of the n-th `fetch` call (first by default). */
export const getFetchCall = (fetchMock: ReturnType<typeof mockFetch>, index = 0) => {
  const [input, init] = fetchMock.mock.calls[index] as unknown as [RequestInfo | URL, RequestInit?];

  return { url: String(input), init: init ?? {} };
};
