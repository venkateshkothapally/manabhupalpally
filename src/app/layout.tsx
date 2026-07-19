import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Venkat Insights — Jobs, Education & Govt Services Portal",
  description:
    "One-stop portal for Government Jobs, Recruitment Notifications, Entrance Exams, Government Services, News, and Useful Tools. Telangana & Central Government updates.",
  keywords: [
    "Venkat Insights",
    "Sarkari Naukri",
    "Government Jobs",
    "TSPSC",
    "UPSC",
    "SSC",
    "Railway Jobs",
    "Banking Jobs",
    "Defence Jobs",
    "Telangana Jobs",
    "Entrance Exams",
    "Govt Services",
  ],
  authors: [{ name: "Venkat Insights" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} antialiased`}>{children}</body>
    </html>
  );
}
