import { useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import Mark from "./Mark.jsx";
import "./Chat.css";

const LIMIT = 1000;

const STARTERS = [
  "What is MyLynkr?",
  "What are you building for the garage?",
  "When can I get it?",
  "How do I get early access?",
];

export default function Chat() {
  const dialog = useRef(null);
  const input = useRef(null);
  const log = useRef(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, error]);

  function show() {
    dialog.current.showModal();
    setOpen(true);
    input.current.focus();
  }

  function hide() {
    setOpen(false);
    dialog.current.close();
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
      input.current?.focus();
    }
  }

  const starters = (
    <div className="chat-starters">
      {STARTERS.map((question) => (
        <button
          type="button"
          key={question}
          disabled={busy}
          onClick={() => ask(question)}
        >
          {question}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <button
        type="button"
        className={`chat-bubble ${open ? "chat-bubble-hidden" : ""}`}
        aria-label="Ask MyLynkr a question"
        aria-haspopup="dialog"
        onClick={show}
      >
        <Mark />
        <span aria-hidden="true">Ask MyLynkr</span>
      </button>

      <dialog
        ref={dialog}
        className="chat"
        aria-label="Ask MyLynkr"
        onClose={() => setOpen(false)}
        onClick={(event) => event.target === dialog.current && hide()}
      >
        <div className="chat-panel">
          <aside className="chat-side">
            <div>
              <h2>Ask MyLynkr</h2>
              <p>Answers come from what's published on this site.</p>
            </div>
            {starters}
          </aside>

          <div className="chat-main">
            <header className="chat-header">
              <Mark />
              <strong>Ask MyLynkr</strong>
              <button type="button" aria-label="Close chat" onClick={hide}>
                <X size={22} strokeWidth={1.75} />
              </button>
            </header>

            <div className="chat-log" ref={log} role="log" aria-live="polite" aria-busy={busy}>
              <div className="chat-thread">
                {messages.length === 0 && (
                  <div className="chat-empty">
                    <h3>What would you like to know?</h3>
                    {starters}
                  </div>
                )}

                {messages.map(({ role, content }, i) => (
                  <div className={`chat-message chat-${role}`} key={i}>
                    {role === "assistant" && <Mark />}
                    <p>
                      <span className="chat-sr-only">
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

                {error && (
                  <p className="chat-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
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
                  <ArrowUp size={21} />
                </button>
              </div>
              <small>
                AI answers can be wrong. Questions are processed by our AI
                provider, so leave out personal details.
              </small>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}
