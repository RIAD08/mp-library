import type { Metadata } from "next";
import { AppearanceBootstrap } from "@/components/AppearanceBootstrap";
import { ConsentBanner } from "@/components/ConsentBanner";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Sidebar } from "@/components/Sidebar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteJsonLd } from "@/components/SiteJsonLd";
import {
  ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT,
  isAnalyticsEnabled,
} from "@/lib/analytics";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const themeInitScript = `(function(){try{var stored=localStorage.getItem("cpge-theme-preference")||localStorage.getItem("mp-library-theme");var pref=(stored==="light"||stored==="dark"||stored==="system")?stored:"system";var resolved="light";if(pref==="system"){var mql=window.matchMedia("(prefers-color-scheme: dark)");resolved=mql.matches?"dark":"light";}else{resolved=pref;}document.documentElement.setAttribute("data-theme",resolved);document.documentElement.setAttribute("data-theme-preference",pref);
var hex=null;try{hex=localStorage.getItem("mp-library-accent");}catch(e){}
if(hex){var h=hex.replace("#","");if(/^[0-9a-fA-F]{6}$/.test(h)){var P=function(x){return [parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)];};var T=function(c){return "#"+c.map(function(v){var s=Math.max(0,Math.min(255,Math.round(v))).toString(16);return s.length<2?"0"+s:s;}).join("");};var L=function(c){var f=function(v){var u=v/255;return u<=0.03928?u/12.92:Math.pow((u+0.055)/1.055,2.4);};return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]);};var CR=function(a,b){var x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};var MX=function(a,b,w){return [a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,a[2]+(b[2]-a[2])*w];};var base=P(h.toLowerCase());var surf=resolved==="dark"?P("111831"):P("ffffff");var brand=base;if(CR(base,surf)<4.5){for(var s=1;s<=20;s++){var w=s*0.05;var bk=MX(base,[0,0,0],w),wh=MX(base,[255,255,255],w);var rb=CR(bk,surf),rw=CR(wh,surf);if(Math.max(rb,rw)>=4.5||s===20){brand=rb>=rw?bk:wh;break;}}}var soft=MX(brand,surf,resolved==="dark"?0.82:0.9);var onB=CR(brand,[255,255,255])>=CR(brand,[17,17,17])?"#ffffff":"#111111";var st=document.documentElement.style;st.setProperty("--brand",T(brand));st.setProperty("--brand-strong",T(MX(brand,resolved==="dark"?[255,255,255]:[0,0,0],resolved==="dark"?0.15:0.18)));st.setProperty("--on-brand",onB);st.setProperty("--accent",T(brand));st.setProperty("--accent-soft",T(soft));st.setProperty("--on-accent",onB);st.setProperty("--focus",T(brand));}}
}catch(e){document.documentElement.setAttribute("data-theme","light");document.documentElement.setAttribute("data-theme-preference","system");}})();`;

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
        <AppearanceBootstrap />
        <SiteHeader />
        <div className="flex w-full flex-1 items-start">
          <Sidebar />
          <main id="contenu" className="min-w-0 flex-1">
            {children}
          </main>
        </div>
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
