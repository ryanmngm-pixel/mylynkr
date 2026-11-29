import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { signup } from "../content.js";

function SubscriptionSuccess({ onReset }) {
  return (
    <div className="joined" role="status" aria-live="polite">
      <div className="joined-visual">
        <div className="joined-orbit joined-orbit-one" />
        <div className="joined-orbit joined-orbit-two" />

        <span className="joined-spark joined-spark-1" />
        <span className="joined-spark joined-spark-2" />
        <span className="joined-spark joined-spark-3" />
        <span className="joined-spark joined-spark-4" />
        <span className="joined-spark joined-spark-5" />
        <span className="joined-spark joined-spark-6" />

        <div className="joined-icon">
          <svg
            className="joined-check"
            viewBox="0 0 64 64"
            aria-hidden="true"
          >
            <path d="M16 33 L27 44 L49 20" />
          </svg>
        </div>
      </div>

      <div className="joined-copy">
        <h3>You're connected.</h3>

        <p>
          You're part of the journey now.
          We'll keep you updated as MyLynkr takes shape.
        </p>
      </div>

      <button
        className="joined-again"
        type="button"
        onClick={onReset}
      >
        Subscribe another email <ArrowRight size={15} />
      </button>
    </div>
  );
}

export default function EarlyAccess() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (status === "submitting") return;

    if (website) {
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setStatus("error");
      setMessage("Registration is temporarily unavailable.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/rest/v1/waitlist`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "return=minimal",
          },
          body: JSON.stringify({ email: normalizedEmail }),
        }
      );

      if (response.status === 409) {
        setStatus("existing");
        setMessage(
          "This email may already be subscribed. Manage your subscription through Email Preferences."
        );
        return;
      }

      if (!response.ok) {
        throw new Error(`Signup failed: ${response.status}`);
      }

      setStatus("success");
      setMessage("");
      setEmail("");
    } catch (error) {
      console.error("Waitlist submission error:", error);
      setStatus("error");
      setMessage("We couldn't submit your email. Please try again.");
    }
  }

  function resetForm() {
    setEmail("");
    setWebsite("");
    setStatus("idle");
    setMessage("");
  }

  return (
    <section id="early-access" className="signup" data-tone="dark">
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet="/media/sunrise-tall.avif" />
        <img
          className="signup-view"
          src="/media/sunrise.avif"
          alt="The house at first light, lamps on inside"
          loading="lazy"
        />
      </picture>
      <div className="signup-shade" aria-hidden="true" />

      <div className="signup-copy">
        {status === "success" ? (
          <SubscriptionSuccess onReset={resetForm} />
        ) : (
          <>
            <h2>
              {signup.title.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h2>
            <p className="lead">{signup.text}</p>

            {status === "existing" ? (
              <div className="signup-known" role="status">
                <CheckCircle2 size={28} />
                <p>{message}</p>

                <a href="/email-preferences">
                  Manage email preferences
                </a>

                <button type="button" onClick={resetForm}>
                  Use another email
                </button>
              </div>
            ) : (
              <form
                className="signup-form"
                onSubmit={handleSubmit}
              >
                <label className="sr-only" htmlFor="at-email">
                  Email address
                </label>

                <input
                  id="at-email"
                  type="email"
                  name="email"
                  placeholder="Your email address"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={status === "submitting"}
                />

                <input
                  type="text"
                  name="website"
                  className="signup-trap"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />

                <button
                  className="btn btn-light"
                  type="submit"
                  disabled={status === "submitting"}
                >
                  {status === "submitting"
                    ? "Joining..."
                    : "Join the journey"}
                </button>
              </form>
            )}

            {status === "error" && (
              <p className="signup-error" role="alert">
                {message}
              </p>
            )}

            <p className="signup-terms">
              By joining, you agree to receive MyLynkr
              development and launch updates.{" "}
              <a href="/privacy">Privacy Policy</a>
              {" · "}
              <a href="/terms">Terms of Use</a>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
