import type { Metadata } from "next";
import { Inter, Newsreader, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/providers/ThemeProviders";
import Navbar, { type NavbarUser } from "@/components/Navbar";
import DemoBanner from "@/components/DemoBanner";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Chronicle — Editorial Blog",
    template: "%s | Chronicle",
  },
  description:
    "A modern editorial publishing platform built with Next.js 15 and Supabase.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let navUser: NavbarUser | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("name, avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    navUser = {
      id: user.id,
      email: user.email,
      name:
        profile?.name ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split("@")[0] ||
        "Writer",
      avatar_url: profile?.avatar_url || "",
    };
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable} ${notoSansThai.variable}`}
    >
      <body className="min-h-screen font-sans">
        <ThemeProvider>
          <DemoBanner />
          <Navbar user={navUser} />
          <main className="mx-auto min-h-[calc(100vh-14rem)] max-w-6xl px-4 sm:px-6">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
