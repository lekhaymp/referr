import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "سوپرمارکت رفاه - سیستم همکاری در فروش",
  description: "سیستم همکاری در فروش و بازاریابی رفرال سوپرمارکت رفاه",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body
        className="antialiased bg-background text-foreground"
      >
        {children}
      </body>
    </html>
  );
}