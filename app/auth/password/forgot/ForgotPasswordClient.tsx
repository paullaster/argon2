"use client";

import React, { useState } from "react";
import { Mail } from "lucide-react";
import "@/app/LandingPage.css"
import { codeUnit } from "@/app/lib/api/http";
import { toast } from "react-toastify";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForgotPasswordClient() {
  const [email, setEmail] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsAuthenticating(true);

      const res = await codeUnit("sendResetPasswordOTP", {
        data: {email}
      });

      if (res.error) {
        throw new Error(res.error.message);
      }

      toast.success(res.value);

      router.push('/auth/password/reset');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="card mx-auto p-4 shadow-sm" style={{maxWidth: '450px', borderRadius: '8px'}}>
      <h2 className="text-center mb-4 fw-bold" style={{color: '#2c3e50'}}>Forgot Password</h2>
      <form onSubmit={handleSubmit} className="mb-4">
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

        <div className="d-flex justify-content-end align-items-center mb-3">
          <Link href="/auth/login" className="text-decoration-none" style={{color: '#3498db', fontSize: '0.9rem'}}>Back
            to login</Link>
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
          Send email
        </button>
      </form>
    </div>
  );
}
