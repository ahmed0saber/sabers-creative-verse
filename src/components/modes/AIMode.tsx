"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useSyncExternalStore,
} from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import Markdown from "@/components/Markdown";
import { ChevronDown, Send, Loader2, MessageCircle } from "lucide-react";
import { quickQuestions } from "@/utils/quickQuestions";
import {
  AIProxyError,
  MAX_QUESTION_LENGTH,
  streamChat,
  type ProxyHistoryItem,
} from "@/lib/ai-proxy";

// The model is chosen by the AI proxy (GROQ_MODEL); keep this in step with it.
const MODEL_LABEL = "GPT-OSS 120B";

const initialMessage = `Hi! I'm Ahmed's AI assistant, powered by ${MODEL_LABEL}. I can answer questions about Ahmed's work, projects, games, open-source contributions, articles, favorite books, and more. Feel free to ask me anything!`;

const DEFAULT_COOLDOWN = 10;
const MAX_COOLDOWN = 60;
// Earlier messages sent along so visitors can ask follow-up questions.
const HISTORY_MESSAGES = 6;

const genericErrorMessage =
  "Sorry, I encountered an error connecting to the AI model. You can try the predefined questions below.";

const noopSubscribe = () => () => {};

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  // Typed questions and the model's answers to them, which are sent as
  // context for follow-ups. Quick-question answers and errors are left out.
  inHistory?: boolean;
}

/** Seconds left on a countdown, ticking down to 0 once a second. */
const useCountdown = () => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((prev) => Math.max(prev - 1, 0)), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return [seconds, setSeconds] as const;
};

const clampCooldown = (seconds: number) =>
  Math.min(Math.max(Math.ceil(seconds), 1), MAX_COOLDOWN);

const buildHistory = (messages: ChatMessage[]): ProxyHistoryItem[] =>
  messages
    .filter((message) => message.inHistory && message.content)
    .slice(-HISTORY_MESSAGES)
    .map(({ role, content }) => ({ role, content }));

/** A visitor's question and the empty bubble its answer goes into. */
const createExchange = (question: string): [ChatMessage, ChatMessage] => {
  const now = Date.now();
  const timestamp = new Date(now);
  return [
    { id: `${now}`, role: "user", content: question, timestamp },
    { id: `${now + 1}`, role: "assistant", content: "", timestamp },
  ];
};

/** Types out a ready answer, faster for long ones (about 3 seconds at most). */
const typeOut = async (text: string, show: (text: string) => void) => {
  const step = Math.max(3, Math.ceil(text.length / 200));
  for (let end = step; end < text.length + step; end += step) {
    await new Promise((resolve) => setTimeout(resolve, 15));
    show(text.slice(0, end));
  }
};

const AIMode = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "assistant",
      content: initialMessage,
      timestamp: new Date(),
    },
  ]);
  // The answer being written. Kept apart from `messages` so that only its own
  // bubble re-renders, and the chat doesn't scroll, on every piece of text.
  const [draft, setDraft] = useState<{ id: string; text: string } | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  // Short pause after every answer; blocks typed and quick questions.
  const [cooldown, setCooldown] = useCountdown();
  // The proxy's "retry after" wait when it is rate limiting. Only typed
  // questions need the model, so the quick questions stay available.
  const [retryWait, setRetryWait] = useCountdown();
  const askingBlocked = isLoading || cooldown > 0 || retryWait > 0;
  // Timestamps depend on the visitor's clock and locale, so they are only
  // rendered in the browser (the page HTML is generated at build time).
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, { answer: string; cantAnswer: boolean }>>(
    new Map(),
  );

  // Leaving the page cancels an answer that is still streaming.
  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, questionsOpen]);

  const startCooldown = useCallback(
    (seconds = DEFAULT_COOLDOWN) => setCooldown(clampCooldown(seconds)),
    [setCooldown],
  );

  const handleSendMessage = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || askingBlocked) return;

    const exchange = createExchange(trimmedInput);
    const [{ id: userMessageId }, { id: assistantMessageId }] = exchange;

    const history = buildHistory(messages);
    setMessages((prev) => [...prev, ...exchange]);
    setInput("");
    setIsLoading(true);
    let rateLimited = false;

    try {
      const cacheKey = trimmedInput.toLowerCase();
      const cached = cacheRef.current.get(cacheKey);

      if (cached) {
        await typeOut(cached.answer, (text) =>
          setDraft({ id: assistantMessageId, text }),
        );

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: cached.answer, inHistory: !cached.cantAnswer }
              : msg.id === userMessageId
                ? { ...msg, inHistory: !cached.cantAnswer }
                : msg,
          ),
        );
      } else {
        const controller = new AbortController();
        abortRef.current = controller;

        let fullResponse = "";
        const { cantAnswer } = await streamChat({
          message: trimmedInput,
          history,
          signal: controller.signal,
          onDelta: (text) => {
            fullResponse += text;
            setDraft({ id: assistantMessageId, text: fullResponse.trimStart() });
          },
        });

        const answer = fullResponse.trim();
        cacheRef.current.set(cacheKey, { answer, cantAnswer });

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: answer, inHistory: !cantAnswer }
              : msg.id === userMessageId
                ? { ...msg, inHistory: !cantAnswer }
                : msg,
          ),
        );
      }
    } catch (error) {
      // The visitor left the page; there's nothing to show.
      if (abortRef.current?.signal.aborted) return;

      let errorMessage = genericErrorMessage;
      if (
        error instanceof AIProxyError &&
        (error.code === "rate_limited" || error.code === "model_busy")
      ) {
        // Expected under load, so not logged as an error.
        console.warn("AI proxy is rate limiting:", error.message);
        rateLimited = true;
        const wait = clampCooldown(error.retryAfter ?? DEFAULT_COOLDOWN);
        setRetryWait(wait);
        errorMessage = `I'm getting a lot of questions right now. Please try again in ${wait} seconds, or pick a quick question below.`;
      } else {
        console.error("Error generating response:", error);
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: errorMessage }
            : msg,
        ),
      );
    } finally {
      abortRef.current = null;
      setDraft(null);
      setIsLoading(false);
      if (!rateLimited) startCooldown();
    }
  };

  const handlePredefinedQuestion = async (
    questionText: string,
    getAnswerFn: () => string,
  ) => {
    const exchange = createExchange(questionText);
    const assistantMessageId = exchange[1].id;

    setQuestionsOpen(false);
    setMessages((prev) => [...prev, ...exchange]);
    setIsLoading(true);

    try {
      const answer = getAnswerFn();
      await typeOut(answer, (text) =>
        setDraft({ id: assistantMessageId, text }),
      );

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: answer }
            : msg,
        ),
      );
    } catch (error) {
      console.error("Error streaming predefined answer:", error);
    } finally {
      setDraft(null);
      setIsLoading(false);
      startCooldown();
    }
  };

  return (
    <div className="h-[100svh] pt-[122px] flex flex-col bg-background">
      <div className="h-full flex-1 max-w-2xl mx-auto w-full flex flex-col p-4">
        <ScrollArea className="flex-1 mb-4 border rounded-lg p-4 bg-muted/30">
          <div className="space-y-4">
            {messages.map((message) => {
              const text = draft?.id === message.id ? draft.text : message.content;
              return (
                <div
                  key={message.id}
                  className={`flex ${text === "" ? "hidden" : ""} ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground border border-border"
                    }`}
                  >
                    {message.role === "user" ? (
                      <p className="text-sm whitespace-pre-wrap break-words message-content">
                        {text}
                      </p>
                    ) : (
                      <Markdown text={text} className="text-sm message-content" />
                    )}
                    <p
                      className={`text-xs mt-2 ${
                        message.role === "user"
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground"
                      }`}
                    >
                      {mounted ? message.timestamp.toLocaleTimeString() : "\u00a0"}
                    </p>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted text-foreground border border-border px-4 py-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <p className="text-sm">Thinking...</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 mt-4 items-start animate-in fade-in slide-in-from-bottom-2">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-muted-foreground"
                aria-expanded={questionsOpen}
                aria-controls="quick-questions"
                onClick={() => setQuestionsOpen((open) => !open)}
              >
                Or pick a quick question
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    questionsOpen ? "rotate-180" : ""
                  }`}
                />
              </Button>
              <div id="quick-questions" className="flex flex-wrap gap-2">
                {questionsOpen &&
                  quickQuestions.map(({ label, question, getAnswer }) => (
                    <Button
                      key={label}
                      variant="outline"
                      size="sm"
                      disabled={cooldown > 0 || isLoading}
                      onClick={() =>
                        handlePredefinedQuestion(question, getAnswer)
                      }
                    >
                      {label}
                    </Button>
                  ))}
              </div>
            </div>

            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="border rounded-lg p-4 bg-muted/30 space-y-3">
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask me about Ahmed's work, projects, games, books..."
              maxLength={MAX_QUESTION_LENGTH}
              disabled={askingBlocked}
              className="w-0 flex-1 px-3 py-2 bg-background border border-border rounded text-foreground placeholder-muted-foreground disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button
              onClick={handleSendMessage}
              disabled={askingBlocked || !input.trim()}
              className="gap-2 min-w-14 sm:min-w-24"
            >
              {cooldown > 0 || retryWait > 0 ? (
                <span>{Math.max(cooldown, retryWait)}s</span>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span className="sr-only sm:not-sr-only">Send</span>
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MessageCircle className="h-4 w-4" />
            <span>Powered by Groq ({MODEL_LABEL})</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIMode;
