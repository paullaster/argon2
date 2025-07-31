"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Home, Info, Grid3X3, Globe, LayoutDashboard } from "lucide-react";
import "@/app/LandingPage.css"
import { ToastContainer } from "react-toastify";
import { signIn } from "next-auth/react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function GuestLayout({ children }: AuthLayoutProps) {
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const navLinks = [
    {icon: <Home size={16}/>, label: "Home", href: "/"},
    {icon: <Info size={16}/>, label: "About", href: "#"},
    {icon: <Grid3X3 size={16}/>, label: "Apps", href: "#"},
  ];

  const handleSSORedirect = async () => {
    sessionStorage.setItem("loginAttempt", "true");
    setIsLoggingIn(true);
    await signIn(undefined, {
      callbackUrl: "/auth/callback",
    });
  };

  return (
    <>
      <div className="landing-container">
        <ToastContainer/>
        <header className="header">
          <div className="container">
            <div className="d-flex justify-content-between align-items-center px-3">
              <div className="d-flex align-items-center">
                <div className="logo-section">
                  <Image
                    src="/assets/images/logo-light.svg"
                    alt="MSF-EA Logo"
                    width={140}
                    height={35}
                    className="d-none d-sm-block"
                  />
                  <Image
                    src="/assets/images/logo-light.svg"
                    alt="MSF-EA Logo"
                    width={120}
                    height={30}
                    className="d-block d-sm-none"
                  />
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <nav className="nav-links">
                  {navLinks.map((link, index) => (
                    <a key={index} href={link.href} className="nav-link">
                      {link.icon}
                      {link.label}
                    </a>
                  ))}
                </nav>

                <button
                  className="btn btn-outline-custom"
                  onClick={handleSSORedirect}
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? (
                    <>
                      <div
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <span className="d-none d-sm-inline">Redirecting...</span>
                      <span className="d-inline d-sm-none">...</span>
                    </>
                  ) : (
                    <>
                      <LayoutDashboard size={16} />
                      <span className="d-none d-sm-inline">Staff Login</span>
                      <span className="d-inline d-sm-none">Login</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content">
          <div className="container">
            {children}
          </div>
        </main>

        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <div className="footer-left">
                <Globe size={16} className="text-danger"/>
                <span>
                  &copy; {new Date().getFullYear()} MSF-EA · ERP Portal
                </span>
              </div>
              <div>Powered by Kinetics Technologies</div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
