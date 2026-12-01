import type { Metadata, Viewport } from "next";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  Dancing_Script,
} from "next/font/google";
import "./globals.css";

const dancingScript = Dancing_Script({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dancing-script",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thiệp Cưới Online — Tuấn Minh & Mai Lan",
  description:
    "Trân trọng kính mời Quý Khách tham dự tiệc mừng lễ thành hôn của chúng tôi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#EFB8C8",
};

/**
 * RootLayout nạp sẵn 3 bộ font tiếng Việt qua next/font để không lỗi dấu và không nhấp nháy font.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${dancingScript.variable} ${cormorantGaramond.variable} ${beVietnamPro.variable}`}
    >
      <body className="min-h-[100dvh] bg-[#F0F2F5] text-[#35302F] antialiased">
        {children}
      </body>
    </html>
  );
}
