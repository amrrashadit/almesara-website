import { Link } from "wouter";
import { motion } from "framer-motion";
import { Home, ArrowRight, ArrowLeft, Search, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFound() {
  const { lang } = useLanguage();
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  const quickLinks = [
    { href: "/services", label: lang === "ar" ? "خدماتنا" : "Our Services" },
    { href: "/portfolio", label: lang === "ar" ? "معرض الأعمال" : "Portfolio" },
    { href: "/quote", label: lang === "ar" ? "طلب عرض سعر" : "Request Quote" },
    { href: "/contact", label: lang === "ar" ? "تواصل معنا" : "Contact Us" },
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background px-4" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="max-w-2xl w-full text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative inline-block mb-8">
            <span className="text-[9rem] md:text-[12rem] font-extrabold text-primary/10 select-none leading-none">
              404
            </span>
            <div className="absolute inset-0 flex items-center justify-center">
              <Search className="w-16 h-16 md:w-20 md:h-20 text-primary/40" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
            {lang === "ar" ? "عذراً، الصفحة غير موجودة!" : "Page Not Found!"}
          </h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed">
            {lang === "ar"
              ? "يبدو أن الصفحة التي تبحث عنها غير موجودة أو تم نقلها. تفضل باستخدام الروابط أدناه."
              : "The page you're looking for doesn't exist or has been moved. Use the links below to find what you need."}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button asChild size="lg" className="rounded-full px-8 gap-2">
              <Link href="/">
                <Home className="w-5 h-5" />
                {lang === "ar" ? "الصفحة الرئيسية" : "Go Home"}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-8 gap-2">
              <Link href="/contact">
                <Phone className="w-5 h-5" />
                {lang === "ar" ? "تواصل معنا" : "Contact Us"}
              </Link>
            </Button>
          </div>

          <div className="border-t pt-8">
            <p className="text-sm text-muted-foreground mb-5 font-medium">
              {lang === "ar" ? "أو تصفح الصفحات التالية:" : "Or browse these pages:"}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {quickLinks.map((link) => (
                <Button key={link.href} asChild variant="secondary" size="sm" className="rounded-full gap-1.5">
                  <Link href={link.href}>
                    {link.label} <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
