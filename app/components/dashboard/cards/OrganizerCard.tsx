"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Clock, ChevronRight, Plus } from "lucide-react";

const OrganizerCard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const upcomingEvents = [
    {
      date: "18",
      month: "Jun",
      title: "Team Meeting",
      time: "2:00 PM",
      type: "meeting",
    },
    {
      date: "20",
      month: "Jun",
      title: "Medical Supply Deadline",
      time: "5:00 PM",
      type: "deadline",
    },
    {
      date: "22",
      month: "Jun",
      title: "Field Mission Briefing",
      time: "9:00 AM",
      type: "event",
    },
  ];

  return (
    <div className="card organizer-card">
      <style jsx>{`
        .card {
          background: white;
          border-radius: 10px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          border: none;
          transition: all 0.3s ease;
          overflow: hidden;
          position: relative;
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
          background: linear-gradient(90deg, #e52129, #ff4757);
        }

        .card-header-custom {
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          border-bottom: 1px solid #e9ecef;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .card-icon {
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 1rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .card-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
          display: flex;
          align-items: center;
        }

        .card-body-custom {
          padding: 1.5rem;
        }

        .event-item {
          display: flex;
          align-items: center;
          padding: 0.75rem;
          border-radius: 12px;
          margin-bottom: 0.75rem;
          transition: all 0.3s ease;
          border-left: 4px solid transparent;
        }

        .event-item:hover {
          background: #f8fafc;
          border-left-color: #e52129;
          transform: translateX(5px);
        }

        .event-date {
          min-width: 60px;
          text-align: center;
          margin-right: 1rem;
        }

        .event-date-number {
          font-size: 1.5rem;
          font-weight: 800;
          color: #e52129;
          line-height: 1;
        }

        .event-date-month {
          font-size: 0.75rem;
          color: #64748b;
          text-transform: uppercase;
          font-weight: 600;
        }

        .event-details h6 {
          margin: 0 0 0.25rem 0;
          font-weight: 600;
          color: #1e293b;
        }

        .event-time {
          font-size: 0.875rem;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .time-widget {
          background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
          color: white;
          padding: 1rem;
          border-radius: 12px;
          text-align: center;
          margin-bottom: 1rem;
        }

        .current-time {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .current-date {
          font-size: 0.875rem;
          opacity: 0.8;
        }

        .add-btn {
          position: absolute;
          bottom: 1rem;
          right: 1rem;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #e52129 0%, #c41e3a 100%);
          border: none;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(229, 33, 41, 0.3);
          transition: all 0.3s ease;
        }

        .add-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 20px rgba(229, 33, 41, 0.4);
        }

        @media (max-width: 768px) {
          .card-header-custom,
          .card-body-custom {
            padding: 1rem;
          }
        }
      `}</style>

      <div className="card-header-custom">
        <div className="d-flex align-items-center">
          <div className="card-icon">
            <Calendar className="text-white" size={20} />
          </div>
          <h5 className="card-title">Organizer</h5>
        </div>
        <button className="btn btn-link text-muted p-0">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="card-body-custom">
        <div className="time-widget">
          <div className="current-time">
            {currentTime.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
          <div className="current-date">
            {currentTime.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        <h6 className="fw-semibold mb-3 text-muted">Upcoming Events</h6>
        {upcomingEvents.map((event, index) => (
          <div key={index} className="event-item">
            <div className="event-date">
              <div className="event-date-number">{event.date}</div>
              <div className="event-date-month">{event.month}</div>
            </div>
            <div className="event-details flex-grow-1">
              <h6>{event.title}</h6>
              <div className="event-time">
                <Clock size={14} />
                {event.time}
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="add-btn">
        <Plus size={20} />
      </button>
    </div>
  );
};

export default OrganizerCard;
