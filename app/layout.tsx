import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteJsonLd } from "@/components/SiteJsonLd";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const themeInitScript = `(function(){try{var stored=localStorage.getItem("cpge-theme-preference")||localStorage.getItem("mp-library-theme");var pref=(stored==="light"||stored==="dark"||stored==="system")?stored:"system";var resolved="light";if(pref==="system"){var mql=window.matchMedia("(prefers-color-scheme: dark)");resolved=mql.matches?"dark":"light";}else{resolved=pref;}document.documentElement.setAttribute("data-theme",resolved);document.documentElement.setAttribute("data-theme-preference",pref);}catch(e){document.documentElement.setAttribute("data-theme","light");document.documentElement.setAttribute("data-theme-preference","system");}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "CPGE Library — Cours et fiches CPGE MP/MP* au Maroc",
    template: "%s · CPGE Library",
  },
  description: SITE_DESCRIPTION,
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
        <SiteJsonLd />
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
