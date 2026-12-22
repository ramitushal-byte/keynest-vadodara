import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";

export default function AuthModal({ onClose, onSuccess }) {
  const [mode, setMode] = useState("login");
  const [userType, setUserType] = useState("owner");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!supabase) {
      setMessage("Authentication is not configured yet. Please try again later.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim(), account_type: userType } }
        });
        if (error) throw error;
        if (data.session) {
          onSuccess(data.session.user);
          onClose();
        } else {
          setMessage("Account created. Check your email to confirm your account, then log in.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(), password
        });
        if (error) throw error;
        onSuccess(data.user);
        onClose();
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="auth-close" onClick={onClose} aria-label="Close">×</button>
        <div className="eyebrow"><span /> KEYNEST ACCOUNT</div>
        <h2 id="auth-title">{mode === "signup" ? "Create your account" : "Welcome back."}</h2>
        <p className="auth-intro">Use your email and password. No SMS OTP required.</p>
        <div className="auth-switch">
          <button className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setMessage(""); }}>Log in</button>
          <button className={mode === "signup" ? "selected" : ""} onClick={() => { setMode("signup"); setMessage(""); }}>Create account</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          {mode === "signup" && <>
            <label>Full name<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></label>
            <label>Account type<select value={userType} onChange={(e) => setUserType(e.target.value)}><option value="owner">Property owner</option><option value="broker">Broker</option></select></label>
          </>}
          <label>Email address<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input required type="password" minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>
          <button className="auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}</button>
        </form>
        {message && <p className="auth-message" role="status">{message}</p>}
        <p className="auth-footnote">Admin access is managed separately and cannot be created from public sign-up.</p>
      </section>
    </div>
  );
}
