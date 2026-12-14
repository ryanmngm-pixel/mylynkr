import { useEffect, useRef, useState } from "react";
import { CircleCheck, Mail, MailOpen, SlidersHorizontal } from "lucide-react";
import Site, { PageHead } from "../components/Site.jsx";
import "./LegalPages.css";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

export default function EmailPreferences() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("email");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const nextStep = useRef(null);
  const StepIcon = step === "email" ? Mail : step === "verify" ? MailOpen : CircleCheck;

  useEffect(() => {
    if (step !== "email") nextStep.current?.focus();
  }, [step]);

  async function callFunction(payload) {
    if (!SUPABASE_URL) {
      throw new Error("Email preferences are not configured.");
    }

    const response = await fetch(
      `${SUPABASE_URL.replace(/\/$/, "")}/functions/v1/email-preferences`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json().catch(() => ({})); // a crashed function may not answer in JSON

    if (!response.ok) {
      throw new Error(data.error || "Request failed.");
    }

    return data;
  }

  async function requestCode(event) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await callFunction({
        action: "request-code",
        email: email.trim().toLowerCase(),
      });

      setMessage(data.message);
      setStep("verify");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updatePreference(subscribed) {
    if (loading) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await callFunction({
        action: "update-preference",
        email: email.trim().toLowerCase(),
        code: code.trim(),
        subscribed,
      });

      setMessage(data.message);
      setStep("complete");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Site>
      <PageHead
        title="Email preferences"
        text="Choose whether to receive product updates and announcements from MyLynkr."
      />

      <div className="preferences wrap" data-tone="light">
        <div className="legal-panel">
          <StepIcon className="preference-icon" aria-hidden="true" strokeWidth={1.75} />
          {step === "email" && (
            <>
              <h2>Verify your email</h2>
              <p>
                We’ll send a six-digit code to the address you used to join
                the waitlist.
              </p>

              <form onSubmit={requestCode} className="legal-form">
                <label htmlFor="preferences-email">
                  Email address
                </label>

                <input
                  id="preferences-email"
                  readOnly={loading}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  maxLength={254}
                />

                <button
                  className="btn btn-ink"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Sending…"
                    : "Send verification code"}
                </button>
              </form>
            </>
          )}

          {step === "verify" && (
            <>
              <h2>Check your inbox</h2>
              <p>
                If your address is eligible, we’ve sent a six-digit code to{" "}
                <strong>{email}</strong>.
              </p>

              <div className="legal-form">
                <label htmlFor="preferences-code">
                  Verification code
                </label>

                <input
                  id="preferences-code"
                  ref={nextStep}
                  readOnly={loading}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) =>
                    setCode(
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                  placeholder="000000"
                  className="legal-code"
                />

                <button
                  type="button"
                  className="btn btn-ink"
                  disabled={loading || code.length !== 6}
                  onClick={() => updatePreference(false)}
                >
                  Unsubscribe from updates
                </button>

                <button
                  type="button"
                  disabled={loading || code.length !== 6}
                  onClick={() => updatePreference(true)}
                  className="btn legal-button-quiet"
                >
                  Subscribe to updates
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setCode("");
                    setStep("email");
                    setMessage("");
                    setError("");
                  }}
                  className="text-link legal-button-text"
                >
                  Use a different email
                </button>
              </div>
            </>
          )}

          {step === "complete" && (
            <>
              <h2 tabIndex={-1} ref={nextStep}>Preferences updated</h2>
              <p>{message}</p>

              <a href="/" className="text-link legal-return">
                Return to MyLynkr
              </a>
            </>
          )}

          {error && (
            <p role="alert" className="legal-error">
              {error}
            </p>
          )}

          {message && step === "verify" && (
            <p role="status" className="legal-status">
              {message}
            </p>
          )}
        </div>

        <aside className="preferences-note">
          <SlidersHorizontal className="preference-icon" aria-hidden="true" strokeWidth={1.75} />
          <h2>About your preferences</h2>
          <p>
            Unsubscribing stops future promotional
            and product-update emails that honor your
            subscription preferences.
          </p>
          <p>
            Subscription preferences are separate
            from requests to delete your personal data.
            Essential administrative messages may
            still be sent when legally permitted.
          </p>
        </aside>
      </div>
    </Site>
  );
}
