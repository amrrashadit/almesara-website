import { motion } from "framer-motion";
import { Link } from "wouter";
import { ShieldCheck, Server, Lock, Cpu, ArrowLeft, ArrowRight, Loader2, Bell, Fingerprint, Zap, Monitor, Wrench, Globe, Code, Smartphone, Layout, PenTool, Tablet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useListServices, getListServicesQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { useServiceSchema } from "@/hooks/useStructuredData";

export default function Services() {
  const { data: services, isLoading } = useListServices({ query: { queryKey: getListServicesQueryKey() } });
  const { t, lang } = useLanguage();

  useSEO({
    titleAr: "خدماتنا المتكاملة",
    titleEn: "Our Integrated Services",
    descriptionAr: "خدمات مؤسسة شبكة المسرة: كاميرات مراقبة CCTV، أنظمة إنذار الحريق والاقتحام، أجهزة البصمة والحضور، شبكات الحاسب، غرف الخوادم، UPS، دعم تقنية المعلومات، وعقود صيانة بالرياض.",
    descriptionEn: "Al-Masara Network services: CCTV cameras, fire & intrusion alarms, fingerprint attendance systems, computer networks, server rooms, UPS, IT support, and maintenance contracts in Riyadh.",
    keywords: "كاميرات مراقبة الرياض, CCTV Riyadh, أنظمة إنذار, alarm systems Saudi Arabia, أجهزة بصمة, fingerprint attendance, شبكات حاسب, computer networks Riyadh, غرف سيرفر, server room Riyadh, UPS Saudi Arabia",
    canonical: "https://almsara.com/services",
    lang,
  });
  useServiceSchema(services ?? []);
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const itemVariants = {
    hidden: { y: 24, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 90 } },
  };

  const getServiceIcon = (icon: string) => {
    switch (icon) {
      case "camera": return <ShieldCheck className="w-6 h-6" />;
      case "bell": return <Bell className="w-6 h-6" />;
      case "fingerprint": return <Fingerprint className="w-6 h-6" />;
      case "network": return <Server className="w-6 h-6" />;
      case "server": return <Server className="w-6 h-6" />;
      case "zap": return <Zap className="w-6 h-6" />;
      case "monitor": return <Monitor className="w-6 h-6" />;
      case "wrench": return <Wrench className="w-6 h-6" />;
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
    <div className="flex flex-col w-full min-h-screen">
      {/* Header */}
      <section className="bg-secondary py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-secondary/80" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">{t("services.title")}</h1>
            <p className="text-lg md:text-xl text-white/70 leading-relaxed max-w-3xl mx-auto">{t("services.desc")}</p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-background flex-1">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">{t("services.loading")}</p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {services?.map((service) => (
                <motion.div key={service.id} variants={itemVariants} className="h-full">
                  <Card className="h-full flex flex-col group hover:shadow-2xl transition-all duration-300 border-border/50 hover:border-primary/40 overflow-hidden p-0">
                    {/* Service Image */}
                    <div className="relative h-44 overflow-hidden bg-muted">
                      {service.imageUrl && (
                        <img
                          src={service.imageUrl}
                          alt={service.nameAr}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 to-transparent" />
                      <div className="absolute bottom-3 right-3 w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg">
                        {getServiceIcon(service.icon)}
                      </div>
                    </div>

                    <CardHeader className="pb-2 pt-4">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {lang === "ar" ? service.nameAr : service.nameEn}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground/60 font-mono" dir="ltr">{service.nameEn}</p>
                    </CardHeader>

                    <div className="px-6 pb-4 flex-1">
                      <CardDescription className="text-sm text-foreground/75 leading-relaxed">
                        {lang === "ar" ? service.descriptionAr : (service.descriptionEn || service.descriptionAr)}
                      </CardDescription>
                    </div>

                    <CardFooter className="pt-0 pb-4 px-6 gap-2 flex-col">
                      <Button className="w-full" asChild>
                        <Link href={`/services/${service.id}`}>
                          {lang === "ar" ? "تفاصيل الخدمة" : "View Details"} <ArrowIcon className="mx-1 h-4 w-4" />
                        </Link>
                      </Button>
                      <Button className="w-full" variant="outline" asChild>
                        <Link href={`/quote?service=${encodeURIComponent(service.nameAr)}`}>
                          {t("services.requestBtn")}
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary text-primary-foreground py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">{t("services.ctaTitle")}</h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">{t("services.ctaDesc")}</p>
          <Button size="lg" variant="secondary" className="h-14 px-8 text-lg rounded-full font-bold" asChild>
            <Link href="/quote">
              {t("services.ctaBtn")} <ArrowIcon className="mx-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
