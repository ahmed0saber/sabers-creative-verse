// Client for the AI proxy project.
// The proxy holds the model key and the portfolio context; the browser only
// sends the question and reads the answer as server-sent events.

// Not a secret: it's the public address of the proxy.
const PROXY_URL = process.env.NEXT_PUBLIC_AI_PROXY_URL;

// Must match the proxy's limit.
export const MAX_QUESTION_LENGTH = 500;

export type ProxyHistoryItem = { role: "user" | "assistant"; content: string };

export type AIProxyErrorCode =
  | "bad_request"
  | "origin_not_allowed"
  | "rate_limited"
  | "model_busy"
  | "upstream_error"
  | "stream_failed"
  | "network"
  | "unknown";

export class AIProxyError extends Error {
  constructor(
    public code: AIProxyErrorCode,
    message: string,
    /** Seconds to wait, sent with the two 429 codes. */
    public retryAfter?: number,
  ) {
    super(message);
    this.name = "AIProxyError";
  }
}

interface StreamChatOptions {
  message: string;
  history?: ProxyHistoryItem[];
  signal?: AbortSignal;
  onDelta: (text: string) => void;
}

const readErrorBody = async (response: Response): Promise<AIProxyError> => {
  let body: { error?: string; message?: string; retryAfter?: number } = {};
  try {
    body = await response.json();
  } catch {
    // Not JSON (e.g. a platform error page); fall through to the defaults.
  }
  const retryHeader = Number(response.headers.get("retry-after"));
  return new AIProxyError(
    (body.error as AIProxyErrorCode) ?? "unknown",
    body.message ?? `The AI proxy answered with HTTP ${response.status}.`,
    body.retryAfter ?? (retryHeader || undefined),
  );
};

/** Parses one SSE event block ("event: x\ndata: {...}"). */
const parseEvent = (block: string) => {
  let event = "message";
  const data: string[] = [];
  for (const line of block.split("\n")) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
  }
  return { event, data: data.length ? JSON.parse(data.join("\n")) : null };
};

/**
 * Asks the proxy a question and streams the answer through `onDelta`.
 * Resolves with `cantAnswer: true` when the question isn't about the
 * portfolio. Throws `AIProxyError` on any failure.
 */
export async function streamChat({
  message,
  history = [],
  signal,
  onDelta,
}: StreamChatOptions): Promise<{ cantAnswer: boolean }> {
  let response: Response;
  try {
    response = await fetch(`${PROXY_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AIProxyError("network", "Couldn't reach the AI proxy.");
  }

  if (!response.ok || !response.body) throw await readErrorBody(response);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value.replace(/\r\n/g, "\n");

      // Events end with a blank line; keep a trailing partial event.
      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf("\n\n");
        if (!block.trim()) continue;

        const { event, data } = parseEvent(block);
        if (event === "delta" && data?.text) onDelta(data.text);
        else if (event === "done") return { cantAnswer: Boolean(data?.cantAnswer) };
        else if (event === "error") {
          throw new AIProxyError(data?.error ?? "stream_failed", data?.message ?? "The answer was cut off.");
        }
      }
    }
  } catch (error) {
    if (error instanceof AIProxyError || signal?.aborted) throw error;
    throw new AIProxyError("stream_failed", "The answer was cut off.");
  } finally {
    // Closes the connection if we returned before the stream ended.
    reader.cancel().catch(() => {});
  }

  throw new AIProxyError("stream_failed", "The answer ended unexpectedly.");
}
