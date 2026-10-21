import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { PostHogProvider } from "@/providers/posthog-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PWAProvider } from "@/providers/pwa-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Flub — Community Platform",
  description: "A professional community platform with courses, voice rooms, real-time chat, and project kanban",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Flub",
  },
  icons: {
    icon: "/flub-icon.png",
    apple: "/flub-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/flub-icon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("flub-theme")||"dark";var a=localStorage.getItem("flub-accent")||"monochrome";if(a==="mint"){a="monochrome";localStorage.setItem("flub-accent","monochrome");}document.documentElement.setAttribute("data-accent",a);if(t==="light"||(t==="system"&&window.matchMedia("(prefers-color-scheme: light)").matches)){document.documentElement.classList.add("light");document.documentElement.setAttribute("data-theme","light");}else{document.documentElement.classList.add("dark");document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-background text-foreground font-inter md:font-sans min-h-screen overscroll-none">
        <PostHogProvider>
          <PWAProvider>
            <TooltipProvider delay={200}>
              {children}
            </TooltipProvider>
          </PWAProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
