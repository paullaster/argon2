"use client";

import { useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import {
  ShieldCheck,
  BadgeCheck,
  Users,
  LayoutDashboard,
  Home,
  Info,
  Grid3X3,
  Globe,
} from "lucide-react";
import PageLoader from "./components/loaders/PageLoader";
import "./LandingPage.css";

export default function LandingPage() {
  const { status } = useSession();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <ShieldCheck size={24} className="text-white" />,
      title: "Leave Management",
      description:
        "Apply for leave, check balances, and get approvals in real-time with our streamlined workflow system.",
      color: "from-emerald-500 to-emerald-600",
    },
    {
      icon: <BadgeCheck size={24} className="text-white" />,
      title: "Advances & Claims",
      description:
        "Submit and track salary advances, travel reimbursements, and expense claims efficiently.",
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: <Users size={24} className="text-white" />,
      title: "Workflow Approvals",
      description:
        "Managers can review and approve requests from anywhere with instant notifications.",
      color: "from-purple-500 to-purple-600",
    },
  ];

  const navLinks = [
    { icon: <Home size={16} />, label: "Home", href: "#" },
    { icon: <Info size={16} />, label: "About", href: "#" },
    { icon: <Grid3X3 size={16} />, label: "Apps", href: "#" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [features.length]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleSSORedirect = async () => {
    sessionStorage.setItem("loginAttempt", "true");
    setIsLoggingIn(true);
    await signIn("azure-ad", {
      callbackUrl: "/auth/callback",
    });
  };

  if (status === "loading") {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
        <PageLoader />
      </div>
    );
  }

  return (
    <>
      <div className="landing-container">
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
            <div className="row align-items-center">
              <div className="col-lg-6 col-md-12">
                <div className={`animate-left ${isLoaded ? "loaded" : ""}`}>
                  <h1 className="hero-title">
                    Empowering Communities
                    <br className="d-none d-lg-block" />
                    With <span className="accent">Digital Solutions</span>
                  </h1>
                  <p className="hero-description">
                    Built on Ubuntu values — a unified, respectful, and
                    accessible employee self-service system. Integrated with
                    Microsoft Business Central for seamless humanitarian
                    operations.
                  </p>
                  <div className="d-flex flex-column flex-sm-row gap-3 align-items-start">
                    <button
                      className="btn-primary-custom"
                      onClick={handleSSORedirect}
                      disabled={isLoggingIn}
                    >
                      <LayoutDashboard size={20} />
                      Access Dashboard
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-lg-6 col-md-12">
                <div className={`animate-right ${isLoaded ? "loaded" : ""}`}>
                  <div className="features-section">
                    {features.map((feature, index) => (
                      <div
                        key={index}
                        className={`feature-card ${
                          index === activeFeature
                            ? "active"
                            : index ===
                              (activeFeature - 1 + features.length) %
                                features.length
                            ? "prev"
                            : ""
                        }`}
                      >
                        <div className="feature-icon">{feature.icon}</div>
                        <h4 className="feature-title">{feature.title}</h4>
                        <p className="feature-description">
                          {feature.description}
                        </p>
                      </div>
                    ))}
                    <div className="dots-container">
                      {features.map((_, i) => (
                        <span
                          key={i}
                          className={`dot ${
                            activeFeature === i ? "active" : ""
                          }`}
                          onClick={() => setActiveFeature(i)}
                        ></span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <div className="footer-left">
                <Globe size={16} className="text-danger" />
                <span>
                  &copy; {new Date().getFullYear()} MSF-EA · ERP Portal
                </span>
              </div>
              {/* <div>Powered by Kinetics Technologies</div> */}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
