import { PrismaClient } from "@/app/generated/prisma";

const prisma = new PrismaClient();

export type Settings = {
  theme: "light" | "dark";
  sidebarState: "collapsed" | "expanded";
};

export const defaultSettings: Settings = {
  theme: "light",
  sidebarState: "expanded",
};

export async function ensureUserSettings(email: string) {
  try {
    const settings = await prisma.userSetting.upsert({
      where: { userEmail: email },
      update: {},
      create: {
        userEmail: email,
        theme: defaultSettings.theme,
        sidebar: defaultSettings.sidebarState,
      },
    });

    return settings;
  } catch (error) {
    console.error("⚠️ Failed to ensure user settings:", error);
    return null;
  }
}

export async function saveSettings(
  email: string,
  settings: Settings
): Promise<"success" | "error"> {
  try {
    const res = await fetch(`/api/settings/${encodeURIComponent(email)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });

    if (!res.ok) throw new Error("Failed to save");

    return "success";
  } catch (err) {
    console.error("Save settings error:", err);
    return "error";
  }
}
