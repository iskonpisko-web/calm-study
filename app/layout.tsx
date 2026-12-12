import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Lexend } from "next/font/google";
import { Providers } from "@/components/shell/providers";
import "./globals.css";

const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });
const atkinson = Atkinson_Hyperlegible_Next({ variable: "--font-atkinson", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Calm Study", template: "%s · Calm Study" },
  description: "Study at your pace. Learn without pressure.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lexend.variable} ${atkinson.variable}`}>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
