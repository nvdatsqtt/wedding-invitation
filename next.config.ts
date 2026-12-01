import type { NextConfig } from "next";

// Cấu hình Next.js tối ưu cho ảnh từ Supabase Storage, VietQR và media cục bộ
const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "img.vietqr.io",
      },
    ],
  },
};

export default nextConfig;
