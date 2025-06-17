"use client";

import { useThemeContext } from "../../../context/ThemeContext";

export default function ThemeToggle() {
  const { toggleTheme } = useThemeContext();

  return (
    <li className="topbar-item">
      <button
        type="button"
        onClick={toggleTheme}
        className="nav-link nav-icon bg-transparent border-0"
      >
        <i className="icofont-moon dark-mode"></i>
        <i className="icofont-sun light-mode"></i>
      </button>
    </li>
  );
}
