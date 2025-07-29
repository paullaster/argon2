"use client";

import React, { useState } from "react";
import { Globe, Lock, Mail } from "lucide-react";
import "@/app/LandingPage.css"
import { toast } from "react-toastify";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginClient() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSSORedirecting, setIsSSORedirecting] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  const handleSSORedirect = async () => {
    sessionStorage.setItem("loginAttempt", "true");
    try {
      setIsSSORedirecting(true);
      await signIn("azure-ad", {
        callbackUrl: "/auth/callback",
      });
    } catch (error: any) {
      console.error(error);
    } finally {
      setIsSSORedirecting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsAuthenticating(true);
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/auth/callback",
      });

      if (res && res.error) {
        throw new Error('Email or password is incorrect');
      }

      router.push(res.url);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="card mx-auto p-4 shadow-sm" style={{maxWidth: '450px', borderRadius: '8px'}}>
      <h2 className="text-center mb-4 fw-bold" style={{color: '#2c3e50'}}>Login to your account</h2>
      <form onSubmit={handleLogin} className="mb-4">
        <div className="mb-3">
          <label htmlFor="email" className="form-label fw-medium" style={{color: '#2c3e50'}}>Email
            address</label>
          <div className="input-group">
                    <span className="input-group-text">
                      <Mail size={18}/>
                    </span>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
              placeholder="Enter your email"
            />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label fw-medium" style={{color: '#2c3e50'}}>Password</label>
          <div className="input-group">
                    <span className="input-group-text">
                      <Lock size={18}/>
                    </span>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>
        </div>

        <div className="d-flex justify-content-end align-items-center mb-3">
          <Link href="/auth/password/forgot" className="text-decoration-none" style={{color: '#3498db', fontSize: '0.9rem'}}>
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn btn-primary w-100 py-2 fw-medium">
          {isAuthenticating && (
            <div
              className="spinner-border spinner-border-sm me-2"
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>
          )}
          Login with email
        </button>
      </form>

      <div className="text-center">
        <div className="position-relative mb-4">
          <hr/>
          <span className="position-absolute top-50 start-50 translate-middle bg-white px-2"
                style={{color: '#7f8c8d'}}>
              OR
            </span>
        </div>

        <div className="d-grid gap-2">
          <button
            className="btn btn-outline-primary d-flex align-items-center justify-content-center gap-2 py-2"
            onClick={handleSSORedirect}
            disabled={isSSORedirecting}
          >
            {isSSORedirecting ? (
              <div
                className="spinner-border spinner-border-sm me-2"
                role="status"
              >
                <span className="visually-hidden">Loading...</span>
              </div>
            ) : (
              <Globe size={18}/>
            )}
            Sign in with microsoft
          </button>
        </div>
      </div>
    </div>
  );
}
