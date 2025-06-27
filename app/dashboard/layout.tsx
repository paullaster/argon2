"use client";

import Topbar from "../components/dashboard/topbar/Topbar";
import Sidebar from "../components/dashboard/sidebar/Sidebar";
import { BreadcrumbProvider } from "../context/BreadcrumbContext";
import ProtectedRoute from "../auth/ProtectedRoute";
import { SidebarProvider } from "../context/SidebarContext";
import { ThemeProvider } from "../context/ThemeContext";
import FloatingQuickLinks from "../components/dashboard/FloatingQuickLinks";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BreadcrumbProvider>
      <ThemeProvider>
        <SidebarProvider>
          <ProtectedRoute>
            <div className="flex min-h-screen">
              <Sidebar />
              <div className="flex flex-col flex-1">
                <Topbar />
                <div className="page-wrapper relative">
                  {children}
                  <FloatingQuickLinks />
                </div>
              </div>
            </div>
          </ProtectedRoute>
        </SidebarProvider>
      </ThemeProvider>
    </BreadcrumbProvider>
  );
}
