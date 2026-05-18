import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, Briefcase, Upload, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import {
  useSubmitJobApplication,
  useListJobTypes,
  getListJobTypesQueryKey,
  useListExperienceLevels,
  getListExperienceLevelsQueryKey,
} from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";

export default function Careers() {
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvUploading, setCvUploading] = useState(false);
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t, lang } = useLanguage();

  useSEO({
    titleAr: "انضم إلى فريقنا — التوظيف",
    titleEn: "Join Our Team — Careers",
    descriptionAr: "وظائف مؤسسة شبكة المسرة بالرياض — نبحث عن مهندسين ومتخصصين في تقنية المعلومات والأنظمة الأمنية. قدّم طلبك الآن.",
    descriptionEn: "Careers at Al-Masara Network EST in Riyadh — we are looking for IT engineers and security systems specialists. Apply now.",
    keywords: "وظائف تقنية المعلومات الرياض, وظائف أنظمة أمن, IT jobs Riyadh, security engineer Saudi Arabia",
    canonical: "https://almsara.com/careers",
    lang,
  });

  const { data: jobTypes, isLoading: loadingJobTypes } = useListJobTypes({
    query: { queryKey: getListJobTypesQueryKey() },
  });

  const { data: experienceLevels, isLoading: loadingExperience } = useListExperienceLevels({
    query: { queryKey: getListExperienceLevelsQueryKey() },
  });

  const careersFormSchema = z.object({
    fullName: z.string().min(2, { message: t("careers.fullNameError") }),
    phone: z.string().min(8, { message: t("careers.phoneError") }),
    email: z.string().email({ message: t("careers.emailError") }),
    position: z.string().min(1, { message: t("careers.positionError") }),
    experience: z.string().min(1, { message: t("careers.experienceError") }),
    coverLetter: z.string().min(20, { message: t("careers.coverLetterError") }),
  });

  type CareersFormValues = z.infer<typeof careersFormSchema>;

  const submitApp = useSubmitJobApplication();
  const submitAppMutateRef = useRef(submitApp.mutate);
  submitAppMutateRef.current = submitApp.mutate;

  const form = useForm<CareersFormValues>({
    resolver: zodResolver(careersFormSchema),
    defaultValues: { fullName: "", phone: "", email: "", position: "", experience: "", coverLetter: "" },
  });

  const handleCvChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast({ variant: "destructive", title: lang === "ar" ? "خطأ" : "Error", description: lang === "ar" ? "يرجى رفع ملف PDF فقط" : "Please upload a PDF file only" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ variant: "destructive", title: lang === "ar" ? "خطأ" : "Error", description: lang === "ar" ? "حجم الملف يجب أن يكون أقل من 10 ميجابايت" : "File size must be less than 10 MB" });
      return;
    }
    setCvFile(file);
    setCvUploading(true);
    try {
      const applicantName = form.getValues("fullName");
      const urlRes = await fetch("/api/cv/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: applicantName }),
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json() as { uploadURL: string; objectPath: string };
      const putRes = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": "application/pdf" },
        body: file,
      });
      if (!putRes.ok) throw new Error("Upload to storage failed");
      setCvUrl(objectPath);
    } catch {
      toast({ variant: "destructive", title: lang === "ar" ? "خطأ" : "Error", description: lang === "ar" ? "فشل رفع السيرة الذاتية، حاول مرة أخرى" : "CV upload failed, please try again" });
      setCvFile(null);
    } finally {
      setCvUploading(false);
    }
  };

  const removeCv = () => {
    setCvFile(null);
    setCvUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = (data: CareersFormValues) => {
    if (!cvUrl) {
      toast({ variant: "destructive", title: lang === "ar" ? "السيرة الذاتية مطلوبة" : "CV Required", description: lang === "ar" ? "يرجى رفع السيرة الذاتية بصيغة PDF قبل إرسال الطلب" : "Please upload your CV as a PDF before submitting" });
      return;
    }
    submitAppMutateRef.current({ data: { ...data, cvUrl } }, {
      onSuccess: () => {
        setIsSuccess(true);
        form.reset();
        setCvFile(null);
        setCvUrl(null);
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        toast({ title: t("careers.toastTitle"), description: t("careers.toastDesc") });
        setTimeout(() => setIsSuccess(false), 8000);
      },
      onError: () => {
        toast({ variant: "destructive", title: t("careers.errorTitle"), description: t("careers.errorDesc") });
      },
    });
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/10">
      {/* Header */}
      <section className="bg-secondary text-secondary-foreground py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1552664730-d307ca884978?q=60&w=1200&fm=webp&auto=format&fit=crop')] opacity-10 bg-cover bg-center" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm mb-6 text-white">
              <Briefcase className="w-4 h-4 mx-1.5" />
              {t("careers.badge")}
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-white">{t("careers.title")}</h1>
            <p className="text-lg md:text-xl text-white/80 leading-relaxed">{t("careers.desc")}</p>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-16 flex-1">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-card rounded-2xl shadow-xl border border-border p-6 md:p-10"
            >
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  >
                    <CheckCircle2 className="w-24 h-24 text-green-500 mb-6" />
                  </motion.div>
                  <h3 className="text-3xl font-bold text-foreground mb-4">{t("careers.successTitle")}</h3>
                  <p className="text-muted-foreground text-lg mb-8 max-w-lg">{t("careers.successDesc")}</p>
                  <Button variant="outline" onClick={() => setIsSuccess(false)} className="rounded-full px-8">
                    {t("careers.anotherBtn")}
                  </Button>
                </div>
              ) : (
                <>
                  <div className="mb-8 border-b pb-8">
                    <h2 className="text-2xl font-bold mb-2">{t("careers.formTitle")}</h2>
                    <p className="text-muted-foreground">{t("careers.formDesc")}</p>
                  </div>

                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-base font-bold">{t("careers.fullName")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                              <FormControl>
                                <Input placeholder={t("careers.fullNamePlaceholder")} className="h-12 bg-muted/30" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-base font-bold">{t("careers.email")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="example@domain.com" dir="ltr" className="h-12 text-right bg-muted/30" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-base font-bold">{t("careers.phone")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                              <FormControl>
                                <Input placeholder="05xxxxxxxx" dir="ltr" className="h-12 bg-muted/30" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="position"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-base font-bold">{t("careers.position")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-12 bg-muted/30">
                                    {loadingJobTypes ? (
                                      <span className="flex items-center gap-2 text-muted-foreground">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        جاري التحميل...
                                      </span>
                                    ) : (
                                      <SelectValue placeholder={t("careers.positionPlaceholder")} />
                                    )}
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="max-h-[50vh] overflow-y-auto">
                                  {jobTypes && jobTypes.length > 0 ? (
                                    jobTypes.map((jt) => (
                                      <SelectItem key={jt.id} value={jt.nameAr}>
                                        <span>{lang === "ar" ? jt.nameAr : (jt.nameEn || jt.nameAr)}</span>
                                        <span className="text-muted-foreground text-xs mr-2" dir={lang === "ar" ? "ltr" : "rtl"}>· {lang === "ar" ? jt.nameEn : jt.nameAr}</span>
                                      </SelectItem>
                                    ))
                                  ) : (
                                    <div className="px-4 py-3 text-sm text-muted-foreground text-center">
                                      لا توجد وظائف متاحة حالياً
                                    </div>
                                  )}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="experience"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-bold">{t("careers.experience")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-12 bg-muted/30">
                                  {loadingExperience ? (
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                      جاري التحميل...
                                    </span>
                                  ) : (
                                    <SelectValue placeholder={t("careers.experiencePlaceholder")} />
                                  )}
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-[50vh] overflow-y-auto">
                                {experienceLevels && experienceLevels.length > 0 ? (
                                  experienceLevels.map((el) => (
                                    <SelectItem key={el.id} value={el.nameAr}>
                                      <span>{lang === "ar" ? el.nameAr : (el.nameEn || el.nameAr)}</span>
                                      <span className="text-muted-foreground text-xs mr-2" dir={lang === "ar" ? "ltr" : "rtl"}>· {lang === "ar" ? el.nameEn : el.nameAr}</span>
                                    </SelectItem>
                                  ))
                                ) : (
                                  <div className="px-4 py-3 text-sm text-muted-foreground text-center">
                                    لا توجد خيارات متاحة حالياً
                                  </div>
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="coverLetter"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-bold">{t("careers.coverLetter")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder={t("careers.coverLetterPlaceholder")}
                                className="min-h-[200px] resize-none bg-muted/30 text-base p-4 leading-relaxed"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* CV Upload */}
                      <div className="space-y-2">
                        <p className="text-base font-bold" id="cv-section-label">
                          {lang === "ar" ? "السيرة الذاتية (PDF)" : "CV / Resume (PDF)"} <span className="text-destructive" aria-hidden="true">*</span>
                          <span className="sr-only">{lang === "ar" ? "(مطلوب)" : "(required)"}</span>
                        </p>
                        {cvFile ? (
                          <div className={`flex items-center gap-3 p-4 rounded-xl border ${cvUploading ? "border-border bg-muted/20" : cvUrl ? "border-green-300 bg-green-50 dark:bg-green-950/20 dark:border-green-800" : "border-destructive/40 bg-destructive/5"}`}>
                            {cvUploading ? (
                              <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
                            ) : (
                              <FileText className={`w-5 h-5 flex-shrink-0 ${cvUrl ? "text-green-600" : "text-destructive"}`} />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{cvFile.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {cvUploading
                                  ? (lang === "ar" ? "جاري الرفع..." : "Uploading...")
                                  : cvUrl
                                    ? (lang === "ar" ? "تم الرفع بنجاح ✓" : "Uploaded successfully ✓")
                                    : (lang === "ar" ? "فشل الرفع" : "Upload failed")}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={removeCv}
                              aria-label={lang === "ar" ? "حذف الملف المرفوع" : "Remove uploaded file"}
                              className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <label
                            htmlFor="cv-upload"
                            className="flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/40 transition-all cursor-pointer group"
                          >
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                              <Upload className="w-6 h-6 text-primary" />
                            </div>
                            <div className="text-center">
                              <p className="font-semibold text-sm">{lang === "ar" ? "اضغط لرفع السيرة الذاتية" : "Click to upload your CV"}</p>
                              <p className="text-xs text-muted-foreground mt-1">{lang === "ar" ? "PDF فقط · حد أقصى 10 ميجابايت" : "PDF only · Max 10 MB"}</p>
                            </div>
                          </label>
                        )}
                        <input
                          id="cv-upload"
                          ref={fileInputRef}
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={handleCvChange}
                        />
                      </div>

                      <div className="pt-6">
                        <Button
                          type="submit"
                          size="lg"
                          className="w-full h-14 text-lg font-bold rounded-full"
                          disabled={submitApp.isPending || cvUploading}
                        >
                          {submitApp.isPending ? (
                            <><Loader2 className="mx-2 h-5 w-5 animate-spin" />{t("careers.sending")}</>
                          ) : (
                            t("careers.submitBtn")
                          )}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
