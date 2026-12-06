import type { Metadata } from "next";
import { ConsentBanner } from "@/components/ConsentBanner";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteJsonLd } from "@/components/SiteJsonLd";
import {
  ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT,
  isAnalyticsEnabled,
} from "@/lib/analytics";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const themeInitScript = `(function(){try{var stored=localStorage.getItem("cpge-theme-preference")||localStorage.getItem("mp-library-theme");var pref=(stored==="light"||stored==="dark"||stored==="system")?stored:"system";var resolved="light";if(pref==="system"){var mql=window.matchMedia("(prefers-color-scheme: dark)");resolved=mql.matches?"dark":"light";}else{resolved=pref;}document.documentElement.setAttribute("data-theme",resolved);document.documentElement.setAttribute("data-theme-preference",pref);}catch(e){document.documentElement.setAttribute("data-theme","light");document.documentElement.setAttribute("data-theme-preference","system");}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "CPGE MP Library — Cours et fiches CPGE MP/MP* au Maroc",
    template: "%s · CPGE MP Library",
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
  // Vérification de propriété Google Search Console (propriété URL-prefix).
  // Next.js génère : <meta name="google-site-verification" content="…" />
  verification: {
    google: "dszztKmlN89GlrI1neaZGrboj5TZsfuQC3RxN1ENZ3o",
  },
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
        {/*
          Consent Mode v2 : déclare tous les consentements à « refusé » avant
          tout chargement de gtag.js. Ce script ne contacte aucun serveur et ne
          dépose aucun cookie.
        */}
        {isAnalyticsEnabled && (
          <script
            dangerouslySetInnerHTML={{
              __html: ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT,
            }}
          />
        )}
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
        {isAnalyticsEnabled && (
          <>
            <GoogleAnalytics />
            <ConsentBanner />
          </>
        )}
      </body>
    </html>
  );
}
