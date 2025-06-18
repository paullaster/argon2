"use client";

import { Tooltip } from "react-tooltip";
import { useSidebarContext } from "../../context/SidebarContext";
import { useThemeContext } from "../../context/ThemeContext";
import { useEffect, useState } from "react";
import { saveSettings, defaultSettings } from "@/app/lib/settings";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

type Theme = "light" | "dark";
type SidebarState = "collapsed" | "expanded";

type Settings = {
  theme: Theme;
  sidebarState: SidebarState;
};

type SettingsPanelProps = {
  showSettings: boolean;
  setShowSettings: (val: boolean) => void;
};

export default function SettingsPanel({
  showSettings,
  setShowSettings,
}: SettingsPanelProps) {
  const { setIsCollapsed } = useSidebarContext();
  const { setTheme } = useThemeContext();
  const { data: session } = useSession();

  const [settings, setSettings] = useState<Settings>({
    theme: "light",
    sidebarState: "expanded",
  });

  // Load saved settings on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("portal_settings");
    if (savedSettings) {
      const parsed: Settings = JSON.parse(savedSettings);
      setSettings(parsed);
      applySettings(parsed);
    }
  }, []);

  const applySettings = (newSettings: Settings) => {
    setTheme(newSettings.theme);
    setIsCollapsed(newSettings.sidebarState === "collapsed");
  };

  const updateSetting = async <K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    applySettings(newSettings);
    localStorage.setItem("portal_settings", JSON.stringify(newSettings));

    const email = session?.user?.email;
    if (email) {
      const result = await saveSettings(email, newSettings);
      if (result === "success") {
        toast.success("Settings updated");
      } else {
        toast.error("Failed to update settings");
      }
    }
  };

  const resetSettings = async () => {
    setSettings(defaultSettings);
    applySettings(defaultSettings);
    localStorage.setItem("portal_settings", JSON.stringify(defaultSettings));

    const email = session?.user?.email;
    if (email) {
      const result = await saveSettings(email, defaultSettings);
      if (result === "success") {
        toast.success("Settings reset to default");
      } else {
        toast.error("Failed to reset settings");
      }
    }
  };
  return (
    <>
      {/* Floating FAB */}
      <div className="settings-fab-container">
        <button
          className={`btn settings-fab ${showSettings ? "active" : ""}`}
          onClick={() => setShowSettings(!showSettings)}
          data-tooltip-id="portal-settings-tooltip"
          data-tooltip-content="Portal Settings"
        >
          <i className={`iconoir-settings ${showSettings ? "rotate" : ""}`}></i>
        </button>
        <Tooltip id="portal-settings-tooltip" place="left" />
      </div>

      {/* Settings Panel */}
      <div className={`settings-panel ${showSettings ? "show" : ""}`}>
        <div className="settings-panel-header">
          <h5 className="mb-0">
            <i className="iconoir-settings me-2"></i> Portal Settings
          </h5>
          <button
            className="btn btn-sm btn-outline-light"
            onClick={() => setShowSettings(false)}
          >
            <i className="iconoir-xmark"></i>
          </button>
        </div>

        <div className="settings-panel-body">
          {/* Theme Toggle */}
          <div className="setting-group">
            <div className="setting-header">
              <i className="iconoir-color-wheel me-2"></i>
              <span>Theme Preference</span>
            </div>
            <div className="theme-options">
              {(["light", "dark"] as Theme[]).map((themeOption) => (
                <div
                  key={themeOption}
                  className={`theme-option ${
                    settings.theme === themeOption ? "active" : ""
                  }`}
                  onClick={() => updateSetting("theme", themeOption)}
                >
                  <div className={`theme-preview ${themeOption}`}></div>
                  <span>
                    {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar Toggle */}
          <div className="setting-group">
            <div className="setting-header">
              <i className="iconoir-menu-scale me-2"></i>
              <span>Sidebar Layout</span>
            </div>
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="sidebarCollapsed"
                checked={settings.sidebarState === "collapsed"}
                onChange={(e) =>
                  updateSetting(
                    "sidebarState",
                    e.target.checked ? "collapsed" : "expanded"
                  )
                }
              />
              <label className="form-check-label" htmlFor="sidebarCollapsed">
                Collapse sidebar by default
              </label>
            </div>
          </div>

          {/* Reset Button */}
          <div className="setting-group">
            <button
              className="btn btn-outline-danger btn-sm w-100"
              onClick={resetSettings}
            >
              <i className="iconoir-refresh me-2"></i> Reset to Defaults
            </button>
          </div>
        </div>

        <div className="settings-panel-footer">
          <small className="text-muted">
            <i className="iconoir-info-circle me-1"></i>
            Settings are saved automatically
          </small>
        </div>
      </div>
      {showSettings && (
        <div
          className="settings-backdrop"
          onClick={() => setShowSettings(false)}
        ></div>
      )}
    </>
  );
}
