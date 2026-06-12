import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Elvic's Coffee - Mobile Café",
  description:
    "Backpack coffee dispensers bringing specialty coffee to you. Available in DR Congo and Norway.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Elvic's Coffee",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#3B2314",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#6F4E37",
        },
        elements: {
          card: "shadow-xl border-0",
          headerTitle: "text-2xl font-bold",
          formButtonPrimary:
            "bg-[#6F4E37] hover:bg-[#5A3D2C] text-white font-medium",
          footerActionLink:
            "text-[#6F4E37] hover:text-[#5A3D2C]",
        },
      }}
    >
      <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
        <body className="min-h-screen bg-[#FEFCF9] text-[#3B2314] antialiased font-sans">
          <Providers>
            {children}
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}