import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Play, Images, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useListPortfolio, getListPortfolioQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { Link } from "wouter";

type PortfolioItem = {
  id: number;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  imageUrl: string;
  category: string;
  categoryEn: string;
  subcategory: string;
  subcategoryEn: string;
  mediaType: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
};

const ALL_FILTER = "__all__";

export default function Portfolio() {
  const { t, lang } = useLanguage();
  const { data: items = [] } = useListPortfolio({ query: { queryKey: getListPortfolioQueryKey() } });

  const [activeCategory, setActiveCategory] = useState<string>(ALL_FILTER);
  const [activeSubcategory, setActiveSubcategory] = useState<string>(ALL_FILTER);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);
  const PAGE_SIZE = 12;

  const allLabel = t("portfolio.allFilter");

  useSEO({
    titleAr: "معرض أعمالنا",
    titleEn: "Our Portfolio",
    descriptionAr: "معرض مشاريع مؤسسة شبكة المسرة — صور وفيديوهات مشاريع كاميرات المراقبة، أنظمة الأمن، الشبكات، وغرف السيرفر في الرياض.",
    descriptionEn: "Al-Masara Network portfolio — photos and videos of CCTV, security systems, networking, and server room projects in Riyadh.",
    keywords: "معرض أعمال كاميرات مراقبة, مشاريع أمن الرياض, portfolio CCTV Riyadh",
    canonical: "https://almsara.com/portfolio",
    lang,
  });

  const ArrowIcon = lang === "ar" ? ArrowRight : ArrowLeft;

  const uniqueCategories = Array.from(new Set(
    (items as PortfolioItem[]).map((i) => i.category).filter(Boolean)
  ));

  const getCatLabel = (cat: string) => {
    if (lang === "ar") return cat;
    const match = (items as PortfolioItem[]).find((i) => i.category === cat);
    return match?.categoryEn || cat;
  };

  const getSubcatLabel = (sub: string, parentCat: string) => {
    if (lang === "ar") return sub;
    const match = (items as PortfolioItem[]).find((i) => i.category === parentCat && i.subcategory === sub);
    return match?.subcategoryEn || sub;
  };

  const subcategories = activeCategory === ALL_FILTER
    ? []
    : Array.from(new Set(
        (items as PortfolioItem[])
          .filter((i) => i.category === activeCategory)
          .map((i) => i.subcategory)
          .filter(Boolean)
      ));

  const filtered = (items as PortfolioItem[]).filter((item) => {
    if (activeCategory !== ALL_FILTER && item.category !== activeCategory) return false;
    if (activeSubcategory !== ALL_FILTER && item.subcategory !== activeSubcategory) return false;
    return true;
  });

  const openLightbox = (idx: number) => setLightboxIndex(idx);
  const closeLightbox = () => setLightboxIndex(null);
  const prev = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length);
  }, [lightboxIndex, filtered.length]);
  const next = useCallback(() => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % filtered.length);
  }, [lightboxIndex, filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") lang === "ar" ? next() : prev();
      if (e.key === "ArrowRight") lang === "ar" ? prev() : next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxIndex, prev, next, lang]);

  useEffect(() => {
    setActiveSubcategory(ALL_FILTER);
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeSubcategory]);

  const currentItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;
  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="flex flex-col w-full min-h-screen">
      {/* Header */}
      <section className="bg-secondary py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-secondary/80" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white/70 hover:text-white mb-6 gap-2">
                <ArrowIcon className="w-4 h-4" />
                {lang === "ar" ? "الرئيسية" : "Home"}
              </Button>
            </Link>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Images className="w-5 h-5 text-white" />
              </div>
              <span className="text-primary font-semibold text-sm uppercase tracking-widest">
                {lang === "ar" ? "معرض أعمالنا" : "Our Portfolio"}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              {lang === "ar" ? "مشاريعنا بالصور والفيديو" : "Projects in Photos & Videos"}
            </h1>
            <p className="text-white/70 text-lg max-w-2xl">
              {lang === "ar"
                ? "استعرض مشاريعنا المنفذة في مجال الأنظمة الأمنية والشبكات وتقنية المعلومات"
                : "Browse our completed projects in security systems, networking, and IT"}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Category Filter */}
      {uniqueCategories.length > 0 && (
        <section className="bg-background border-b border-border sticky top-0 z-30 shadow-sm">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide" role="group" aria-label={lang === "ar" ? "تصفية حسب الفئة" : "Filter by category"}>
              <button
                onClick={() => setActiveCategory(ALL_FILTER)}
                aria-pressed={activeCategory === ALL_FILTER}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === ALL_FILTER
                    ? "bg-primary text-white shadow-md"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {allLabel}
              </button>
              {uniqueCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={activeCategory === cat}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat
                      ? "bg-primary text-white shadow-md"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {getCatLabel(cat)}
                </button>
              ))}
            </div>
            {subcategories.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide" role="group" aria-label={lang === "ar" ? "تصفية حسب الفئة الفرعية" : "Filter by subcategory"}>
                <button
                  onClick={() => setActiveSubcategory(ALL_FILTER)}
                  aria-pressed={activeSubcategory === ALL_FILTER}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    activeSubcategory === ALL_FILTER
                      ? "border-primary text-primary bg-primary/10"
                      : "border-border text-muted-foreground hover:border-primary/50"
                  }`}
                >
                  {allLabel}
                </button>
                {subcategories.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setActiveSubcategory(sub)}
                    aria-pressed={activeSubcategory === sub}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                      activeSubcategory === sub
                        ? "border-primary text-primary bg-primary/10"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {getSubcatLabel(sub, activeCategory)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Grid */}
      <section className="py-10 flex-1 bg-muted/20">
        <div className="container mx-auto px-4">
          {filtered.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">
              <Images className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">{lang === "ar" ? "لا توجد عناصر في هذه الفئة" : "No items in this category"}</p>
            </div>
          ) : (
            <motion.div
              layout
              className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3"
            >
              {visibleItems.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: (idx % PAGE_SIZE) * 0.03 }}
                  role="button"
                  tabIndex={0}
                  aria-label={lang === "ar"
                    ? (item.titleAr || item.titleEn || (item.mediaType === "video" ? "فيديو" : "صورة"))
                    : (item.titleEn || item.titleAr || (item.mediaType === "video" ? "Video" : "Image"))}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(filtered.indexOf(item)); } }}
                  className="break-inside-avoid cursor-pointer group relative overflow-hidden rounded-xl shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  onClick={() => openLightbox(filtered.indexOf(item))}
                >
                  {item.mediaType === "video" ? (
                    <div className="relative bg-secondary">
                      <video
                        src={item.imageUrl}
                        className="w-full object-cover"
                        muted
                        playsInline
                        preload="metadata"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/30 transition-colors">
                        <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center shadow-xl">
                          <Play className="w-6 h-6 text-primary fill-primary ml-1" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={lang === "ar" ? (item.titleAr || item.titleEn) : (item.titleEn || item.titleAr)}
                      className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {(item.titleAr || item.titleEn || item.category) && (
                    <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      {item.category && (
                        <span className="text-xs text-primary font-medium bg-black/60 px-2 py-0.5 rounded-full">
                          {item.category}{item.subcategory ? ` · ${item.subcategory}` : ""}
                        </span>
                      )}
                      {(item.titleAr || item.titleEn) && (
                        <p className="text-white text-sm font-bold mt-1 line-clamp-1">
                          {lang === "ar" ? (item.titleAr || item.titleEn) : (item.titleEn || item.titleAr)}
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Counter + Load More */}
          {filtered.length > 0 && (
            <div className="mt-10 flex flex-col items-center gap-4">
              <p className="text-sm text-muted-foreground">
                {lang === "ar"
                  ? `عرض ${visibleItems.length} من ${filtered.length}`
                  : `Showing ${visibleItems.length} of ${filtered.length}`}
              </p>
              {hasMore && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="border-primary text-primary hover:bg-primary hover:text-white px-10 transition-all"
                >
                  {lang === "ar" ? "عرض المزيد" : "Load More"}
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && currentItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lang === "ar"
              ? (currentItem.titleAr || currentItem.titleEn || "عرض الصورة")
              : (currentItem.titleEn || currentItem.titleAr || "View image")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col"
            onClick={closeLightbox}
          >
            {/* Top bar */}
            <div className="flex items-center justify-between px-4 py-3 z-10" onClick={(e) => e.stopPropagation()}>
              <div className="text-white">
                {currentItem.category && (
                  <span className="text-xs text-primary font-medium">
                    {currentItem.category}{currentItem.subcategory ? ` · ${currentItem.subcategory}` : ""}
                  </span>
                )}
                {(currentItem.titleAr || currentItem.titleEn) && (
                  <p className="text-sm font-bold mt-0.5" id="lightbox-title">
                    {lang === "ar" ? (currentItem.titleAr || currentItem.titleEn) : (currentItem.titleEn || currentItem.titleAr)}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white/50 text-sm" aria-live="polite" aria-atomic="true">
                  {lightboxIndex + 1} / {filtered.length}
                </span>
                <button
                  onClick={closeLightbox}
                  aria-label={lang === "ar" ? "إغلاق العرض" : "Close lightbox"}
                  className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X className="w-5 h-5 text-white" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Media */}
            <div className="flex-1 flex items-center justify-center px-4 pb-4 relative" onClick={(e) => e.stopPropagation()}>
              {/* Prev */}
              <button
                onClick={prev}
                aria-label={lang === "ar" ? "السابق" : "Previous"}
                className="absolute right-2 md:right-4 z-10 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="w-6 h-6 text-white" aria-hidden="true" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                  className="w-full max-w-5xl max-h-full flex items-center justify-center"
                >
                  {currentItem.mediaType === "video" ? (
                    <video
                      src={currentItem.imageUrl}
                      controls
                      autoPlay
                      className="max-h-[75vh] max-w-full rounded-xl shadow-2xl"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <img
                      src={currentItem.imageUrl}
                      alt={lang === "ar" ? (currentItem.titleAr || currentItem.titleEn) : (currentItem.titleEn || currentItem.titleAr)}
                      className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl"
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Next */}
              <button
                onClick={next}
                aria-label={lang === "ar" ? "التالي" : "Next"}
                className="absolute left-2 md:left-4 z-10 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="w-6 h-6 text-white" aria-hidden="true" />
              </button>
            </div>

            {/* Description */}
            {(currentItem.descriptionAr || currentItem.titleEn) && (
              <div className="px-4 pb-4 text-center" onClick={(e) => e.stopPropagation()}>
                <p className="text-white/70 text-sm max-w-2xl mx-auto">
                  {lang === "ar" ? currentItem.descriptionAr : (currentItem.titleEn || currentItem.descriptionAr)}
                </p>
              </div>
            )}

            {/* Thumbnails strip */}
            {filtered.length > 1 && (
              <div className="px-4 pb-4 overflow-x-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex gap-2 justify-center">
                  {filtered.map((item, idx) => (
                    <button
                      key={item.id}
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={lang === "ar"
                        ? (item.titleAr || item.titleEn || `عنصر ${idx + 1}`)
                        : (item.titleEn || item.titleAr || `Item ${idx + 1}`)}
                      aria-current={idx === lightboxIndex ? "true" : undefined}
                      className={`flex-shrink-0 w-14 h-10 rounded-lg overflow-hidden border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        idx === lightboxIndex ? "border-primary scale-110" : "border-transparent opacity-50 hover:opacity-80"
                      }`}
                    >
                      {item.mediaType === "video" ? (
                        <div className="w-full h-full bg-secondary flex items-center justify-center">
                          <Play className="w-3 h-3 text-white fill-white" aria-hidden="true" />
                        </div>
                      ) : (
                        <img src={item.imageUrl} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
