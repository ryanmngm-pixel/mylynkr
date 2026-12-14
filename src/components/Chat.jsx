import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, MessageCircleMore, X } from "lucide-react";
import Mark from "./Mark.jsx";
import "./Chat.css";

const LIMIT = 1000;

const STARTERS = [
  "What is MyLynkr?",
  "How would my garage open?",
  "When will it be available?",
  "How do I get early access?",
];

export default function Chat() {
  const dialog = useRef(null);
  const input = useRef(null);
  const log = useRef(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, error]);

  // Leave the keyboard tucked away on touch devices until someone taps the field.
  function focusInput() {
    if (window.matchMedia("(pointer: fine)").matches) input.current.focus();
  }

  function show() {
    dialog.current.showModal();
    focusInput();
  }

  async function ask(text) {
    const question = text.trim();
    if (!question || busy) return;

    const history = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setError("");
    setBusy(true);

    let answer = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history
            .slice(-11)
            .map((m) => ({ ...m, content: m.content.slice(0, 4000) })),
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(
          body.error ||
            (response.status === 429
              ? "You've reached the question limit for now. Try again later, or email hello@mylynkr.com."
              : "")
        );
      }

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += value;
        setMessages([...history, { role: "assistant", content: answer }]);
      }
      if (!answer.trim()) throw new Error();
    } catch (err) {
      const known = !(err instanceof TypeError) && err.message;
      setMessages(messages);
      setDraft(question);
      setError(
        known || "The answer didn't come through. Check your connection and send it again."
      );
    } finally {
      setBusy(false);
      if (dialog.current?.open && !dialog.current.contains(document.activeElement)) {
        focusInput();
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className="chat-bubble"
        aria-label="Ask MyLynkr a question"
        aria-haspopup="dialog"
        onClick={show}
      >
        <MessageCircleMore size={23} strokeWidth={2} aria-hidden="true" />
        <span aria-hidden="true">Ask MyLynkr</span>
      </button>

      <dialog
        ref={dialog}
        className="chat"
        aria-labelledby="chat-title"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="chat-panel">
          <header className="chat-header">
            <Mark />
            <h2 id="chat-title">Ask MyLynkr</h2>
            <button type="button" aria-label="Close chat" onClick={() => dialog.current.close()}>
              <X size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <div className="chat-log" ref={log}>
            {messages.length === 0 && (
              <div className="chat-empty">
                <h3>What would you like to know?</h3>
                <p>Answers are based on the information on this site.</p>
                <div className="chat-starters">
                  {STARTERS.map((question) => (
                    <button
                      type="button"
                      key={question}
                      disabled={busy}
                      onClick={() => ask(question)}
                    >
                      {question}
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="chat-thread" role="log" aria-label="Conversation" aria-live="polite" aria-busy={busy}>
              {messages.map(({ role, content }, i) => (
                <div className={`chat-message chat-${role}`} key={i}>
                  {role === "assistant" && <Mark />}
                  <p>
                    <span className="sr-only">
                      {role === "user" ? "You: " : "MyLynkr: "}
                    </span>
                    {content || (
                      <span className="chat-waiting" role="status" aria-label="Writing an answer">
                        <i /><i /><i />
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
            {error && <p className="chat-error" role="alert">{error}</p>}
          </div>

          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
          >
            <div className="chat-field">
              <textarea
                ref={input}
                rows={1}
                value={draft}
                maxLength={LIMIT}
                placeholder="Ask about MyLynkr"
                aria-label="Your question"
                aria-describedby="chat-notice"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    ask(draft);
                  }
                }}
              />
              <button type="submit" aria-label="Send question" disabled={busy || !draft.trim()}>
                <ArrowUp size={21} aria-hidden="true" />
              </button>
            </div>
            <small id="chat-notice">
              AI can make mistakes. Our AI provider processes your
              questions, so leave out personal details.
            </small>
          </form>
        </div>
      </dialog>
    </>
  );
}
