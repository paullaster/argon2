"use client";

import { createContext, useContext, useEffect, useState } from "react";

type SidebarContextType = {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    document.body.setAttribute(
      "data-sidebar-size",
      newState ? "collapsed" : "default"
    );
    document.body.classList.toggle("startbar-enable", !newState);
  };

  const updateStateFromDOM = () => {
    const sidebarSize = document.body.getAttribute("data-sidebar-size");
    setIsCollapsed(sidebarSize === "collapsed");
  };

  useEffect(() => {
    updateStateFromDOM();
    const observer = new MutationObserver(updateStateFromDOM);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-sidebar-size"],
    });

    return () => observer.disconnect();
  }, []);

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
