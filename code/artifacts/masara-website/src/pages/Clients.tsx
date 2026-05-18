import { motion } from "framer-motion";
import { useListClients } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { Users, ExternalLink } from "lucide-react";

export default function Clients() {
  const { t, lang } = useLanguage();
  const { data: clients, isLoading } = useListClients();

  useSEO({
    titleAr: "عملاؤنا وشركاء النجاح",
    titleEn: "Our Clients & Partners",
    descriptionAr: "نفتخر بثقة عملائنا وشركائنا في الرياض والمملكة العربية السعودية. مؤسسة شبكة المسرة لخدمات تقنية المعلومات والأنظمة الأمنية.",
    descriptionEn: "We are proud of the trust of our clients and partners across Riyadh and Saudi Arabia.",
    canonical: "https://almsara.com/clients",
    lang,
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 16 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 130, damping: 15 } },
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-background">

      {/* Header */}
      <section className="bg-secondary py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-secondary/80" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <Users className="w-4 h-4" />
              {t("clients.badge")}
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-5">
              {t("clients.title")}
            </h1>
            <p className="text-lg text-white/70 leading-relaxed max-w-2xl mx-auto">
              {t("clients.desc")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Clients Grid */}
      <section className="py-20 flex-1">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-muted/60 animate-pulse" />
              ))}
            </div>
          ) : clients && clients.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5"
            >
              {clients.map((client) => (
                <motion.div key={client.id} variants={itemVariants}>
                  <ClientCard client={client} lang={lang} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-24 text-muted-foreground">
              <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">{t("clients.empty")}</p>
            </div>
          )}
        </div>
      </section>

      {/* Trust Banner */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">{t("clients.trustCount")}</h2>
            <p className="text-primary-foreground/80 text-lg max-w-xl mx-auto leading-relaxed">
              {t("clients.trustDesc")}
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

function ClientCard({ client, lang }: { client: { nameAr: string; nameEn: string; logoUrl: string; website?: string | null }; lang: string }) {
  const name = lang === "ar" ? client.nameAr || client.nameEn : client.nameEn || client.nameAr;

  const inner = (
    <div className="group flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border border-border/60 bg-card hover:border-primary/40 hover:shadow-xl transition-all duration-300 h-36 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative flex items-center justify-center w-full flex-1">
        <img
          src={client.logoUrl}
          alt={name}
          className="max-h-16 max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      {name && (
        <p className="text-xs text-center text-muted-foreground font-medium line-clamp-2 leading-tight w-full">
          {name}
        </p>
      )}
      {client.website && (
        <ExternalLink className="w-3 h-3 text-primary/50 absolute top-2 end-2 opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
    </div>
  );

  if (client.website) {
    return (
      <a href={client.website} target="_blank" rel="noopener noreferrer" className="block">
        {inner}
      </a>
    );
  }
  return inner;
}
