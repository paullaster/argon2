"use client";

import Topbar from "../components/dashboard/topbar/Topbar";
import Sidebar from "../components/dashboard/sidebar/Sidebar";
import { BreadcrumbProvider } from "../context/BreadcrumbContext";
import ProtectedRoute from "../auth/ProtectedRoute";
import { SidebarProvider } from "../context/SidebarContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BreadcrumbProvider>
      <SidebarProvider>
        <ProtectedRoute>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex flex-col flex-1">
              <Topbar />
              <div className="page-wrapper relative">{children}</div>
            </div>
          </div>
        </ProtectedRoute>
      </SidebarProvider>
    </BreadcrumbProvider>
  );
}
