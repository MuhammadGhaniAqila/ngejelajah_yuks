import type { Metadata } from "next";
import { Outfit, Plus_Jakarta_Sans, Poppins } from "next/font/google";
import { AiAgentLauncher } from "@/components/AiAgentLauncher";
import { SkipLink } from "@/components/SkipLink";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Jelajahin | Smart Ticketing & Virtual Queue Taman Wisata",
  description:
    "Pesan tiket masuk berkuota, cek status live dan kepadatan wahana Jelajahin Theme Park, serta kelola antrean virtual dalam satu sistem Jelajahin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${outfit.variable} ${poppins.variable} ${jakartaSans.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light dark" suppressHydrationWarning />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark")document.querySelector(\'meta[name="color-scheme"]\').content=s;var l=localStorage.getItem("jelajahin_lang");if(l==="id"||l==="en")document.documentElement.lang=l;}catch(e){}',
          }}
        />
      </head>
      <body className="min-h-dvh flex flex-col bg-canvas text-ink">
        <SkipLink />
        {children}
        <AiAgentLauncher />
      </body>
    </html>
  );
}
