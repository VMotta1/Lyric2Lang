import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LyricLang — Learn Languages Through Music",
  description: "Learn a new language through real song lyrics with AI-powered exercises.",
};

// Lock the viewport to mobile-native behavior
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1, // prevent pinch-zoom on exercise taps
  userScalable: false,
  themeColor: "#1E1B4B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
