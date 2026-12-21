
import { useState, type FormEvent, type CSSProperties } from "react";
import { authApi, type AuthUser } from "../../services/api";

interface AuthPageProps {
  onAuthenticated: (user: AuthUser) => void;
}

function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const styles: Record<string, CSSProperties> = {
    page: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background: "var(--app-bg, #f4f6fa)",
      fontFamily: "inherit",
    },
    card: {
      width: "100%",
      maxWidth: "430px",
      padding: "38px",
      borderRadius: "18px",
      background: "var(--card-bg, #ffffff)",
      border: "1px solid var(--border-color, #e5e7eb)",
      boxShadow: "0 15px 45px rgba(0,0,0,0.07)",
    },
    logo: {
      width: "48px",
      height: "48px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "12px",
      background: "#2563eb",
      color: "#ffffff",
      fontSize: "23px",
      fontWeight: 800,
      marginBottom: "22px",
    },
    heading: {
      fontSize: "25px",
      fontWeight: 750,
      margin: "0 0 8px",
      color: "var(--text-primary, #172033)",
    },
    subtitle: {
      fontSize: "14px",
      color: "var(--text-secondary, #64748b)",
      margin: "0 0 28px",
      lineHeight: 1.6,
    },
    label: {
      display: "block",
      fontSize: "13px",
      fontWeight: 650,
      marginBottom: "8px",
      color: "var(--text-primary, #172033)",
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "12px 14px",
      borderRadius: "9px",
      border: "1px solid var(--border-color, #dce1e8)",
      background: "var(--input-bg, #ffffff)",
      color: "var(--text-primary, #172033)",
      fontSize: "14px",
      outline: "none",
      marginBottom: "19px",
    },
    button: {
      width: "100%",
      padding: "13px",
      border: "none",
      borderRadius: "9px",
      background: "#2563eb",
      color: "#ffffff",
      fontSize: "14px",
      fontWeight: 700,
      cursor: "pointer",
      marginTop: "5px",
    },
    switch: {
      textAlign: "center",
      fontSize: "13px",
      marginTop: "24px",
      color: "var(--text-secondary, #64748b)",
    },
    link: {
      border: "none",
      background: "transparent",
      color: "#2563eb",
      fontWeight: 700,
      cursor: "pointer",
      fontSize: "13px",
    },
    message: {
      padding: "11px",
      borderRadius: "8px",
      fontSize: "13px",
      marginBottom: "17px",
    },
  };

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <div style={styles.logo}>M</div>

        <h1 style={styles.heading}>MaintiForge-AI</h1>

        <p style={styles.subtitle}>
          {isRegister
            ? "Create your account to access the industrial maintenance platform."
            : "Sign in to your industrial maintenance workspace."}
        </p>

        {error && (
          <div
            style={{
              ...styles.message,
              background: "#fee2e2",
              color: "#991b1b",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              ...styles.message,
              background: "#dcfce7",
              color: "#166534",
            }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label style={styles.label}>Full name</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                minLength={2}
                maxLength={100}
                required
                autoComplete="name"
              />
            </>
          )}

          <label style={styles.label}>Email address</label>
          <input
            style={styles.input}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            autoComplete={isRegister ? "new-password" : "current-password"}
          />

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <div style={styles.switch}>
          {isRegister
            ? "Already have an account? "
            : "Don't have an account? "}

          <button
            type="button"
            style={styles.link}
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setSuccess("");
              setPassword("");
            }}
          >
            {isRegister ? "Sign in" : "Register"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
