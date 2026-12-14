import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { signup } from "../content.js";
import { logoImage } from "../components/logo.js";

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
          "This email may already be on the list."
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
    <section id="early-access" className="signup" aria-labelledby="signup-title">
      <div className="signup-grid wrap">
        <div className="signup-head">
          <img className="signup-logo" src={logoImage({ width: 300, aspect: 1.45, span: 4.2 })} alt="" draggable="false" />
          <h2 id="signup-title" className="display">{signup.title[0]}</h2>
          <p className="lead">{signup.text}</p>
        </div>
        {status === "success" || status === "existing" ? (
          <div className="signup-response" role="status">
            <p>
              <CheckCircle2 size={21} aria-hidden="true" />
              {status === "success" ? "You’re on the list. Thanks for joining." : message}
            </p>
            {status === "existing" && (
              <a className="text-link" href="/email-preferences">Manage email preferences</a>
            )}
            <button className="text-link" type="button" onClick={resetForm}>
              Use another email
            </button>
          </div>
        ) : (
          <div>
            <form className="signup-form" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="at-email">
                Email address
              </label>

              <input
                id="at-email"
                type="email"
                name="email"
                placeholder="Email address"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                readOnly={status === "submitting"}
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
                className="btn btn-ink"
                type="submit"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? "Joining…" : "Join waitlist"}
              </button>
            </form>
            {status === "error" && <p className="signup-error" role="alert">{message}</p>}
            <p className="signup-terms">
              By joining, you agree to receive development and launch updates from MyLynkr.{" "}
              <a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Use</a>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
