"use client";

import { useIdleLogout } from "@/app/hooks/useIdleLogout";
import { ReactNode } from "react";

export default function ClientLayout({ children }: { children: ReactNode }) {
  useIdleLogout(15);
  return <>{children}</>;
}
