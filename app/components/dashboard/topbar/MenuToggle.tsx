"use client";

import { useSidebarContext } from "../../../context/SidebarContext";

export default function MenuToggle() {
  const { toggleSidebar } = useSidebarContext();

  return (
    <li>
      <button
        className="nav-link mobile-menu-btn nav-icon"
        id="togglemenu"
        onClick={toggleSidebar}
      >
        <i className="iconoir-menu-scale"></i>
      </button>
    </li>
  );
}
