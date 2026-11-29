
import { useState } from "react";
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

    const data = await response.json();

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
        title="Your inbox. Your choice."
        text="Manage the updates you receive from MyLynkr. You're always in control."
        image="/media/inside.avif"
      />

      <div className="legal-paper legal-single" data-tone="light">
        <div className="legal-panel">
          {step === "email" && (
            <>
              <h2>Let's find your subscription.</h2>
              <p>
                Enter the email address you used to join
                the MyLynkr waitlist.
              </p>

              <form
                onSubmit={requestCode} className="legal-form">
                <label htmlFor="preferences-email">
                  Email address
                </label>

                <input
                  id="preferences-email"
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
                    ? "Sending..."
                    : "Send verification code"}
                </button>
              </form>
            </>
          )}

          {step === "verify" && (
            <>
              <h2>Check your inbox.</h2>
              <p>
                If your address is eligible, we've sent
                a six-digit code to {email}.
              </p>

              <div className="legal-form">
                <label htmlFor="preferences-code">
                  Verification code
                </label>

                <input
                  id="preferences-code"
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
                  disabled={loading || code.length !== 6}
                  onClick={() => updatePreference(false)}
                >
                  Unsubscribe from updates
                </button>

                <button
                  type="button"
                  disabled={loading || code.length !== 6}
                  onClick={() => updatePreference(true)}
                  className="legal-button-quiet"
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
                  className="legal-button-text"
                >
                  Use a different email
                </button>
              </div>
            </>
          )}

          {step === "complete" && (
            <>
              <h2>All set.</h2>
              <p>{message}</p>

              <a href="/" className="legal-return">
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

        <article className="legal-content">
          <section>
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
          </section>
        </article>
      </div>
    </Site>
  );
}
