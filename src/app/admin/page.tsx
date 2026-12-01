import type { Metadata } from "next";
import { AdminPortal } from "@/components/admin/AdminPortal";
import {
  isAdminRequestAuthenticated,
  isUsingDefaultPin,
} from "@/lib/auth";
import { getStorageMode } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản trị Thiệp Cưới",
  robots: { index: false, follow: false },
};

/**
 * Trang /admin kiểm tra phiên Cookie phía server trước khi hiển thị bàn phím PIN hoặc bảng quản trị.
 */
export default async function AdminPage() {
  const [authenticated, usingDefaultPin, storageMode] = await Promise.all([
    isAdminRequestAuthenticated(),
    Promise.resolve(isUsingDefaultPin()),
    Promise.resolve(getStorageMode()),
  ]);

  return (
    <AdminPortal
      initialAuthenticated={authenticated}
      storageMode={storageMode}
      usingDefaultPin={usingDefaultPin}
    />
  );
}
