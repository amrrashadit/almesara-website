import { Link, useLocation } from "wouter";
import { Menu, X, Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useGetSettings } from "@workspace/api-client-react";

function IconX({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.91-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117Z"/>
    </svg>
  );
}
function IconLinkedIn({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}
function IconInstagram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
    </svg>
  );
}
function IconFacebook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}
function IconYouTube({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  );
}
function IconSnapchat({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.017 0C8.396 0 5.437 2.938 5.437 6.566c0 .313.024.62.066.921-.18-.027-.358-.044-.538-.044-1.13 0-1.982.533-1.982 1.38 0 .697.559 1.094 1.271 1.34-.126.353-.222.736-.222 1.046 0 .092.007.183.017.274-.665.152-1.293.499-1.293 1.15 0 .561.437.975 1.039 1.196-.037.147-.058.296-.058.449 0 1.293 1.252 2.283 3.19 2.688.047.011.095.022.143.035-.109.264-.418.536-.996.709-.395.116-.855.196-1.365.232-.254.018-.527.127-.527.52 0 .398.38.621.814.621.15 0 .313-.017.483-.051.413-.083.771-.125 1.07-.125.279 0 .514.034.727.102.481.15 1.014.617 2.004.617.978 0 1.512-.461 1.991-.611.215-.069.447-.104.728-.104.298 0 .656.042 1.067.125.169.034.332.051.483.051.434 0 .814-.223.814-.621 0-.393-.273-.502-.527-.52-.51-.036-.97-.116-1.365-.232-.577-.173-.887-.445-.995-.709.048-.013.096-.024.143-.035 1.938-.405 3.19-1.395 3.19-2.688 0-.153-.021-.302-.058-.449.602-.221 1.039-.635 1.039-1.196 0-.651-.628-.998-1.293-1.15.01-.091.017-.182.017-.274 0-.31-.096-.693-.222-1.046.712-.246 1.271-.643 1.271-1.34 0-.847-.853-1.38-1.982-1.38-.18 0-.358.017-.538.044.042-.301.066-.608.066-.921C18.566 2.938 15.628 0 12.017 0z"/>
    </svg>
  );
}
function IconTikTok({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
    </svg>
  );
}

type SocialSettings = {
  twitter?: string; linkedin?: string; instagram?: string;
  facebook?: string; youtube?: string; snapchat?: string; tiktok?: string;
};

const SOCIAL_BRAND_COLORS: Record<string, string> = {
  twitter:   "#000000",
  instagram: "#E1306C",
  facebook:  "#1877F2",
  linkedin:  "#0A66C2",
  youtube:   "#FF0000",
  snapchat:  "#FFCA28",
  tiktok:    "#010101",
};

function SocialIcons({ settings, size = "sm" }: { settings: SocialSettings; size?: "sm" | "md" }) {
  const iconClass = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  const items = [
    { key: "twitter" as const,   Icon: IconX,         label: "X (Twitter)" },
    { key: "instagram" as const, Icon: IconInstagram,  label: "Instagram" },
    { key: "facebook" as const,  Icon: IconFacebook,   label: "Facebook" },
    { key: "linkedin" as const,  Icon: IconLinkedIn,   label: "LinkedIn" },
    { key: "youtube" as const,   Icon: IconYouTube,    label: "YouTube" },
    { key: "snapchat" as const,  Icon: IconSnapchat,   label: "Snapchat" },
    { key: "tiktok" as const,    Icon: IconTikTok,     label: "TikTok" },
  ].filter(({ key }) => !!settings[key]);

  if (items.length === 0) return null;
  return (
    <div className="flex items-center gap-2">
      {items.map(({ key, Icon, label }) => (
        <a
          key={key}
          href={settings[key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          style={{ color: SOCIAL_BRAND_COLORS[key] }}
          className="opacity-80 hover:opacity-100 hover:scale-110 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
        >
          <Icon className={iconClass} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { lang, toggleLang, t, dir } = useLanguage();
  const { data: settings } = useGetSettings();
  const footerPhone = settings?.phone ?? "0581213137";
  const footerEmail = settings?.email ?? "amr@almsara.com";
  const footerAddress = lang === "ar"
    ? (settings?.address ?? "الرياض، المملكة العربية السعودية")
    : (settings?.addressEn || settings?.address || "Riyadh, Saudi Arabia");

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/services", label: t("nav.services") },
    { href: "/portfolio", label: lang === "ar" ? "معرض الأعمال" : "Portfolio" },
    { href: "/quote", label: t("nav.quote") },
    { href: "/careers", label: t("nav.careers") },
    { href: "/clients", label: lang === "ar" ? "عملاؤنا" : "Clients" },
    { href: "/contact", label: t("nav.contact") },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground" dir={dir}>
      {/* Skip navigation — visible only on keyboard focus */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[100] focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold focus:shadow-lg"
      >
        {lang === "ar" ? "تخطى إلى المحتوى الرئيسي" : "Skip to main content"}
      </a>

      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-3 sm:px-4 h-16 flex items-center justify-between">
          <Link href="/" aria-label={lang === "ar" ? "الصفحة الرئيسية — مؤسسة شبكة المسرة" : "Home — Al-Masara Network EST"} className="flex items-center gap-1.5 group flex-shrink-0">
            <img
              src="/logo.webp"
              onError={(e) => { (e.target as HTMLImageElement).src = "/logo.png"; }}
              alt="شبكة المسرة"
              className="block w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain flex-shrink-0"
              width="48"
              height="48"
              fetchPriority="high"
            />
            <span className="hidden sm:block text-base font-bold tracking-tight text-foreground leading-tight">
              {lang === "ar" ? (
                <><span className="block text-sm">مؤسسة</span><span className="block text-primary">شبكة المسرة</span></>
              ) : (
                <><span className="block text-xs text-muted-foreground">Al-Masara</span><span className="block text-primary text-sm">Network. EST</span></>
              )}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6" aria-label={lang === "ar" ? "القائمة الرئيسية" : "Main navigation"}>
            <ul className="flex items-center gap-5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      location === link.href ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild size="sm" className="rounded-full px-5">
              <Link href="/quote">{t("nav.quoteBtn")}</Link>
            </Button>
            {/* Social Media Icons */}
            {settings && <SocialIcons settings={settings} size="sm" />}
            {/* Language Toggle */}
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
              aria-label={lang === "ar" ? "Switch to English" : "التبديل للعربية"}
              title={lang === "ar" ? "Switch to English" : "التبديل للعربية"}
            >
              {lang === "ar" ? "EN" : "ع"}
            </button>
          </nav>

          {/* Mobile right side */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleLang}
              aria-label={lang === "ar" ? "Switch to English" : "التبديل للعربية"}
              className="flex items-center rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              {lang === "ar" ? "EN" : "ع"}
            </button>
            <button
              className="p-2 text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen
                ? (lang === "ar" ? "إغلاق القائمة" : "Close menu")
                : (lang === "ar" ? "فتح القائمة" : "Open menu")}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id="mobile-nav-menu"
              role="navigation"
              aria-label={lang === "ar" ? "قائمة الجوال" : "Mobile navigation"}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t overflow-hidden bg-background"
            >
              <ul className="px-4 py-4 space-y-4 flex flex-col">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`block text-base font-medium transition-colors ${
                        location === link.href ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li className="pt-2">
                  <Button asChild className="w-full">
                    <Link href="/quote" onClick={() => setIsMobileMenuOpen(false)}>
                      {t("nav.quoteBtn")}
                    </Link>
                  </Button>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content" className="flex-1 flex flex-col" tabIndex={-1}>{children}</main>

      {/* WhatsApp Floating Button */}
      {(() => {
        const waNumber = settings?.whatsapp ?? "966581213137";
        const waMsg = encodeURIComponent("مرحباً، أود الاستفسار عن خدماتكم");
        const isAr = lang === "ar";
        return (
          <div className={`fixed bottom-6 z-50 ${isAr ? "left-6" : "right-6"}`}>
            <div className="relative group/wa flex items-end gap-3">
              {/* Tooltip */}
              <div className={`
                absolute bottom-full mb-3 w-60
                opacity-0 pointer-events-none translate-y-2
                group-hover/wa:opacity-100 group-hover/wa:pointer-events-auto group-hover/wa:translate-y-0
                transition-all duration-300 ease-out
                ${isAr ? "left-0" : "right-0"}
              `}>
                <div className="bg-white rounded-2xl shadow-2xl shadow-black/20 overflow-hidden border border-[#25D366]/20">
                  {/* Green header */}
                  <div className="bg-gradient-to-l from-[#25D366] to-[#128C7E] px-4 py-3 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm leading-tight">
                        {isAr ? "مؤسسة شبكة المسرة" : "Al-Masara Network"}
                      </p>
                      <p className="text-white/80 text-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-300 inline-block animate-pulse" />
                        {isAr ? "متاحون الآن" : "Online now"}
                      </p>
                    </div>
                  </div>

                  {/* Message bubble */}
                  <div className="px-4 py-3 bg-[#ECE5DD]">
                    <div className={`bg-white rounded-xl rounded-${isAr ? "tl" : "tr"}-sm px-3 py-2 shadow-sm max-w-[90%] ${isAr ? "mr-auto" : "ml-auto"}`}>
                      <p className="text-gray-800 text-sm leading-relaxed">
                        {isAr
                          ? "👋 مرحباً! كيف يمكننا مساعدتك اليوم؟"
                          : "👋 Hi! How can we help you today?"}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-1 text-end">
                        {isAr ? "نرد خلال دقائق ⚡" : "Reply in minutes ⚡"}
                      </p>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="px-4 py-3 bg-white">
                    <p className="text-center text-xs text-gray-500">
                      {isAr ? "ابدأ المحادثة الآن" : "Start chatting now"}
                    </p>
                  </div>
                </div>

                {/* Arrow */}
                <div className={`absolute -bottom-1.5 ${isAr ? "left-5" : "right-5"} w-3 h-3 bg-white border-b border-r border-[#25D366]/20 rotate-45 shadow-sm`} />
              </div>

              {/* WhatsApp Button */}
              <button
                type="button"
                onClick={() => window.open(`https://wa.me/${waNumber}?text=${waMsg}`, "_blank", "noopener,noreferrer")}
                aria-label={isAr ? "تواصل معنا عبر واتساب" : "Contact us on WhatsApp"}
                className="relative w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl shadow-[#25D366]/40 hover:scale-110 hover:shadow-[#25D366]/60 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#25D366]"
              >
                {/* Pulse ring */}
                <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-25" />
                <MessageCircle className="relative w-7 h-7" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })()}

      <footer className="bg-secondary text-secondary-foreground mt-auto py-12 border-t border-secondary-border">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <picture>
                <source srcSet="/logo.webp" type="image/webp" />
                <img src="/logo.png" alt="شبكة المسرة" className="w-12 h-12 object-contain" width="48" height="48" loading="lazy" />
              </picture>
              <span className="text-xl font-bold tracking-tight">{t("footer.companyName")}</span>
            </Link>
            <p className="text-secondary-foreground/80 text-sm leading-relaxed max-w-xs">
              {t("footer.about")}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">{t("footer.quickLinks")}</h3>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-secondary-foreground/80 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">{t("footer.contactUs")}</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-secondary-foreground/80">
                <MapPin className="w-5 h-5 shrink-0 text-primary" />
                <span>{footerAddress}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Phone className="w-5 h-5 shrink-0 text-primary" />
                <a href={`tel:${footerPhone}`} dir="ltr" className="hover:text-white transition-colors">{footerPhone}</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Mail className="w-5 h-5 shrink-0 text-primary" />
                <a href={`mailto:${footerEmail}`} className="hover:text-white transition-colors">{footerEmail}</a>
              </li>
            </ul>
            {/* Social media icons */}
            {settings && (
              <div className="mt-5">
                <SocialIcons settings={settings} size="md" />
              </div>
            )}
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-secondary-foreground/10 text-center text-sm text-secondary-foreground/60 space-y-2">
          {(settings?.crNumber || settings?.vatNumber) && (
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-secondary-foreground/50">
              {settings?.crNumber && (
                <span>{lang === "ar" ? "السجل التجاري:" : "CR No:"} <span dir="ltr" className="font-medium text-secondary-foreground/70">{settings.crNumber}</span></span>
              )}
              {settings?.vatNumber && (
                <span>{lang === "ar" ? "الرقم الضريبي:" : "VAT No:"} <span dir="ltr" className="font-medium text-secondary-foreground/70">{settings.vatNumber}</span></span>
              )}
            </div>
          )}
          <div>{t("footer.rights")} &copy; {new Date().getFullYear()} {t("footer.companyName")}</div>
        </div>
      </footer>
    </div>
  );
}
