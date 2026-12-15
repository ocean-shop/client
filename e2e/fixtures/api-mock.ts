import { REMOTE_IMAGE_HOSTS } from "../../app/core/images/constants/remote-image-hosts.constants";
import { E2E_API_BASE_URL, E2E_PNG_BASE64 } from "../constants/e2e.constants";
import type {
  ApiMock,
  MockContext,
  MockHandler,
  MockReply,
  MockRoute,
  RecordedCall,
} from "../types/e2e.types";

const API_ORIGIN = new URL(E2E_API_BASE_URL).origin;

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPattern = (path: string): Pick<MockRoute, "pattern" | "paramNames"> => {
  const paramNames: string[] = [];
  const source = path
    .split("/")
    .map((segment) => {
      if (!segment.startsWith(":")) return escapeRegExp(segment);

      paramNames.push(segment.slice(1));

      return "([^/]+)";
    })
    .join("/");

  return { pattern: new RegExp(`^${source.replace(/\/$/, "")}/?$`), paramNames };
};

/** Path relative to API_BASE_URL for the backend, the full URL without the query otherwise. */
const toMockPath = (url: URL) => {
  return url.origin === API_ORIGIN ? url.pathname : `${url.origin}${url.pathname}`;
};

const parseBody = async (request: Request): Promise<unknown> => {
  const raw = await request.text();

  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
};

const toResponse = async (reply: MockReply): Promise<Response> => {
  if (reply.delayMs) await new Promise((resolve) => setTimeout(resolve, reply.delayMs));

  const status = reply.status ?? 200;
  const hasBody = reply.body !== undefined && status !== 204;

  return new Response(hasBody ? JSON.stringify(reply.body) : null, {
    status,
    headers: { ...(hasBody ? { "content-type": "application/json" } : {}), ...reply.headers },
  });
};

/** Product photos: `next/image` fetches them on the server, so they come through the proxy too. */
const isRemoteImage = (url: URL) => REMOTE_IMAGE_HOSTS.includes(url.hostname);

const imageResponse = () => {
  return new Response(Buffer.from(E2E_PNG_BASE64, "base64"), {
    status: 200,
    headers: { "content-type": "image/png" },
  });
};

/**
 * Answers every request the app makes to the backend, from the browser or from the Next server
 * (Server Components, server actions, `proxy.ts`), through Next's experimental test proxy.
 *
 * - Paths are relative to API_BASE_URL and may contain `:params`: `api.get('/catalog/products-client/by-slug/:slug', …)`.
 *   Another host is registered by its full URL. The query string is not part of the match.
 * - The most recent registration wins, so a test can override a default mock.
 * - A request without a mock gets 501 and is recorded in `unmocked`: the test fails and lists it.
 *   The storefront renders fallbacks for failed reads, so without this a missing mock would pass
 *   silently with an empty page.
 * - Images on the allow-listed hosts are answered with a 1x1 PNG.
 */
export const createApiMock = (): ApiMock => {
  const routes: MockRoute[] = [];
  const calls: RecordedCall[] = [];
  const unmocked: string[] = [];

  const match = (method: string, path: string) => {
    for (const route of routes) {
      if (route.method !== method) continue;

      const result = route.pattern.exec(path);

      if (result) {
        const params = Object.fromEntries(
          route.paramNames.map((name, index) => [name, decodeURIComponent(result[index + 1])])
        );

        return { handler: route.handler, params };
      }
    }

    return null;
  };

  const resolveReply = async (handler: MockHandler, context: MockContext) => {
    return typeof handler === "function" ? handler(context) : handler;
  };

  const api: ApiMock = {
    calls,
    unmocked,
    on: (method, path, handler) => {
      routes.unshift({ method, handler, ...toPattern(path) });

      return api;
    },
    get: (path, handler) => api.on("GET", path, handler),
    post: (path, handler) => api.on("POST", path, handler),
    put: (path, handler) => api.on("PUT", path, handler),
    patch: (path, handler) => api.on("PATCH", path, handler),
    delete: (path, handler) => api.on("DELETE", path, handler),
    callsTo: (path, method) => {
      return calls.filter((call) => call.path === path && (!method || call.method === method));
    },
    handle: async (request) => {
      const url = new URL(request.url);
      const method = request.method;

      if (method === "GET" && isRemoteImage(url)) return imageResponse();

      const path = toMockPath(url);
      const found = match(method, path);

      if (!found) {
        unmocked.push(`${method} ${path}${url.search}`);

        return toResponse({ status: 501, body: { message: `E2E: no mock for ${method} ${path}` } });
      }

      const body = await parseBody(request);
      calls.push({ method, path, query: url.searchParams, body });

      const reply = await resolveReply(found.handler, {
        request,
        params: found.params,
        query: url.searchParams,
        body,
      });

      return toResponse(reply);
    },
  };

  return api;
};
