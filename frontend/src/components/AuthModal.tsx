import { FormEvent, useState } from "react";
import { loginUser, registerUser } from "../api/client";

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  role: "traveler" | "admin";
};

export function AuthModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result =
        mode === "login"
          ? await loginUser(email, password)
          : await registerUser(fullName, email, password);

      onSuccess(result.user);
      setFullName("");
      setEmail("");
      setPassword("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        backgroundColor: "rgba(10, 25, 20, 0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "20px",
          maxWidth: "420px",
          width: "100%",
          padding: "2rem",
          boxShadow: "0 24px 48px rgba(0,0,0,0.22)",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            background: "transparent",
            border: "none",
            fontSize: "1.35rem",
            cursor: "pointer",
            color: "#4a5d54",
          }}
        >
          ×
        </button>

        <p className="eyebrow" style={{ marginBottom: "0.35rem" }}>
          {mode === "login" ? "Welcome back" : "Join Caraga Explore"}
        </p>
        <h2 style={{ marginBottom: "0.5rem", fontSize: "1.6rem" }}>
          {mode === "login" ? "Sign in to sync favorites" : "Create your account"}
        </h2>
        <p style={{ color: "#556860", fontSize: "0.92rem", marginBottom: "1.25rem" }}>
          {mode === "login"
            ? "Save destinations to your PostgreSQL account and access them anywhere."
            : "Save your favorite Caraga spots and build your itinerary."}
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.9rem" }}>
          {mode === "register" && (
            <div>
              <label htmlFor="auth-name" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Juan Dela Cruz"
                style={{ width: "100%", padding: "0.7rem 0.9rem", borderRadius: "10px", border: "1px solid #cbd5d0" }}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="traveler@caragaexplorer.ph"
              style={{ width: "100%", padding: "0.7rem 0.9rem", borderRadius: "10px", border: "1px solid #cbd5d0" }}
            />
          </div>

          <div>
            <label htmlFor="auth-password" style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{ width: "100%", padding: "0.7rem 0.9rem", borderRadius: "10px", border: "1px solid #cbd5d0" }}
            />
          </div>

          {error && (
            <p role="alert" style={{ color: "#b91c1c", fontSize: "0.88rem", margin: 0 }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="button button--primary"
            style={{ width: "100%", justifyContent: "center", marginTop: "0.25rem" }}
          >
            {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div style={{ marginTop: "1.15rem", textAlign: "center", fontSize: "0.88rem", color: "#556860" }}>
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => { setMode("register"); setError(""); }}
                style={{ background: "none", border: "none", color: "#0f5c43", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
              >
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => { setMode("login"); setError(""); }}
                style={{ background: "none", border: "none", color: "#0f5c43", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}
              >
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}