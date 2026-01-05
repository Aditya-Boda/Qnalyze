import React, { useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const emailRef = useRef();
    const passwordRef = useRef();
    const { login, signup } = useAuth();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            setError("");
            setLoading(true);
            if (isLogin) {
                await login(emailRef.current.value, passwordRef.current.value);
            } else {
                await signup(emailRef.current.value, passwordRef.current.value);
            }
            navigate("/");
        } catch (err) {
            console.error(err);
            setError("AUTHENTICATION FAILED: INVALID CREDENTIALS");
        }
        setLoading(false);
    }

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            background: 'radial-gradient(circle at center, #0F1721 0%, #05080A 100%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Grid Overlay */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
                opacity: 0.1,
                pointerEvents: 'none'
            }}></div>

            <div className="card-panel" style={{
                width: '100%',
                maxWidth: '420px',
                padding: '3rem',
                border: '1px solid var(--border)',
                boxShadow: '0 0 40px rgba(0, 0, 0, 0.5)',
                zIndex: 10
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div className="logo-icon" style={{ margin: '0 auto 1rem', width: '48px', height: '48px' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                    </div>
                    <h2 style={{ fontSize: '1.2rem', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Q-DETECT AUTH</h2>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>SECURE TERMINAL ACCESS // V.1.0.4</p>
                </div>

                {error && <div style={{
                    background: 'rgba(255, 61, 113, 0.1)',
                    border: '1px solid var(--danger)',
                    color: 'var(--danger)',
                    padding: '0.75rem',
                    borderRadius: '4px',
                    marginBottom: '1.5rem',
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)'
                }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="form-group">
                        <label className="form-label">OPERATOR IDENTIFIER (EMAIL)</label>
                        <input
                            type="email"
                            ref={emailRef}
                            required
                            className="form-control"
                            placeholder="OPERATOR@SYSTEM.LOCAL"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">SECURITY PASSCODE</label>
                        <input
                            type="password"
                            ref={passwordRef}
                            required
                            className="form-control"
                            placeholder="••••••••"
                        />
                    </div>
                    <button disabled={loading} className="btn-primary" type="submit" style={{ width: '100%', height: '50px', justifyContent: 'center' }}>
                        {loading ? "AUTHENTICATING..." : (isLogin ? "INITIALIZE ACCESS" : "CREATE IDENTIFIER")}
                    </button>
                </form>

                <div style={{ textAlign: "center", marginTop: "2rem" }}>
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        style={{
                            background: "none",
                            border: "none",
                            color: "var(--text-muted)",
                            cursor: "pointer",
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            fontFamily: 'var(--font-mono)'
                        }}
                    >
                        {isLogin ? "Request New Access Identifier" : "Return to Secure Login"}
                    </button>
                </div>
            </div>

            {/* Scanning Line Animation */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: '2px',
                background: 'var(--primary)',
                opacity: 0.1,
                boxShadow: '0 0 20px var(--primary)',
                animation: 'scan 4s linear infinite'
            }}></div>

            <style>{`
                @keyframes scan {
                    from { top: -10%; }
                    to { top: 110%; }
                }
            `}`</style>
        </div>
    );
}
