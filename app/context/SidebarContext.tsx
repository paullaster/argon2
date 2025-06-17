"use client";
import { createContext, useContext, useEffect, useState } from "react";

type SidebarContextType = {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false); // default = expanded

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    document.body.setAttribute(
      "data-sidebar-size",
      newState ? "collapsed" : "default"
    );
    document.body.classList.toggle("startbar-enable", !newState);
  };

  useEffect(() => {
    // Apply default state on load
    document.body.setAttribute(
      "data-sidebar-size",
      isCollapsed ? "collapsed" : "default"
    );
    document.body.classList.toggle("startbar-enable", !isCollapsed);
  }, [isCollapsed]);

  return (
    <SidebarContext.Provider
      value={{ isCollapsed, setIsCollapsed, toggleSidebar }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebarContext() {
  const context = useContext(SidebarContext);
  if (!context)
    throw new Error("useSidebarContext must be used within SidebarProvider");
  return context;
}
