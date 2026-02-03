import { NextIntlClientProvider } from "next-intl";
import CommonLayout from "./components/appComponents/CommonLayout";
import { getMessages } from "next-intl/server";
import "./globals.css";
import GlobalNotFound from "../globalnotfound";
import { routing } from "@/i18n/routing";
import { Fira_Sans } from "next/font/google";
import ReduxProvider from "../redux/reduxProvider";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Script from "next/script";

// Base URL for your site
const PROJECT_URL = process.env.NEXT_PROJECT_DOMAIN;

// Schema.org helps search engines understand the content of your page in a structured way.
const schemaOrgData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Mercadoba",
  url: PROJECT_URL,
  logo: `${PROJECT_URL}/images/logo.png`,

  // The contactPoint property in Schema.org is used to define contact details for a business or organization. It helps search engines like Google display customer service information in search results.
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+1 561 9875465",
    contactType: "customer service",
    areaServed: "CU",
    availableLanguage: "es",
  },
};

const FiraSans = Fira_Sans({
  weight: ["300", "400", "500", "600", "700", "800"], // You can specify multiple weights if needed
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fira-sans",
});

export default async function RootLayout({ children, params }) {
  const { locale } = await params;
  const canonicalUrl = `${PROJECT_URL}${
    locale === "es" ? "/es" : "/en"
  }`;

  if (!routing.locales.includes(locale)) {
    return (
      <html lang="en" className={`${FiraSans.variable} notranslate`}>
        <head>
          <meta name="google" content="notranslate" />
          {/* Canonical Tag Prevent Duplicate Content Issues */}
          <link rel="canonical" href={canonicalUrl} />
          {/* Noindex Tag */}
          <meta name="robots" content="noindex, nofollow" />
        </head>
        <body className="overflow-x-hidden">
          <GlobalNotFound>{children}</GlobalNotFound>
        </body>
      </html>
    );
  }

  const messages = await getMessages();

  return (
    <html lang={locale} className={`${FiraSans.variable} notranslate`}>
      <head>
        {/* Canonical Tag to Prevent Duplicate Content Issues */}
        <link rel="canonical" href={canonicalUrl} />

        {/* PWA Manifest */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ffffff" />

        {/* Schema.org helps search engines understand the content of your page in a structured way. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schemaOrgData),
          }}
        />
        {/* Hreflang is added to help search engines understand which language version of a page to show based on a user’s location and language preferences. */}
        <link rel="alternate" hrefLang="es" href={`${PROJECT_URL}/es`} />
        <link rel="alternate" hrefLang="en" href={`${PROJECT_URL}/en`} />
        <link rel="alternate" hrefLang="x-default" href={`${PROJECT_URL}/`} />
      </head>
      <body className="overflow-x-hidden">
        {/*This script tag is prevent to blocking the initial render.*/}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=UA-XXXXXXX-X"
          strategy="lazyOnload"
        />
        <Script id="google-analytics-inline" strategy="lazyOnload">
          {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'UA-XXXXXXX-X');
  `}
        </Script>

        <GoogleOAuthProvider
          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
        >
          <ReduxProvider>
            <NextIntlClientProvider messages={messages}>
              <CommonLayout>{children}</CommonLayout>
            </NextIntlClientProvider>
          </ReduxProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
