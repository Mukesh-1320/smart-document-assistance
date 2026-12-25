import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SmartDocAssist",
  description:
    "Upload PDF files, review concise summaries, and ask questions grounded in your documents with Smartdocassist.",
  openGraph: {
    title: "Smartdocassist | Summarize and Chat With Your PDFs",
    description:
      "Upload PDF files, review concise summaries, and ask questions grounded in your documents with Smartdocassist.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#F8F8F7] text-[#111111] font-sans overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-70 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[#111111] focus:text-white focus:text-sm focus:font-semibold"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}