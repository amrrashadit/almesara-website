import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck, Server, Lock, Cpu, Clock, Users, CheckCircle2, Phone, Globe, Code, Smartphone, Layout, PenTool, Tablet } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useListServices, getListServicesQueryKey, useListPortfolio, useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { useLocalBusinessSchema, useWebSiteSchema } from "@/hooks/useStructuredData";

function useCountUp(target: number, duration = 1800) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started || target === 0) return;
    let startTime = 0;
    const animate = (now: number) => {
      if (!startTime) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [started, target, duration]);

  return { count, ref };
}

const PARTNERS = [
  { name: "Hikvision", color: "#E31E24" },
  { name: "Dahua", color: "#0055A5" },
  { name: "Cisco", color: "#1BA0D8" },
  { name: "Dell", color: "#007DB8" },
  { name: "HP", color: "#0096D6" },
  { name: "Samsung", color: "#1428A0" },
  { name: "Fortinet", color: "#EE3124" },
  { name: "Schneider", color: "#3DCD58" },
  { name: "D-Link", color: "#0077C8" },
  { name: "Axis", color: "#FF6B00" },
  { name: "Bosch", color: "#EA0016" },
  { name: "Ubiquiti", color: "#0559C9" },
];

function StatCounter({ target, suffix, label }: { target: number; suffix: string; label: string }) {
  const { count, ref } = useCountUp(target);
  return (
    <div ref={ref} className="flex flex-col items-center text-center px-4 py-2">
      <span className="text-4xl md:text-5xl font-extrabold mb-1 tabular-nums">
        {count.toLocaleString()}{suffix}
      </span>
      <span className="text-sm font-medium text-primary-foreground/80">{label}</span>
    </div>
  );
}

function StatsSection({ visitorCount, t }: { visitorCount: number; t: (k: string) => string }) {
  return (
    <section className="py-10 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          <StatCounter target={visitorCount} suffix="+" label={t("home.stat1")} />
          <StatCounter target={99} suffix="%" label={t("home.stat2")} />
          <div className="flex flex-col items-center text-center px-4 py-2">
            <span className="text-4xl md:text-5xl font-extrabold mb-1">24/7</span>
            <span className="text-sm font-medium text-primary-foreground/80">{t("home.stat3")}</span>
          </div>
          <StatCounter target={20} suffix="+" label={t("home.stat4")} />
        </div>
      </div>
    </section>
  );
}

const PROJECT_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=70&fm=webp&auto=format",
    titleAr: "غرف السيرفر",
    titleEn: "Server Rooms",
  },
  {
    src: "https://images.unsplash.com/photo-1596496050827-8299e0220de1?w=600&q=70&fm=webp&auto=format",
    titleAr: "كاميرات المراقبة",
    titleEn: "CCTV Cameras",
  },
  {
    src: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=70&fm=webp&auto=format",
    titleAr: "البنية التحتية للشبكات",
    titleEn: "Network Infrastructure",
  },
  {
    src: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&q=70&fm=webp&auto=format",
    titleAr: "دعم تقني متخصص",
    titleEn: "Specialized IT Support",
  },
  {
    src: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=70&fm=webp&auto=format",
    titleAr: "أنظمة متطورة",
    titleEn: "Advanced Systems",
  },
  {
    src: "https://images.unsplash.com/photo-1551808525-51a94da548ce?w=600&q=70&fm=webp&auto=format",
    titleAr: "أنظمة الإنذار والحماية",
    titleEn: "Alarm & Protection Systems",
  },
];

export default function Home() {
  const { data: services, isLoading: isLoadingServices } = useListServices({ query: { queryKey: getListServicesQueryKey() } });
  const { data: portfolioItems } = useListPortfolio();
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const { t, lang } = useLanguage();
  const [, navigate] = useLocation();
  const [visitorCount, setVisitorCount] = useState<number>(5000);
  const visited = useRef(false);

  useEffect(() => {
    if (visited.current) return;
    visited.current = true;
    fetch("/api/visit", { method: "POST" })
      .then((r) => r.json())
      .then((data: { count: number }) => setVisitorCount(data.count))
      .catch(() => setVisitorCount(5000));
  }, []);

  useSEO({
    titleAr: "الرئيسية — بنية تحتية صلبة، أمان لا يضاهى",
    titleEn: "Home — Solid Infrastructure, Unmatched Security",
    descriptionAr: "مؤسسة شبكة المسرة — شريكك الموثوق في تقنية المعلومات والأنظمة الأمنية بالرياض. كاميرات مراقبة، أنظمة إنذار، شبكات، غرف سيرفر، UPS، بصمة حضور.",
    descriptionEn: "Al-Masara Network EST — Your trusted partner for IT and security systems in Riyadh. CCTV, alarm systems, networks, server rooms, UPS, fingerprint devices.",
    canonical: "https://almsara.com/",
    lang,
  });
  useWebSiteSchema();
  useLocalBusinessSchema(settings ?? null);

  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  };

  const getServiceIcon = (icon: string) => {
    switch (icon) {
      case "camera": return <ShieldCheck className="w-6 h-6" />;
      case "network": return <Server className="w-6 h-6" />;
      case "lock": return <Lock className="w-6 h-6" />;
      case "globe": return <Globe className="w-6 h-6" />;
      case "code": return <Code className="w-6 h-6" />;
      case "code-2": return <Code className="w-6 h-6" />;
      case "smartphone": return <Smartphone className="w-6 h-6" />;
      case "tablet": return <Tablet className="w-6 h-6" />;
      case "layout": return <Layout className="w-6 h-6" />;
      case "app-window": return <Layout className="w-6 h-6" />;
      case "pen-tool": return <PenTool className="w-6 h-6" />;
      default: return <Cpu className="w-6 h-6" />;
    }
  };

  return (
    <div className="flex flex-col w-full">

      {/* ===== HERO ===== */}
      <section className="relative w-full overflow-hidden bg-black min-h-[92vh] flex items-center">
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-server-room.webp"
            alt={lang === "ar" ? "غرفة سيرفر احترافية — مؤسسة شبكة المسرة" : "Professional server room — Al-Masara Network EST"}
            className="w-full h-full object-cover object-center opacity-35"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            width="1200"
            height="655"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-black/20 via-black/60 to-black/90" />
          {/* Orange glow accent */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/20 blur-[120px] rounded-full" />
        </div>

        <div className="container relative z-20 mx-auto px-4 py-24">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 text-sm font-medium text-primary mb-8 backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 mx-1.5" />
                {t("home.badge")}
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.15] mb-6">
                {t("home.heroTitle1")}<br />
                <span className="text-primary">{t("home.heroTitle2")}</span>
              </h1>
              <p className="text-lg md:text-xl text-white/70 mb-10 leading-relaxed max-w-2xl">
                {t("home.heroDesc")}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Button size="lg" className="h-13 px-8 text-base rounded-full shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-shadow" asChild>
                  <Link href="/quote">
                    {t("home.quoteBtn")} <ArrowIcon className="mx-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="h-13 px-8 text-base rounded-full border-white/30 text-white hover:bg-white/10 backdrop-blur" asChild>
                  <Link href="/services">{t("home.servicesBtn")}</Link>
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Floating cards — trust signals */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="absolute left-4 bottom-12 hidden xl:flex flex-col gap-3"
          >
            {[
              { icon: "🔒", text: t("home.heroBadge1") },
              { icon: "⚡", text: t("home.heroBadge2") },
              { icon: "🏆", text: t("home.heroBadge3") },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white text-sm font-medium">
                <span className="text-xl">{item.icon}</span>
                {item.text}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <StatsSection visitorCount={visitorCount} t={t} />

      {/* ===== SERVICES ===== */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-16 max-w-3xl mx-auto">
            <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">{t("home.servicesEyebrow")}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("home.servicesTitle")}</h2>
            <p className="text-lg text-muted-foreground">{t("home.servicesDesc")}</p>
          </div>

          {isLoadingServices ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="h-[250px] animate-pulse bg-muted/50 border-border/50" />
              ))}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {services?.slice(0, 6).map((service) => (
                <motion.div key={service.id} variants={itemVariants}>
                  <Card className="h-full group hover:shadow-xl transition-all duration-300 border-border/60 hover:border-primary/30 overflow-hidden">
                    <CardHeader>
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                        {getServiceIcon(service.icon)}
                      </div>
                      <CardTitle className="text-xl mb-2">
                        {lang === "ar" ? service.nameAr : service.nameEn}
                      </CardTitle>
                      <CardDescription className="text-base line-clamp-2">
                        {lang === "ar" ? service.descriptionAr : (service.descriptionEn || service.descriptionAr)}
                      </CardDescription>
                    </CardHeader>
                    <CardFooter className="pt-0">
                      <Button variant="ghost" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all" asChild>
                        <Link href="/services">
                          {t("home.detailsBtn")} <ArrowIcon className="mx-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}

          <div className="mt-12 text-center">
            <Button variant="outline" size="lg" className="rounded-full px-10" asChild>
              <Link href="/services">{t("home.allServicesBtn")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===== PROJECTS GALLERY ===== */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-14">
            <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">{t("home.portfolioEyebrow")}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("home.portfolioTitle")}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl">{t("home.portfolioDesc")}</p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 gap-4"
          >
            {(portfolioItems && portfolioItems.length > 0 ? portfolioItems : PROJECT_IMAGES.map((img, i) => ({
              id: i,
              imageUrl: img.src,
              titleAr: img.titleAr,
              titleEn: img.titleEn,
            }))).slice(0, 6).map((img) => (
              <motion.div
                key={img.id}
                variants={itemVariants}
                className="relative group overflow-hidden rounded-2xl aspect-video shadow-md cursor-pointer"
                onClick={() => navigate("/portfolio")}
              >
                <img
                  src={img.imageUrl}
                  alt={lang === "ar" ? (img.titleAr || img.titleEn || "") : (img.titleEn || img.titleAr || "")}
                  className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {(img.titleAr || img.titleEn) && (
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <span className="text-white font-bold text-sm">
                      {lang === "ar" ? img.titleAr : img.titleEn}
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>

          <div className="flex justify-center mt-10">
            <Link href="/portfolio">
              <Button size="lg" variant="outline" className="rounded-full px-8 gap-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors">
                {t("home.viewGallery")}
                <ArrowIcon className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== WHY US ===== */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Image side */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative order-2 lg:order-1"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?w=700&q=75&fm=webp&auto=format"
                  alt={lang === "ar" ? "فريق مؤسسة شبكة المسرة في العمل" : "Al-Masara Network team at work"}
                  className="w-full h-[480px] object-cover object-center"
                  loading="lazy"
                  decoding="async"
                  width="700"
                  height="480"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground rounded-2xl px-6 py-4 shadow-xl shadow-primary/30">
                <div className="text-3xl font-extrabold">+20</div>
                <div className="text-sm font-medium opacity-90">{t("home.yearsExp")}</div>
              </div>
              <div className="absolute -top-4 -left-4 bg-background border border-border rounded-2xl px-5 py-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="font-semibold text-sm">{t("home.satisfiedClients")}</span>
                </div>
              </div>
            </motion.div>

            {/* Text side */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-1 lg:order-2"
            >
              <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3 block">{t("home.whyEyebrow")}</span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{t("home.whyTitle")}</h2>
              <p className="text-lg text-muted-foreground mb-10">{t("home.whyDesc")}</p>

              <div className="space-y-7">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold mb-1">{t("home.why1Title")}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{t("home.why1Desc")}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold mb-1">{t("home.why2Title")}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{t("home.why2Desc")}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold mb-1">{t("home.why3Title")}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{t("home.why3Desc")}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-14">
            <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">{t("home.testimonialsEyebrow")}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("home.testimonialsTitle")}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl">{t("home.testimonialsDesc")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                nameAr: "م. خالد العتيبي",
                nameEn: "Eng. Khalid Al-Otaibi",
                positionAr: "مدير تقنية المعلومات — شركة المملكة للاستثمار",
                positionEn: "IT Manager — Al-Mamlaka Investment",
                textAr: "تعاملنا مع مؤسسة شبكة المسرة في تركيب كاميرات المراقبة وأنظمة الإنذار لمجمعنا التجاري. العمل كان احترافياً من أول يوم حتى التسليم. فريق متمكن وأسعار منافسة جداً.",
                textEn: "We worked with Al-Masara Network to install CCTV and alarm systems for our commercial complex. The work was professional from day one to handover. A capable team with very competitive pricing.",
                stars: 5,
              },
              {
                nameAr: "أ. سارة الدوسري",
                nameEn: "Ms. Sara Al-Dosari",
                positionAr: "مديرة العمليات — مجموعة الوطن",
                positionEn: "Operations Manager — Al-Watan Group",
                textAr: "ننصح بهم بكل ثقة. نفّذوا لنا شبكة الحاسب الداخلية وغرفة السيرفر بجودة عالية جداً. الصيانة والدعم الفني بعد التركيب كانا ممتازين ومستمرين.",
                textEn: "We highly recommend them. They built our internal computer network and server room to a very high standard. Post-installation maintenance and support have been excellent and ongoing.",
                stars: 5,
              },
              {
                nameAr: "م. فهد الشمري",
                nameEn: "Eng. Fahad Al-Shammari",
                positionAr: "مدير المشاريع — مؤسسة النخيل",
                positionEn: "Projects Manager — Al-Nakheel Est.",
                textAr: "من أفضل الشركات التي تعاملت معها في مجال الأنظمة الأمنية. يلتزمون بالمواعيد ويقدمون حلولاً مبتكرة. سنستمر في التعاون معهم على مشاريعنا القادمة.",
                textEn: "One of the best companies I have dealt with in security systems. They keep to deadlines and offer innovative solutions. We will continue to work with them on our upcoming projects.",
                stars: 5,
              },
            ].map((testimonial, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="bg-muted/40 border border-border/50 hover:border-primary/30 rounded-2xl p-7 flex flex-col gap-4 transition-colors"
              >
                <div className="flex gap-1">
                  {Array.from({ length: testimonial.stars }).map((_, s) => (
                    <svg key={s} className="w-5 h-5 text-primary fill-primary" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  ))}
                </div>
                <p className="text-foreground/80 leading-relaxed text-sm flex-1">
                  "{lang === "ar" ? testimonial.textAr : testimonial.textEn}"
                </p>
                <div className="flex items-center gap-3 pt-2 border-t border-border/30">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold text-base flex-shrink-0">
                    {(lang === "ar" ? testimonial.nameAr : testimonial.nameEn).charAt(lang === "ar" ? 3 : 0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">
                      {lang === "ar" ? testimonial.nameAr : testimonial.nameEn}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {lang === "ar" ? testimonial.positionAr : testimonial.positionEn}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TECHNOLOGY PARTNERS ===== */}
      <section className="py-20 bg-muted/30 overflow-hidden">
        <div className="container mx-auto px-4 mb-12">
          <div className="flex flex-col items-center text-center">
            <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">{t("home.partnersEyebrow")}</span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t("home.partnersTitle")}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl">{t("home.partnersDesc")}</p>
          </div>
        </div>

        <div className="relative w-full overflow-hidden select-none" style={{ direction: "ltr" }}>
          <div className="flex gap-6 animate-marquee" style={{ width: "max-content" }}>
            {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((p, i) => (
              <div
                key={i}
                className="flex-shrink-0 flex items-center justify-center gap-3 bg-background border border-border/60 rounded-2xl px-8 py-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-300 group"
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: p.color }}
                />
                <span className="text-lg font-bold text-foreground/70 group-hover:text-foreground transition-colors whitespace-nowrap">
                  {p.name}
                </span>
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-muted/30 to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-muted/30 to-transparent z-10" />
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="relative py-24 overflow-hidden bg-secondary text-secondary-foreground">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900&q=65&fm=webp&auto=format"
            alt={lang === "ar" ? "مركز بيانات احترافي" : "Professional data center"}
            className="w-full h-full object-cover opacity-15"
            loading="lazy"
            decoding="async"
            width="1200"
            height="630"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/95 to-secondary/80" />
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-white">{t("home.ctaTitle")}</h2>
              <p className="text-xl text-white/70 mb-10 leading-relaxed max-w-2xl mx-auto">{t("home.ctaDesc")}</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  size="lg"
                  className="h-14 px-10 text-lg rounded-full shadow-lg shadow-primary/40 hover:shadow-primary/60 transition-shadow"
                  onClick={() => navigate("/quote")}
                >
                  {t("home.ctaBtn")} <ArrowIcon className="mx-2 h-5 w-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-10 text-lg rounded-full border-white/30 text-white hover:bg-white/10"
                  onClick={() => navigate("/contact")}
                >
                  <Phone className="mx-2 h-5 w-5" />
                  {t("home.ctaContact")}
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

    </div>
  );
}
