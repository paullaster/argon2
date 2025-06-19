"use client";

import { User, Mail, Phone, Home, Quote } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

const greetings = [
  { greeting: "Jambo 👋", welcome: "Karibu Tena!" },
  { greeting: "Hola 👋", welcome: "¡Bienvenido de nuevo!" },
  { greeting: "Bonjour 👋", welcome: "Bienvenue encore!" },
  { greeting: "Hallo 👋", welcome: "Willkommen zurück!" },
  { greeting: "Ciao 👋", welcome: "Benvenuto di nuovo!" },
  { greeting: "Olá 👋", welcome: "Bem-vindo novamente!" },
  { greeting: "Salam 👋", welcome: "Selamat datang kembali!" },
  { greeting: "Namaste 👋", welcome: "Phir se swagat hai!" },
  { greeting: "Konnichiwa 👋", welcome: "Okaerinasai!" },
  { greeting: "Annyeong 👋", welcome: "다시 오신 것을 환영합니다!" },
];

type Quote = {
  content: string;
  author: string;
};

export default function DashboardWelcomeCard() {
  const { data: session } = useSession();
  const isLoading = !session;
  const [currentGreeting, setCurrentGreeting] = useState(greetings[0]);
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    const randomizeGreeting = () => {
      const randomIndex = Math.floor(Math.random() * greetings.length);
      setCurrentGreeting(greetings[randomIndex]);
    };

    const interval = setInterval(randomizeGreeting, 20000);
    randomizeGreeting();

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        console.log("implement quotes");
        // const res = await fetch("/api/quote");
        // const data = await res.json();
        // setQuote({ content: data.content, author: data.author });
      } catch (err) {
        console.error("❌ Failed to fetch quote:", err);
        setQuote({
          content: "Your limitation—it's only your imagination.",
          author: "Unknown",
        });
      }
    };

    fetchQuote();
  }, []);

  const quoteText = quote
    ? `"${quote.content}" – ${quote.author}`
    : "Loading an inspirational quote...";

  return (
    <div className="card welcome-card">
      <style jsx>{`
        .card {
          background: white;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          border: none;
          transition: all 0.3s ease;
          overflow: hidden;
          position: relative;
          height: 100%;
        }

        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #e52129, rgb(0, 0, 0));
        }

        .card-header-custom {
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          border-bottom: 1px solid #e9ecef;
          padding: 1.5rem;
        }

        .quote-section {
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          border-radius: 12px;
          margin-top: 1rem;
          border-left: 4px solid #e52129;
          position: relative;
        }

        .quote-icon {
          position: absolute;
          top: -8px;
          left: 12px;
          background: white;
          padding: 8px;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .quote-text {
          font-style: italic;
          color: #475569;
          margin: 0;
          padding-left: 1rem;
          text-align: center;
        }
        .quote-section {
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          border-radius: 12px;
          padding: 1.25rem;
          border-left: 4px solid #e52129;
          position: relative;
        }

        .quote-icon {
          position: absolute;
          top: -8px;
          left: 12px;
          background: white;
          padding: 8px;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        .quote-text {
          font-style: italic;
          color: #475569;
          margin: 0;
          padding-left: 1rem;
        }
        .profile-section {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1.25rem;
        }

        .section-title {
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .profile-item {
          display: flex;
          align-items: center;
          padding: 0.25rem 0;
          border-bottom: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .profile-item:last-child {
          border-bottom: none;
        }

        .profile-item:hover {
          background: linear-gradient(90deg, transparent, #f1f5f9, transparent);
          margin: 0 -1.25rem;
          padding: 0.25rem 1.25rem;
          border-radius: 8px;
        }

        .profile-icon {
          width: 20px;
          height: 20px;
          border-radius: 8px;
          background: linear-gradient(135deg, #e52129 0%, #c41e3a 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 0.75rem;
          box-shadow: 0 2px 8px rgba(229, 33, 41, 0.2);
        }

        .profile-content {
          flex: 1;
        }

        .profile-label {
          color: #64748b;
          font-weight: 300;
          letter-spacing: 0.5px;
          margin-bottom: 0.125rem;
        }

        .profile-value {
          color: #1e293b;
        }

        .profile-value a {
          color: #e52129;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .profile-value a:hover {
          color: #c41e3a;
          text-decoration: underline;
        }

        .chevron-icon {
          color: #94a3b8;
          transition: all 0.2s ease;
        }

        .profile-item:hover .chevron-icon {
          color: #e52129;
          transform: translateX(3px);
        }

        .skeleton-container {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        @media (max-width: 768px) {
          .card-header-custom,
          .card-body-custom {
            padding: 1rem;
          }

          .welcome-header {
            gap: 0.75rem;
          }

          .avatar-container {
            width: 50px;
            height: 50px;
          }

          .profile-section {
            padding: 1rem;
          }
        }
      `}</style>

      <div className="card-header-custom">
        {/* Greeting and Quote Section */}
        <div>
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <h2 className="mb-1 fw-bold">
                {currentGreeting.greeting}{" "}
                {isLoading ? (
                  <Skeleton width={120} />
                ) : (
                  session?.user?.profile?.firstName || session?.user?.name
                )}
              </h2>
              <p className="text-muted mb-2">{currentGreeting.welcome}</p>
            </div>
            <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
              <Home size={24} className="text-primary" />
            </div>
          </div>

          {/* Enhanced Quote Section */}
          <div className="quote-section">
            <div className="quote-icon">
              <Quote className="text-danger" size={16} />
            </div>
            <p className="quote-text">{quoteText}</p>
          </div>
        </div>
      </div>

      <div className="card-body-custom p-2">
        {/* Profile Details */}
        <div className="profile-section">
          <h6 className="section-title">
            <User size={16} className="text-danger me-2" />
            Profile Information
          </h6>

          <div className="profile-grid">
            <div className="profile-item">
              <div className="profile-icon">
                <Mail className="text-white" size={10} />
              </div>
              <div className="profile-content">
                <div className="profile-label">Email</div>
                <div className="profile-value">
                  {isLoading ? (
                    <Skeleton width={140} height={16} />
                  ) : (
                    <a
                      href={`mailto:${
                        session?.user?.profile?.eMail || session?.user?.email
                      }`}
                      className="text-primary text-decoration-none"
                    >
                      {session?.user?.profile?.eMail ||
                        session?.user?.email ||
                        "Not provided"}
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="profile-item">
              <div className="profile-icon">
                <Phone className="text-white" size={10} />
              </div>
              <div className="profile-content">
                <div className="profile-label">Phone</div>
                <div className="profile-value">
                  {isLoading ? (
                    <Skeleton width={100} height={16} />
                  ) : (
                    session?.user?.profile?.phoneNo || "Not provided"
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
