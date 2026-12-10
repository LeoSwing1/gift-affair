import type { Metadata, Viewport } from "next";
import { storefrontTheme } from "@/lib/theme-server";
import LiveTheme from "@/components/LiveTheme";
import Script from "next/script";
import "./globals.css";
import Providers from "@/components/Providers";
import { BRAND } from "@/lib/site";
import { GA4_ID, GTM_ID, PIXEL_ID } from "@/lib/analytics";

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.domain),
  title: {
    default: `${BRAND.name} | Unwrap the Extraordinary`,
    template: `%s | ${BRAND.name}`
  },
  description:
    "Thoughtful gifts, beautiful details and unforgettable celebrations. Curated hampers, personalised gifting and corporate gifts delivered across India.",
  keywords: [
    "gift hampers India", "personalised gifts", "corporate gifting",
    "birthday gifts online", "anniversary gifts", "Diwali hampers", "gift delivery India"
  ],
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} | Unwrap the Extraordinary`,
    description: "Curated gift hampers, personalised gifting and corporate gifts, delivered across India.",
    locale: "en_IN"
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  /* logo-192 and logo-512 were sitting in /public unreferenced, so phones
     fell back to a screenshot for the home-screen icon. */
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: ["/icon.png"]
  },
  appleWebApp: { capable: true, title: BRAND.name, statusBarStyle: "default" }
};

/* Colours the browser chrome on Android and the iOS status bar. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#5a1769" },
    { media: "(prefers-color-scheme: dark)", color: "#2c0937" }
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "light"
};

export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = await storefrontTheme();
  const org = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: BRAND.name,
    url: BRAND.domain,
    email: BRAND.email,
    telephone: BRAND.phone,
    areaServed: "IN",
    address: { "@type": "PostalAddress", addressLocality: "Meerut", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
    contactPoint: [{ "@type": "ContactPoint", telephone: BRAND.phone, contactType: "customer service", areaServed: "IN", availableLanguage: ["en", "hi"] }]
  };

  return (
    <html lang="en-IN" data-theme={theme.id} data-intensity={theme.intensity} suppressHydrationWarning>
      <body>
        <Providers><LiveTheme />{children}</Providers>

        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }}
        />

        {/* Analytics load only once the matching ID is set in .env */}
        {GTM_ID && (
          <Script id="gtm" strategy="afterInteractive">{`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
            var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
            j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
          `}</Script>
        )}

        {GA4_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${GA4_ID}', { send_page_view: true });
            `}</Script>
          </>
        )}

        {PIXEL_ID && (
          <Script id="meta-pixel" strategy="afterInteractive">{`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${PIXEL_ID}');
            fbq('track', 'PageView');
          `}</Script>
        )}
      </body>
    </html>
  );
}
