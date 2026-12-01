"use client";

import { useState } from "react";
import { AdminDashboard } from "./AdminDashboard";
import { PinLoginScreen } from "./PinLoginScreen";

interface AdminPortalProps {
  initialAuthenticated: boolean;
  storageMode: "supabase" | "local";
  usingDefaultPin: boolean;
}

/**
 * Cổng điều phối trạng thái đăng nhập PIN 6 số cho trang /admin.
 */
export function AdminPortal({
  initialAuthenticated,
  storageMode,
  usingDefaultPin,
}: AdminPortalProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);

  if (!authenticated) {
    return (
      <PinLoginScreen
        usingDefaultPin={usingDefaultPin}
        onSuccess={() => setAuthenticated(true)}
      />
    );
  }

  return (
    <AdminDashboard
      storageMode={storageMode}
      usingDefaultPin={usingDefaultPin}
      onLogout={() => setAuthenticated(false)}
    />
  );
}
