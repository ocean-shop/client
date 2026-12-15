export type MockMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type MockReply = {
  status?: number;
  body?: unknown;
  headers?: Record<string, string>;
  /** Delay before answering, e.g. to capture a loading state. */
  delayMs?: number;
};

export type MockContext = {
  request: Request;
  /** Values of `:name` segments of the registered path. */
  params: Record<string, string>;
  query: URLSearchParams;
  /** Parsed JSON body, or null. */
  body: unknown;
};

export type MockHandler = MockReply | ((context: MockContext) => MockReply | Promise<MockReply>);

export type RecordedCall = {
  method: string;
  /** Path relative to API_BASE_URL, or the full URL for another host. */
  path: string;
  query: URLSearchParams;
  body: unknown;
};

export type MockRoute = {
  method: MockMethod;
  pattern: RegExp;
  paramNames: string[];
  handler: MockHandler;
};

export type ApiMock = {
  /** Every answered request, to assert what the app sent. */
  calls: RecordedCall[];
  /** Requests nobody mocked: the fixture fails the test with this list. */
  unmocked: string[];
  on: (method: MockMethod, path: string, handler: MockHandler) => ApiMock;
  get: (path: string, handler: MockHandler) => ApiMock;
  post: (path: string, handler: MockHandler) => ApiMock;
  put: (path: string, handler: MockHandler) => ApiMock;
  patch: (path: string, handler: MockHandler) => ApiMock;
  delete: (path: string, handler: MockHandler) => ApiMock;
  /** Calls made to `path` (exact, without the query), optionally of one method. */
  callsTo: (path: string, method?: MockMethod) => RecordedCall[];
  /** Answers one intercepted request; wired to Next's `next.onFetch`. */
  handle: (request: Request) => Promise<Response>;
};

export type E2eUser = {
  id: string;
  email: string | null;
  mobileNumber: string | null;
};
