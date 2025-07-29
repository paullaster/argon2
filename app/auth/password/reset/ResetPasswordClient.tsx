"use client";

import React, { useState } from "react";
import { Key, Lock } from "lucide-react";
import "@/app/LandingPage.css"
import { codeUnit } from "@/app/lib/api/http";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function ResetPasswordClient() {
  const router = useRouter();
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);

      const res = await codeUnit("resetPassword", {
        data: {otpCode, newPassword}
      });

      if (res.error) {
        throw new Error(res.error.message);
      }

      toast.success(res.value);

      router.push('/auth/login');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card mx-auto p-4 shadow-sm" style={{maxWidth: '450px', borderRadius: '8px'}}>
      <h2 className="text-center mb-4 fw-bold" style={{color: '#2c3e50'}}>Set Password</h2>
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="mb-3">
          <label htmlFor="otpCode" className="form-label fw-medium" style={{color: '#2c3e50'}}>OTP Code</label>
          <div className="input-group">
                    <span className="input-group-text">
                      <Key size={18}/>
                    </span>
            <input
              id="otpCode"
              type="text"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="form-control"
              placeholder="Enter OTP Code"
            />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label fw-medium" style={{color: '#2c3e50'}}>New Password</label>
          <div className="input-group">
                    <span className="input-group-text">
                      <Lock size={18}/>
                    </span>
            <input
              id="password"
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter your new password"
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-100 py-2 fw-medium">
          {isSubmitting && (
            <div
              className="spinner-border spinner-border-sm me-2"
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>
          )}
          Submit
        </button>
      </form>
    </div>
  );
}
