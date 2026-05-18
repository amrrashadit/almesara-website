import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useListServices, getListServicesQueryKey, useSubmitQuoteRequest } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { useQuoteFAQSchema } from "@/hooks/useStructuredData";

export default function Quote() {
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);
  const { data: services } = useListServices({ query: { queryKey: getListServicesQueryKey() } });
  const { t, lang } = useLanguage();

  useSEO({
    titleAr: "طلب عرض سعر",
    titleEn: "Request a Quote",
    descriptionAr: "احصل على عرض سعر مجاني من مؤسسة شبكة المسرة لخدمات كاميرات المراقبة وأنظمة الأمن والشبكات وتقنية المعلومات في الرياض.",
    descriptionEn: "Get a free quote from Al-Masara Network EST for CCTV, security systems, networking and IT services in Riyadh, Saudi Arabia.",
    keywords: "عرض سعر كاميرات مراقبة, طلب عرض أمن الرياض, CCTV quote Riyadh, security system price Saudi Arabia",
    canonical: "https://almsara.com/quote",
    lang,
  });
  useQuoteFAQSchema(lang);

  const quoteFormSchema = z.object({
    fullName: z.string().min(2, { message: t("quote.fullNameError") }),
    company: z.string().optional(),
    phone: z.string().min(8, { message: t("quote.phoneError") }),
    email: z.string().email({ message: t("quote.emailError") }),
    serviceType: z.string().min(1, { message: t("quote.serviceTypeError") }),
    message: z.string().min(10, { message: t("quote.messageError") }),
  });

  type QuoteFormValues = z.infer<typeof quoteFormSchema>;

  const submitQuote = useSubmitQuoteRequest();
  const submitQuoteMutateRef = useRef(submitQuote.mutate);
  submitQuoteMutateRef.current = submitQuote.mutate;

  const params = new URLSearchParams(window.location.search);
  const preSelectedService = params.get("service");

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      fullName: "",
      company: "",
      phone: "",
      email: "",
      serviceType: preSelectedService || "",
      message: "",
    },
  });

  const onSubmit = (data: QuoteFormValues) => {
    submitQuoteMutateRef.current({ data }, {
      onSuccess: () => {
        setIsSuccess(true);
        form.reset();
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        toast({ title: t("quote.toastTitle"), description: t("quote.toastDesc") });
        setTimeout(() => setIsSuccess(false), 5000);
      },
      onError: () => {
        toast({ variant: "destructive", title: t("quote.errorTitle"), description: t("quote.errorDesc") });
      },
    });
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-muted/20">
      {/* Header */}
      <section className="bg-primary py-16 md:py-24 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-sm mb-6">
              <Calculator className="w-4 h-4 mx-1.5" />
              {t("quote.badge")}
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6">{t("quote.title")}</h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 leading-relaxed">{t("quote.desc")}</p>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-16 flex-1">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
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
                    <CheckCircle2 className="w-20 h-20 text-green-500 mb-6" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">{t("quote.successTitle")}</h3>
                  <p className="text-muted-foreground text-lg mb-8 max-w-md">{t("quote.successDesc")}</p>
                  <Button variant="outline" onClick={() => setIsSuccess(false)}>
                    {t("quote.anotherBtn")}
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-bold">{t("quote.fullName")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                            <FormControl>
                              <Input placeholder={t("quote.fullNamePlaceholder")} className="h-12 bg-muted/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="company"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-bold">{t("quote.company")}</FormLabel>
                            <FormControl>
                              <Input placeholder={t("quote.companyPlaceholder")} className="h-12 bg-muted/50" {...field} />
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
                            <FormLabel className="text-base font-bold">{t("quote.phone")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                            <FormControl>
                              <Input placeholder="05xxxxxxxx" dir="ltr" className="h-12 bg-muted/50" {...field} />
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
                            <FormLabel className="text-base font-bold">{t("quote.email")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="example@domain.com" dir="ltr" className="h-12 text-right bg-muted/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="serviceType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-bold">{t("quote.serviceType")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-muted/50">
                                <SelectValue placeholder={t("quote.serviceTypePlaceholder")} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {services?.map((service) => (
                                <SelectItem key={service.id} value={service.nameAr}>
                                  {lang === "ar" ? service.nameAr : (service.nameEn || service.nameAr)}
                                </SelectItem>
                              ))}
                              <SelectItem value="أخرى">{t("quote.serviceTypeOther")}</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-bold">{t("quote.message")} <span className="text-destructive" aria-hidden="true">*</span></FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t("quote.messagePlaceholder")}
                              className="min-h-[150px] resize-none bg-muted/50 text-base p-4"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="pt-4">
                      <Button
                        type="submit"
                        size="lg"
                        className="w-full h-14 text-lg font-bold"
                        disabled={submitQuote.isPending}
                      >
                        {submitQuote.isPending ? (
                          <><Loader2 className="mx-2 h-5 w-5 animate-spin" />{t("quote.sending")}</>
                        ) : (
                          t("quote.submitBtn")
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
