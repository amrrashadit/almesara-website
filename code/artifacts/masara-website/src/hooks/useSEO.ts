import { useEffect } from "react";

interface SEOProps {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  lang?: "ar" | "en";
}

const SITE_NAME_AR = "مؤسسة شبكة المسرة";
const SITE_NAME_EN = "Al-Masara Network EST";
const BASE_URL = "https://almsara.com";
const DEFAULT_OG_IMAGE = `${BASE_URL}/opengraph.jpg`;

function setMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    if (hreflang) el.setAttribute("hreflang", hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function useSEO({
  titleAr,
  titleEn,
  descriptionAr,
  descriptionEn,
  keywords,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  lang = "ar",
}: SEOProps) {
  useEffect(() => {
    const isAr = lang === "ar";
    const title = isAr
      ? `${titleAr} | ${SITE_NAME_AR}`
      : `${titleEn} | ${SITE_NAME_EN}`;
    const description = isAr ? descriptionAr : descriptionEn;
    const pageUrl = canonical ?? BASE_URL;

    document.title = title;
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? "rtl" : "ltr";

    setMeta("description", description);
    setMeta("keywords", keywords || defaultKeywords());
    setMeta("author", isAr ? SITE_NAME_AR : SITE_NAME_EN);
    setMeta("robots", "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1");
    setMeta("googlebot", "index, follow");

    setMeta("og:type", "website", "property");
    setMeta("og:url", pageUrl, "property");
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:image", ogImage, "property");
    setMeta("og:image:width", "1200", "property");
    setMeta("og:image:height", "630", "property");
    setMeta("og:site_name", isAr ? SITE_NAME_AR : SITE_NAME_EN, "property");
    setMeta("og:locale", isAr ? "ar_SA" : "en_US", "property");
    setMeta("og:locale:alternate", isAr ? "en_US" : "ar_SA", "property");

    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:url", pageUrl);
    setMeta("twitter:title", title);
    setMeta("twitter:description", description);
    setMeta("twitter:image", ogImage);

    if (canonical) {
      setLink("canonical", canonical);
      setLink("alternate", canonical, isAr ? "ar" : "en");
    }
  }, [titleAr, titleEn, descriptionAr, descriptionEn, keywords, canonical, ogImage, lang]);
}

function defaultKeywords() {
  return "كاميرات مراقبة الرياض, أنظمة أمن, إنذار حريق, شبكات, UPS, غرف سيرفر, بصمة حضور, صيانة أجهزة, مؤسسة شبكة المسرة, Al-Masara Network, security cameras Riyadh, alarm systems, CCTV, IT support Saudi Arabia";
}
