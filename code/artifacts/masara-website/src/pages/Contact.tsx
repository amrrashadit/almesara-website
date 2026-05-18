import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { useContactFAQSchema } from "@/hooks/useStructuredData";
import { useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Contact() {
  const { t, lang } = useLanguage();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const { data: settings } = useGetSettings({
    query: { queryKey: getGetSettingsQueryKey() },
  });

  const phone = settings?.phone ?? "0581213137";
  const whatsapp = settings?.whatsapp ?? "966581213137";
  const email = settings?.email ?? "amr@almsara.com";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      subject: String(fd.get("subject") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
    };
    if (!data.name || !data.phone || !data.email || !data.subject || !data.message) {
      toast({ variant: "destructive", title: t("contact.validationError") });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("send_failed");
      setIsSuccess(true);
      formRef.current?.reset();
      window.scrollTo(0, 0);
      toast({ title: t("contact.toastSuccess"), description: t("contact.toastSuccessDesc") });
    } catch {
      toast({ variant: "destructive", title: t("contact.toastError"), description: t("contact.toastErrorDesc") });
    } finally {
      setIsSubmitting(false);
    }
  };

  const address = lang === "ar"
    ? (settings?.address ?? t("contact.mapCity"))
    : (settings?.addressEn || settings?.address || "Riyadh, Saudi Arabia");
  const workingHours = lang === "ar"
    ? (settings?.workingHours ?? `${t("contact.hours1")}: 8 – 5`)
    : (settings?.workingHoursEn || settings?.workingHours || "Sunday – Thursday: 8 AM – 5 PM");

  useSEO({
    titleAr: "تواصل معنا",
    titleEn: "Contact Us",
    descriptionAr: `تواصل مع مؤسسة شبكة المسرة — الرياض، المملكة العربية السعودية. هاتف: ${phone}، البريد الإلكتروني: ${email}. نحن هنا لمساعدتك في جميع احتياجاتك التقنية والأمنية.`,
    descriptionEn: `Contact Al-Masara Network EST — Riyadh, Saudi Arabia. Phone: ${phone}, Email: ${email}. We are here to help with all your IT and security needs.`,
    keywords: "تواصل شبكة المسرة, contact Al-Masara Riyadh, هاتف مؤسسة المسرة, دعم فني الرياض",
    canonical: "https://almsara.com/contact",
    lang,
  });
  useContactFAQSchema(lang);

  const waText = lang === "ar" ? "مرحباً، أود الاستفسار عن خدماتكم" : "Hello, I would like to inquire about your services";

  return (
    <div className="flex flex-col w-full min-h-screen bg-background">
      {/* Header */}
      <section className="bg-muted py-16 md:py-24 border-b">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-6">{t("contact.title")}</h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">{t("contact.desc")}</p>
          </motion.div>
        </div>
      </section>

      {/* Quick Action Buttons */}
      <section className="py-10 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={`tel:${phone}`} className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-10 text-lg rounded-full bg-white text-primary hover:bg-white/90 shadow-lg font-bold gap-3"
              >
                <Phone className="w-6 h-6" />
                {t("contact.callNowBtn")}
              </Button>
            </a>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto h-14 px-10 text-lg rounded-full bg-[#25D366] text-white hover:bg-[#20bd5a] shadow-lg font-bold gap-3"
              >
                <MessageCircle className="w-6 h-6" />
                {t("contact.whatsappLabel")}
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-20 flex-1">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="h-full border-border/50 hover:border-primary/30 transition-colors shadow-sm">
                <CardContent className="pt-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
                    <MapPin className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{t("contact.addressLabel")}</h3>
                  <p className="text-muted-foreground font-medium">{address}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="h-full border-border/50 hover:border-primary/30 transition-colors shadow-sm group">
                <CardContent className="pt-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Phone className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{t("contact.phoneLabel")}</h3>
                  <p className="text-muted-foreground font-medium mb-4" dir="ltr">{phone}</p>
                  <a href={`tel:${phone}`}>
                    <Button size="sm" className="rounded-full gap-2 font-bold">
                      <Phone className="w-4 h-4" />
                      {t("contact.callNow")}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="h-full border-border/50 hover:border-primary/30 transition-colors shadow-sm group">
                <CardContent className="pt-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-[#25D366]/10 text-[#25D366] flex items-center justify-center mb-6 group-hover:bg-[#25D366] group-hover:text-white transition-colors">
                    <MessageCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{t("contact.whatsappLabel")}</h3>
                  <p className="text-muted-foreground font-medium mb-4" dir="ltr">{phone}</p>
                  <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" className="rounded-full gap-2 font-bold bg-[#25D366] hover:bg-[#20bd5a] text-white">
                      <MessageCircle className="w-4 h-4" />
                      {t("contact.messageNow")}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <Card className="h-full border-border/50 hover:border-primary/30 transition-colors shadow-sm group">
                <CardContent className="pt-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Mail className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{t("contact.emailLabel")}</h3>
                  <p className="text-muted-foreground font-medium mb-4">{email}</p>
                  <a href={`mailto:${email}`}>
                    <Button size="sm" variant="outline" className="rounded-full gap-2 font-bold">
                      <Mail className="w-4 h-4" />
                      {t("contact.emailUs")}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Social Media */}
          {settings && (settings.twitter || settings.linkedin || settings.instagram || settings.facebook || settings.youtube || settings.snapchat || settings.tiktok) && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }} className="mb-10">
              <h3 className="text-xl font-bold text-center mb-6">{t("contact.followUs")}</h3>
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  { key: "twitter",   label: "X (Twitter)",  bg: "bg-black text-white",         url: settings.twitter },
                  { key: "linkedin",  label: "LinkedIn",     bg: "bg-[#0077b5] text-white",     url: settings.linkedin },
                  { key: "instagram", label: "Instagram",    bg: "bg-gradient-to-r from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white", url: settings.instagram },
                  { key: "facebook",  label: "Facebook",     bg: "bg-[#1877f2] text-white",     url: settings.facebook },
                  { key: "youtube",   label: "YouTube",      bg: "bg-[#ff0000] text-white",     url: settings.youtube },
                  { key: "snapchat",  label: "Snapchat",     bg: "bg-[#fffc00] text-black",     url: settings.snapchat },
                  { key: "tiktok",    label: "TikTok",       bg: "bg-black text-white",         url: settings.tiktok },
                ].filter(s => s.url).map(s => (
                  <a key={s.key} href={s.url!} target="_blank" rel="noopener noreferrer"
                    className={`px-5 py-2.5 rounded-full text-sm font-bold transition-opacity hover:opacity-80 ${s.bg}`}>
                    {s.label}
                  </a>
                ))}
              </div>
            </motion.div>
          )}

          {/* Working Hours + CTA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <Card className="h-full border-border/50 shadow-sm">
                <CardContent className="pt-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
                    <Clock className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{t("contact.hoursLabel")}</h3>
                  <p className="text-muted-foreground font-medium">{workingHours}</p>
                  <p className="text-muted-foreground font-medium mt-1">{t("contact.hours2")}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <div className="h-full bg-primary text-primary-foreground rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-40 h-40 bg-white/10 rounded-br-full" />
                <div className="relative z-10">
                  <h2 className="text-2xl font-bold mb-3">{t("contact.urgentTitle")}</h2>
                  <p className="text-primary-foreground/80 mb-6">{t("contact.urgentDesc")}</p>
                  <div className="flex flex-col gap-3">
                    <a href={`tel:${phone}`}>
                      <Button size="lg" className="w-full rounded-full bg-white text-primary hover:bg-white/90 font-bold gap-2">
                        <Phone className="w-5 h-5" />
                        <span dir="ltr">{phone}</span>
                      </Button>
                    </a>
                    <a
                      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="lg" className="w-full rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold gap-2">
                        <MessageCircle className="w-5 h-5" />
                        {t("contact.whatsappLabel")}
                      </Button>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-20 bg-muted/30 border-t">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
              <div className="text-center mb-10">
                <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3 block">{t("contact.formBadge")}</span>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("contact.formTitle")}</h2>
                <p className="text-muted-foreground">{t("contact.formDesc")}</p>
              </div>

              {isSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-2xl p-10 text-center"
                >
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-green-700 dark:text-green-400 mb-2">{t("contact.successTitle")}</h3>
                  <p className="text-green-600 dark:text-green-500 mb-6">{t("contact.successDesc")}</p>
                  <Button variant="outline" onClick={() => setIsSuccess(false)} className="rounded-full px-8">
                    {t("contact.anotherBtn")}
                  </Button>
                </motion.div>
              ) : (
                <Card className="shadow-lg border-border/50">
                  <CardContent className="pt-8">
                    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <Label htmlFor="name">{t("contact.nameLabel")} *</Label>
                          <Input id="name" name="name" placeholder={t("contact.namePlaceholder")} required className="h-12 rounded-xl" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">{t("contact.phoneLabel")} *</Label>
                          <Input id="phone" name="phone" placeholder={t("contact.phonePlaceholder")} dir="ltr" required className="h-12 rounded-xl" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">{t("contact.emailLabel")} *</Label>
                        <Input id="email" name="email" type="email" placeholder="example@email.com" dir="ltr" required className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject">{t("contact.subjectLabel")} *</Label>
                        <Input id="subject" name="subject" placeholder={t("contact.subjectPlaceholder")} required className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">{t("contact.messageLabel")} *</Label>
                        <Textarea id="message" name="message" placeholder={t("contact.messagePlaceholder")} required rows={5} className="rounded-xl resize-none" />
                      </div>
                      <Button type="submit" size="lg" className="w-full h-14 rounded-full text-lg font-bold gap-2" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            {t("contact.sending")}
                          </span>
                        ) : (
                          <><Send className="w-5 h-5" /> {t("contact.sendBtn")}</>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="border-t relative overflow-hidden" style={{ height: "380px" }}>
        {settings?.mapLat && settings?.mapLng ? (
          <iframe
            key={`${settings.mapLat}-${settings.mapLng}`}
            title={t("contact.mapCity")}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${(parseFloat(settings.mapLng) - 0.01).toFixed(6)},${(parseFloat(settings.mapLat) - 0.01).toFixed(6)},${(parseFloat(settings.mapLng) + 0.01).toFixed(6)},${(parseFloat(settings.mapLat) + 0.01).toFixed(6)}&layer=mapnik&marker=${settings.mapLat},${settings.mapLng}`}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 bg-muted flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <MapPin className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-foreground mb-1">{t("contact.mapCity")}</p>
              <p className="text-muted-foreground text-sm">{t("contact.mapSoon")}</p>
            </div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
          </div>
        )}
      </section>
    </div>
  );
}
