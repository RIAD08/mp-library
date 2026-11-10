import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const themeInitScript = `(function(){try{var stored=localStorage.getItem("cpge-theme-preference")||localStorage.getItem("mp-library-theme");var pref=(stored==="light"||stored==="dark"||stored==="system")?stored:"system";var resolved="light";if(pref==="system"){var mql=window.matchMedia("(prefers-color-scheme: dark)");resolved=mql.matches?"dark":"light";}else{resolved=pref;}document.documentElement.setAttribute("data-theme",resolved);document.documentElement.setAttribute("data-theme-preference",pref);}catch(e){document.documentElement.setAttribute("data-theme","light");document.documentElement.setAttribute("data-theme-preference","system");}})();`;

const siteUrl = "https://mp-library-riad08.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CPGE Library — Bibliothèque d'Excellence CPGE MP",
    template: "%s · CPGE Library",
  },
  description:
    "Bibliothèque scientifique libre pour les étudiants marocains en CPGE, filière MP / MP*. Cours de physique complets, résumés rigoureux et préparation aux concours.",
  icons: {
    icon: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
  // Balise Google Search Console : ajouter ici
  // verification: { google: "CODE_FOURNI_PAR_L_UTILISATEUR" }
  // seulement après réception du contenu exact de content="...".
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      data-theme="light"
      data-theme-preference="system"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#contenu" className="skip-link">
          Aller au contenu principal
        </a>
        <SiteHeader />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
