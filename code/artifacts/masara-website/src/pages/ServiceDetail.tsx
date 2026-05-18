import { motion } from "framer-motion";
import { useParams, Link } from "wouter";
import {
  ShieldCheck, Server, Lock, Cpu, Bell, Fingerprint,
  Zap, Monitor, Wrench, ArrowLeft, ArrowRight, Loader2,
  CheckCircle2, ChevronRight, Globe, Code, Smartphone, Layout, PenTool, Tablet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useListServices, getListServicesQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { useServiceDetailSchema, useBreadcrumbSchema } from "@/hooks/useStructuredData";
import NotFound from "./not-found";

const getServiceIcon = (icon: string, size = "w-8 h-8") => {
  switch (icon) {
    case "camera": return <ShieldCheck className={size} />;
    case "bell": return <Bell className={size} />;
    case "fingerprint": return <Fingerprint className={size} />;
    case "network": return <Server className={size} />;
    case "server": return <Server className={size} />;
    case "zap": return <Zap className={size} />;
    case "monitor": return <Monitor className={size} />;
    case "wrench": return <Wrench className={size} />;
    case "lock": return <Lock className={size} />;
    case "globe": return <Globe className={size} />;
    case "code": return <Code className={size} />;
    case "code-2": return <Code className={size} />;
    case "smartphone": return <Smartphone className={size} />;
    case "tablet": return <Tablet className={size} />;
    case "layout": return <Layout className={size} />;
    case "app-window": return <Layout className={size} />;
    case "pen-tool": return <PenTool className={size} />;
    default: return <Cpu className={size} />;
  }
};

const categoryLabels: Record<string, { ar: string; en: string }> = {
  security: { ar: "الأمن والمراقبة", en: "Security & Surveillance" },
  access: { ar: "التحكم في الدخول", en: "Access Control" },
  network: { ar: "الشبكات", en: "Networks" },
  datacenter: { ar: "مراكز البيانات", en: "Data Centers" },
  power: { ar: "إمداد الطاقة", en: "Power Supply" },
  it: { ar: "تقنية المعلومات", en: "IT Services" },
  maintenance: { ar: "الصيانة", en: "Maintenance" },
  electrical: { ar: "الكهرباء", en: "Electrical" },
  general: { ar: "عام", en: "General" },
};

const serviceFeatures: Record<string, { ar: string[]; en: string[] }> = {
  camera: {
    ar: ["كاميرات HD وUHD بأعلى جودة", "نظام تسجيل وأرشفة 24/7", "إمكانية المشاهدة عن بُعد", "ضمان وصيانة دورية", "تركيب احترافي بأيدي متخصصين"],
    en: ["HD & UHD cameras with highest quality", "24/7 recording & archiving system", "Remote viewing capability", "Warranty and periodic maintenance", "Professional installation"],
  },
  bell: {
    ar: ["أنظمة إنذار حريق متكاملة", "كاشفات دخان وحرارة حساسة", "ربط مع مراكز الإنقاذ", "اختبار دوري للمنظومة", "تغطية شاملة للمبنى"],
    en: ["Integrated fire alarm systems", "Sensitive smoke & heat detectors", "Connection to rescue centers", "Periodic system testing", "Full building coverage"],
  },
  fingerprint: {
    ar: ["أجهزة بصمة بأحدث التقنيات", "تكامل مع نظام الرواتب", "سجلات حضور وانصراف دقيقة", "إدارة صلاحيات الدخول", "تقارير تفصيلية للإدارة"],
    en: ["Latest fingerprint technology devices", "Integration with payroll systems", "Accurate attendance records", "Access permissions management", "Detailed management reports"],
  },
  network: {
    ar: ["تصميم شبكات LAN/WAN احترافي", "توصيل كابلات منظم وموثق", "تكوين الراوترات والسويتشات", "ضمان سرعة واستقرار الشبكة", "دعم فني مستمر"],
    en: ["Professional LAN/WAN network design", "Organized & documented cabling", "Router & switch configuration", "Speed & stability guarantee", "Continuous technical support"],
  },
  server: {
    ar: ["تصميم غرف الخوادم الاحترافية", "أنظمة تبريد متطورة", "إمداد كهربائي غير منقطع UPS", "أمان وحماية المعدات", "إدارة ومراقبة عن بُعد"],
    en: ["Professional server room design", "Advanced cooling systems", "UPS uninterruptible power supply", "Equipment security & protection", "Remote management & monitoring"],
  },
  zap: {
    ar: ["حماية المعدات من انقطاع الكهرباء", "UPS للأحمال الحرجة", "بطاريات ذات عمر تشغيلي طويل", "مراقبة مستوى البطارية", "صيانة دورية مضمونة"],
    en: ["Equipment protection from power cuts", "UPS for critical loads", "Long-life batteries", "Battery level monitoring", "Guaranteed periodic maintenance"],
  },
  monitor: {
    ar: ["دعم فني شامل للأجهزة والبرامج", "صيانة وإصلاح الحاسبات", "إدارة الشبكات والخوادم", "نسخ احتياطي للبيانات", "حلول تقنية مخصصة"],
    en: ["Comprehensive hardware & software support", "Computer repair & maintenance", "Network & server management", "Data backup solutions", "Custom IT solutions"],
  },
  wrench: {
    ar: ["عقود صيانة شاملة ومرنة", "زيارات دورية منتظمة", "أولوية في الاستجابة للأعطال", "توثيق كامل لأعمال الصيانة", "ضمان استمرارية الأعمال"],
    en: ["Comprehensive & flexible maintenance contracts", "Regular periodic visits", "Priority fault response", "Full maintenance documentation", "Business continuity guarantee"],
  },
  lock: {
    ar: ["أنظمة تحكم دخول متكاملة", "بطاقات وأقفال ذكية", "سجل دخول مفصّل", "إدارة الصلاحيات بسهولة", "تكامل مع كاميرات المراقبة"],
    en: ["Integrated access control systems", "Smart cards & locks", "Detailed entry log", "Easy permissions management", "Integration with surveillance cameras"],
  },
};

const DEFAULT_FEATURES = {
  ar: ["خدمة احترافية وموثوقة", "فريق متخصص ذو خبرة", "ضمان على جميع الأعمال", "دعم فني متواصل", "أسعار تنافسية"],
  en: ["Professional & reliable service", "Experienced specialized team", "Warranty on all works", "Continuous technical support", "Competitive pricing"],
};

export default function ServiceDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: services, isLoading } = useListServices({ query: { queryKey: getListServicesQueryKey() } });
  const { t, lang } = useLanguage();
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  const service = services?.find((s) => String(s.id) === id);

  useSEO({
    titleAr: service ? service.nameAr : "تفاصيل الخدمة",
    titleEn: service ? service.nameEn : "Service Detail",
    descriptionAr: service?.descriptionAr ?? "",
    descriptionEn: service?.descriptionEn ?? "",
    canonical: `https://almsara.com/services/${id}`,
    ogImage: service?.imageUrl ?? undefined,
    lang,
  });

  useServiceDetailSchema(service ? {
    id: service.id,
    nameAr: service.nameAr,
    nameEn: service.nameEn,
    descriptionAr: service.descriptionAr,
    descriptionEn: service.descriptionEn ?? undefined,
    imageUrl: service.imageUrl ?? null,
  } : null);

  useBreadcrumbSchema(service ? [
    { name: lang === "ar" ? "الرئيسية" : "Home", url: "https://almsara.com/" },
    { name: lang === "ar" ? "الخدمات" : "Services", url: "https://almsara.com/services" },
    { name: lang === "ar" ? service.nameAr : service.nameEn, url: `https://almsara.com/services/${service.id}` },
  ] : []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!service) return <NotFound />;

  const dbFeaturesAr: string[] = service.featuresAr && Array.isArray(service.featuresAr) && (service.featuresAr as string[]).length > 0
    ? service.featuresAr as string[]
    : [];
  const dbFeaturesEn: string[] = service.featuresEn && Array.isArray(service.featuresEn) && (service.featuresEn as string[]).length > 0
    ? service.featuresEn as string[]
    : [];
  const staticFeatures = serviceFeatures[service.icon] ?? DEFAULT_FEATURES;
  const features = {
    ar: dbFeaturesAr.length > 0 ? dbFeaturesAr : staticFeatures.ar,
    en: dbFeaturesEn.length > 0 ? dbFeaturesEn : staticFeatures.en,
  };
  const catLabel = categoryLabels[service.category] ?? { ar: service.category, en: service.category };

  return (
    <div className="flex flex-col w-full min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-muted/40 border-b py-3">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">{lang === "ar" ? "الرئيسية" : "Home"}</Link>
            <ChevronRight className="w-4 h-4 rotate-180" />
            <Link href="/services" className="hover:text-primary transition-colors">{lang === "ar" ? "الخدمات" : "Services"}</Link>
            <ChevronRight className="w-4 h-4 rotate-180" />
            <span className="text-foreground font-medium">{lang === "ar" ? service.nameAr : service.nameEn}</span>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="relative bg-secondary overflow-hidden">
        <div className="absolute inset-0">
          {service.imageUrl && (
            <img
              src={service.imageUrl}
              alt={service.nameAr}
              className="w-full h-full object-cover opacity-20"
              loading="lazy"
              decoding="async"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/90 to-secondary/60" />
        </div>
        <div className="container mx-auto px-4 py-20 md:py-28 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <Badge className="mb-5 bg-primary/20 text-primary border-primary/30 text-sm px-4 py-1.5">
              {lang === "ar" ? catLabel.ar : catLabel.en}
            </Badge>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30 flex-shrink-0">
                {getServiceIcon(service.icon, "w-8 h-8")}
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-white">
                {lang === "ar" ? service.nameAr : service.nameEn}
              </h1>
            </div>
            <p className="text-lg md:text-xl text-white/75 leading-relaxed mb-8">
              {lang === "ar" ? service.descriptionAr : (service.descriptionEn || service.descriptionAr)}
            </p>
            <Button asChild size="lg" className="rounded-full px-10 h-14 text-lg">
              <Link href={`/quote?service=${encodeURIComponent(service.nameAr)}`}>
                {t("services.requestBtn")} <ArrowIcon className="mx-2 w-5 h-5" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 bg-background flex-1">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Features */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-2xl md:text-3xl font-bold mb-8">
                  {lang === "ar" ? "مميزات الخدمة" : "Service Features"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {(lang === "ar" ? features.ar : features.en).map((feature, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: lang === "ar" ? 20 : -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      className="flex items-start gap-3 bg-muted/40 rounded-xl p-5 border border-border/40 hover:border-primary/30 transition-colors"
                    >
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground font-medium leading-snug">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Service image */}
              {service.imageUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="mt-12 rounded-3xl overflow-hidden shadow-2xl"
                >
                  <img
                    src={service.imageUrl}
                    alt={service.nameAr}
                    className="w-full h-72 object-cover"
                  />
                </motion.div>
              )}
            </div>

            {/* Sidebar CTA */}
            <div className="space-y-6 self-start">
              <motion.div
                initial={{ opacity: 0, x: lang === "ar" ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-primary text-primary-foreground rounded-3xl p-8 shadow-xl shadow-primary/25"
              >
                <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mb-6">
                  {getServiceIcon(service.icon, "w-7 h-7")}
                </div>
                <h3 className="text-xl font-bold mb-3">
                  {lang === "ar" ? "اطلب هذه الخدمة الآن" : "Request This Service"}
                </h3>
                <p className="text-primary-foreground/80 text-sm mb-6 leading-relaxed">
                  {lang === "ar"
                    ? "تواصل معنا الآن للحصول على عرض سعر مجاني وخدمة احترافية."
                    : "Contact us now for a free quote and professional service."}
                </p>
                <Button asChild size="lg" variant="secondary" className="w-full rounded-full font-bold mb-3">
                  <Link href={`/quote?service=${encodeURIComponent(service.nameAr)}`}>
                    {lang === "ar" ? "طلب عرض سعر مجاني" : "Free Quote Request"}
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full rounded-full border-white/30 text-white hover:bg-white/10">
                  <Link href="/contact">
                    {lang === "ar" ? "تواصل معنا" : "Contact Us"}
                  </Link>
                </Button>
              </motion.div>

              {/* Other services */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-muted/40 rounded-2xl p-6 border border-border/50"
              >
                <h3 className="font-bold mb-4 text-foreground">
                  {lang === "ar" ? "خدمات أخرى" : "Other Services"}
                </h3>
                <div className="space-y-3">
                  {services?.filter((s) => s.id !== service.id).slice(0, 5).map((s) => (
                    <Link
                      key={s.id}
                      href={`/services/${s.id}`}
                      className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors group py-1"
                    >
                      <ArrowIcon className="w-3.5 h-3.5 flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      {lang === "ar" ? s.nameAr : s.nameEn}
                    </Link>
                  ))}
                </div>
                <Button asChild variant="ghost" size="sm" className="w-full mt-4 rounded-full text-primary">
                  <Link href="/services">
                    {lang === "ar" ? "عرض جميع الخدمات" : "View All Services"}
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
