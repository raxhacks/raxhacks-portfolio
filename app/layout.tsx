import type { Metadata } from "next";
import "./globals.css";
import { anybody, newsreader, firaCode } from "@/constants/fonts";

export const metadata: Metadata = {
  title: "Raxhacks",
  description:
    "welcome mfs to my portfolio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anybody.variable} ${newsreader.variable} ${firaCode.variable}`}
    >
      <body className="min-h-dvh bg-black text-white">
        {children}
      </body>
    </html>
  );
}
