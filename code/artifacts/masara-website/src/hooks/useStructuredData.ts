import { useEffect } from "react";

type SocialSettings = {
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  snapchat?: string;
  tiktok?: string;
  phone?: string;
  email?: string;
  address?: string;
};

function injectSchema(id: string, schema: object) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(schema);
  return () => {
    document.getElementById(id)?.remove();
  };
}

export function useWebSiteSchema() {
  useEffect(() => {
    return injectSchema("ld-json-website", {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://almsara.com/#website",
      name: "مؤسسة شبكة المسرة",
      alternateName: "Al-Masara Network EST",
      url: "https://almsara.com",
      inLanguage: ["ar", "en"],
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: "https://almsara.com/services?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    });
  }, []);
}

export function useLocalBusinessSchema(settings?: SocialSettings | null) {
  useEffect(() => {
    const sameAs: string[] = [];
    if (settings?.twitter) sameAs.push(settings.twitter);
    if (settings?.linkedin) sameAs.push(settings.linkedin);
    if (settings?.instagram) sameAs.push(settings.instagram);
    if (settings?.facebook) sameAs.push(settings.facebook);
    if (settings?.youtube) sameAs.push(settings.youtube);
    if (settings?.snapchat) sameAs.push(settings.snapchat);
    if (settings?.tiktok) sameAs.push(settings.tiktok);

    const phone = settings?.phone ? `+966${settings.phone.replace(/^0/, "")}` : "+966581213137";
    const email = settings?.email ?? "amr@almsara.com";

    return injectSchema("ld-json-local-business", {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "ProfessionalService"],
      "@id": "https://almsara.com/#organization",
      name: "مؤسسة شبكة المسرة",
      alternateName: "Al-Masara Network EST",
      url: "https://almsara.com",
      logo: {
        "@type": "ImageObject",
        url: "https://almsara.com/logo.png",
        width: 200,
        height: 200,
      },
      image: "https://almsara.com/opengraph.jpg",
      description:
        "مؤسسة متخصصة في تقنية المعلومات والأنظمة الأمنية بالرياض — كاميرات مراقبة، أنظمة إنذار، أجهزة بصمة، UPS، شبكات، غرف سيرفر، دعم فني.",
      telephone: phone,
      email,
      address: {
        "@type": "PostalAddress",
        streetAddress: settings?.address ?? "الرياض",
        addressLocality: "الرياض",
        addressRegion: "منطقة الرياض",
        postalCode: "11564",
        addressCountry: "SA",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 24.7136,
        longitude: 46.6753,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
          opens: "08:00",
          closes: "18:00",
        },
      ],
      priceRange: "$$",
      currenciesAccepted: "SAR",
      paymentAccepted: "Cash, Bank Transfer",
      areaServed: [
        { "@type": "City", name: "Riyadh" },
        { "@type": "Country", name: "Saudi Arabia" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "خدمات تقنية المعلومات والأنظمة الأمنية",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "أنظمة الأمن والمراقبة - CCTV" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "أنظمة الإنذار - Alarm Systems" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "أجهزة البصمة والحضور - Fingerprint Devices" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "شبكات الحاسب - Computer Networks" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "غرف الخوادم - Server Rooms" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "أجهزة UPS وإمداد الطاقة" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "خدمات تقنية المعلومات - IT Support" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "عقود الصيانة الدورية" } },
        ],
      },
      sameAs,
    });
  }, [settings?.phone, settings?.email, settings?.address, settings?.twitter, settings?.linkedin, settings?.instagram, settings?.facebook, settings?.youtube]);
}

export function useServiceSchema(services: Array<{ nameAr: string; nameEn: string; descriptionAr: string }>) {
  useEffect(() => {
    if (!services?.length) return;
    return injectSchema("ld-json-services", {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "خدمات مؤسسة شبكة المسرة",
      itemListElement: services.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Service",
          name: s.nameAr,
          alternateName: s.nameEn,
          description: s.descriptionAr,
          provider: {
            "@type": "LocalBusiness",
            name: "مؤسسة شبكة المسرة",
            "@id": "https://almsara.com/#organization",
          },
          areaServed: { "@type": "City", name: "Riyadh" },
          serviceType: "IT & Security Systems",
        },
      })),
    });
  }, [services]);
}

export function useServiceDetailSchema(service: {
  id: number | string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn?: string;
  imageUrl?: string | null;
} | null) {
  useEffect(() => {
    if (!service) return;
    const url = `https://almsara.com/services/${service.id}`;
    return injectSchema("ld-json-service-detail", {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: service.nameAr,
      alternateName: service.nameEn,
      description: service.descriptionAr,
      url,
      image: service.imageUrl ?? "https://almsara.com/opengraph.jpg",
      provider: {
        "@type": "LocalBusiness",
        name: "مؤسسة شبكة المسرة",
        "@id": "https://almsara.com/#organization",
      },
      areaServed: { "@type": "City", name: "Riyadh" },
      serviceType: "IT & Security Systems",
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "SAR",
        availability: "https://schema.org/InStock",
        seller: {
          "@type": "LocalBusiness",
          name: "مؤسسة شبكة المسرة",
        },
      },
    });
  }, [service?.id]);
}

export function useBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  useEffect(() => {
    if (!items?.length) return;
    return injectSchema("ld-json-breadcrumb", {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: item.url,
      })),
    });
  }, [JSON.stringify(items)]);
}

export function useContactFAQSchema(lang: "ar" | "en") {
  useEffect(() => {
    const isAr = lang === "ar";
    return injectSchema("ld-json-contact-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: isAr ? "كيف يمكنني التواصل مع مؤسسة شبكة المسرة؟" : "How can I contact Al-Masara Network EST?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "يمكنك التواصل معنا عبر الهاتف 0581213137، أو عبر الواتساب، أو بملء نموذج التواصل في هذه الصفحة. نرد على جميع الاستفسارات خلال ساعات العمل الرسمية."
              : "You can reach us by phone at 0581213137, via WhatsApp, or by filling the contact form on this page. We respond to all inquiries during official working hours.",
          },
        },
        {
          "@type": "Question",
          name: isAr ? "ما هي أوقات العمل لدى مؤسسة شبكة المسرة؟" : "What are the working hours of Al-Masara Network EST?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "أوقات عملنا من الأحد إلى الخميس من الساعة 8 صباحاً حتى 6 مساءً بتوقيت الرياض."
              : "Our working hours are Sunday to Thursday from 8:00 AM to 6:00 PM Riyadh time.",
          },
        },
        {
          "@type": "Question",
          name: isAr ? "هل تقدمون خدماتكم خارج الرياض؟" : "Do you provide services outside Riyadh?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "نعم، نقدم خدماتنا في مختلف مناطق المملكة العربية السعودية بناءً على طبيعة المشروع. تواصل معنا لمعرفة إمكانية تقديم الخدمة في منطقتك."
              : "Yes, we provide services across various regions of Saudi Arabia depending on the project. Contact us to find out if we can serve your area.",
          },
        },
        {
          "@type": "Question",
          name: isAr ? "كيف يمكنني طلب عرض سعر؟" : "How can I request a quote?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "يمكنك طلب عرض سعر مجاني من خلال صفحة 'طلب عرض سعر' في الموقع، أو بالتواصل معنا مباشرة عبر الهاتف أو الواتساب."
              : "You can request a free quote through the 'Request a Quote' page on our website, or by contacting us directly via phone or WhatsApp.",
          },
        },
      ],
    });
  }, [lang]);
}

export function useQuoteFAQSchema(lang: "ar" | "en") {
  useEffect(() => {
    const isAr = lang === "ar";
    return injectSchema("ld-json-quote-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: isAr ? "هل عروض الأسعار مجانية؟" : "Are quotes free of charge?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "نعم، نقدم عروض أسعار مجانية وغير ملزمة لجميع خدماتنا. ما عليك سوى ملء النموذج وسنتواصل معك في أقرب وقت."
              : "Yes, we provide free, no-obligation quotes for all our services. Simply fill out the form and we will contact you as soon as possible.",
          },
        },
        {
          "@type": "Question",
          name: isAr ? "كم يستغرق الرد على طلب عرض السعر؟" : "How long does it take to receive a quote response?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "نحرص على الرد على جميع طلبات عروض الأسعار خلال يوم عمل واحد. قد تختلف المدة حسب تعقيد المشروع."
              : "We aim to respond to all quote requests within one business day. The timeline may vary depending on project complexity.",
          },
        },
        {
          "@type": "Question",
          name: isAr ? "ما الخدمات التي يمكنني طلب عرض سعر لها؟" : "What services can I request a quote for?",
          acceptedAnswer: {
            "@type": "Answer",
            text: isAr
              ? "يمكنك طلب عرض سعر لجميع خدماتنا: كاميرات المراقبة، أنظمة الإنذار، أجهزة البصمة، الشبكات، غرف الخوادم، UPS، الدعم الفني، وعقود الصيانة."
              : "You can request a quote for all our services: CCTV cameras, alarm systems, fingerprint devices, networks, server rooms, UPS, IT support, and maintenance contracts.",
          },
        },
      ],
    });
  }, [lang]);
}
