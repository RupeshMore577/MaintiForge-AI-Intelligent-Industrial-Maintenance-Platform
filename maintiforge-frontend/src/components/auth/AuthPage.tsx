
import { useState, type FormEvent } from "react";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { authApi, type AuthUser } from "../../services/api";

interface AuthPageProps {
  onAuthenticated: (user: AuthUser) => void;
}

function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isRegister) {
        await authApi.register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        });

        setSuccess("Account created successfully. Please log in.");
        setIsRegister(false);
        setPassword("");
        setFullName("");
      } else {
        const result = await authApi.login(email.trim(), password);
        onAuthenticated(result.user);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <ShieldCheck size={27} strokeWidth={2} />
        </div>

        <h1 className="auth-heading">MaintiForge-AI</h1>

        <p className="auth-subtitle">
          {isRegister
            ? "Create your account to access the industrial maintenance platform."
            : "Sign in to your industrial maintenance workspace."}
        </p>

        {error && (
          <div className="auth-message auth-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-message auth-success" role="status">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-field">
              <label htmlFor="auth-fullname">Full name</label>
              <input
                id="auth-fullname"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                minLength={2}
                maxLength={100}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account? "
            : "Don't have an account? "}

          <button
            type="button"
            className="auth-switch-button"
            onClick={() => {
              setIsRegister((previous) => !previous);
              setError("");
              setSuccess("");
              setPassword("");
              setShowPassword(false);
            }}
          >
            {isRegister ? "Sign in" : "Register"}
          </button>
        </div>
      </section>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: var(--bg-primary);
          color: var(--text-primary);
          font-family: var(--font-main);
          transition: background 250ms ease, color 250ms ease;
        }

        .auth-card {
          width: 100%;
          max-width: 480px;
          padding: 42px;
          border-radius: var(--radius-lg);
          background: var(--surface);
          box-shadow: var(--shadow-raised);
        }

        .auth-logo {
          width: 54px;
          height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 26px;
          border-radius: 16px;
          background: var(--accent);
          color: white;
          box-shadow: var(--shadow-raised);
        }

        .auth-heading {
          margin: 0 0 10px;
          color: var(--text-primary);
          font-size: 29px;
          font-weight: 400;
          letter-spacing: 0.2px;
        }

        .auth-subtitle {
          margin: 0 0 30px;
          color: var(--text-secondary);
          font-size: 13px;
          line-height: 1.8;
        }

        .auth-field {
          margin-bottom: 21px;
        }

        .auth-field label {
          display: block;
          margin-bottom: 9px;
          color: var(--text-primary);
          font-size: 12px;
        }

        .auth-field input {
          width: 100%;
          height: 51px;
          box-sizing: border-box;
          padding: 0 15px;
          border: 1px solid transparent;
          border-radius: var(--radius-sm);
          outline: none;
          background: var(--surface);
          box-shadow: var(--shadow-inset);
          color: var(--text-primary);
          font-family: var(--font-main);
          font-size: 13px;
          transition: box-shadow 180ms ease, border-color 180ms ease;
        }

        .auth-field input::placeholder {
          color: var(--text-muted);
          opacity: 1;
        }

        .auth-field input:focus {
          border-color: var(--accent);
          box-shadow: var(--shadow-inset), 0 0 0 2px var(--accent-soft);
        }

        .auth-password-wrapper {
          position: relative;
        }

        .auth-password-wrapper input {
          padding-right: 48px;
        }

        .auth-password-toggle {
          position: absolute;
          top: 50%;
          right: 13px;
          transform: translateY(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
        }

        .auth-password-toggle:hover {
          color: var(--accent);
        }

        .auth-submit-button {
          width: 100%;
          min-height: 51px;
          margin-top: 5px;
          border: 0;
          border-radius: var(--radius-sm);
          background: var(--accent);
          box-shadow: var(--shadow-raised);
          color: white;
          font-family: var(--font-main);
          font-size: 14px;
          cursor: pointer;
          transition: transform 180ms ease, box-shadow 180ms ease;
        }

        .auth-submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          filter: brightness(1.06);
        }

        .auth-submit-button:active:not(:disabled) {
          transform: translateY(0);
          box-shadow: var(--shadow-inset);
        }

        .auth-submit-button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .auth-message {
          margin-bottom: 19px;
          padding: 12px 14px;
          border-radius: var(--radius-sm);
          box-shadow: var(--shadow-inset);
          font-size: 12px;
          line-height: 1.6;
        }

        .auth-error {
          color: #dc626b;
        }

        .auth-success {
          color: #26976b;
        }

        .auth-switch {
          margin-top: 26px;
          text-align: center;
          color: var(--text-secondary);
          font-size: 12px;
        }

        .auth-switch-button {
          padding: 4px;
          border: 0;
          background: transparent;
          color: var(--accent);
          font-family: var(--font-main);
          font-size: 12px;
          cursor: pointer;
        }

        .auth-switch-button:hover {
          text-decoration: underline;
        }

        @media (max-width: 480px) {
          .auth-page {
            padding: 16px;
          }

          .auth-card {
            padding: 28px 23px;
          }

          .auth-heading {
            font-size: 25px;
          }
        }
      `}</style>
    </main>
  );
}

export default AuthPage;
