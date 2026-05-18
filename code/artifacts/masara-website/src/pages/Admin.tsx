import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LogOut, FileText, Briefcase, Clock, CheckCircle2, XCircle, RefreshCw, Eye, Home,
  Shield, TrendingUp, Plus, Trash2, Settings, Loader2, Download, DatabaseBackup, RotateCcw, AlertTriangle,
  ImageIcon, Pencil, X, Save, Layers, Users, Upload, Link as LinkIcon,
  Bell, Mail, MessageSquare, SendHorizonal, Search, BarChart2, Filter, Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useListQuoteRequests,
  getListQuoteRequestsQueryKey,
  useListJobApplications,
  getListJobApplicationsQueryKey,
  useGetStats,
  getGetStatsQueryKey,
  useListJobTypes,
  getListJobTypesQueryKey,
  useCreateJobType,
  useDeleteJobType,
  useListExperienceLevels,
  getListExperienceLevelsQueryKey,
  useCreateExperienceLevel,
  useDeleteExperienceLevel,
  useGetSettings,
  getGetSettingsQueryKey,
  useUpdateSettings,
  useListServices,
  getListServicesQueryKey,
  useCreateService,
  useUpdateService,
  useDeleteService,
  useUpdateQuoteStatus,
  useUpdateJobStatus,
  useListAllPortfolio,
  getListAllPortfolioQueryKey,
  useDeletePortfolioItem,
  useUpdatePortfolioItem,
  useListAllClients,
  getListAllClientsQueryKey,
  getListClientsQueryKey,
  useDeleteClient,
  useUpdateClient,
  getListPortfolioQueryKey,
  setAuthTokenGetter,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const ADMIN_TOKEN_KEY = "admin_token";

type PortfolioItemType = {
  id: number; titleAr: string; titleEn: string; descriptionAr: string;
  imageUrl: string; category: string; categoryEn: string; subcategory: string;
  subcategoryEn: string; mediaType: string; sortOrder: number; active: boolean; createdAt: string;
};

function PortfolioEditModal({
  item, items, onClose, onSaved,
}: {
  item: PortfolioItemType;
  items: PortfolioItemType[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const updateMutation = useUpdatePortfolioItem();
  const imgRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    titleAr: item.titleAr, titleEn: item.titleEn, descriptionAr: item.descriptionAr,
    category: item.category, categoryEn: item.categoryEn,
    subcategory: item.subcategory, subcategoryEn: item.subcategoryEn,
    sortOrder: String(item.sortOrder), active: item.active,
  });
  const [savingText, setSavingText] = useState(false);
  const [savingImg, setSavingImg] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const set = (k: keyof typeof form, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));

  const handleSaveText = () => {
    setSavingText(true);
    updateMutation.mutate(
      { id: item.id, data: { ...form, sortOrder: parseInt(form.sortOrder) || 0 } },
      {
        onSuccess: () => { toast({ title: "تم حفظ التعديلات" }); onSaved(); onClose(); },
        onError: () => toast({ variant: "destructive", title: "فشل الحفظ" }),
        onSettled: () => setSavingText(false),
      }
    );
  };

  const handleReplaceImage = async () => {
    const file = imgRef.current?.files?.[0];
    if (!file) { toast({ variant: "destructive", title: "اختر ملفاً أولاً" }); return; }
    setSavingImg(true);
    const fd = new FormData();
    fd.append("file", file);
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    try {
      const res = await fetch(`/api/portfolio/${item.id}/image`, {
        method: "PUT", body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error();
      toast({ title: "تم استبدال الصورة بنجاح" });
      onSaved(); onClose();
    } catch {
      toast({ variant: "destructive", title: "فشل استبدال الصورة" });
    } finally {
      setSavingImg(false);
    }
  };

  const existingCategories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const existingCategoriesEn = Array.from(new Set(items.map((i) => i.categoryEn).filter(Boolean)));
  const existingSubcategories = Array.from(new Set(items.filter((i) => !form.category || i.category === form.category).map((i) => i.subcategory).filter(Boolean)));
  const existingSubcategoriesEn = Array.from(new Set(items.filter((i) => !form.categoryEn || i.categoryEn === form.categoryEn).map((i) => i.subcategoryEn).filter(Boolean)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card z-10">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Pencil className="w-5 h-5 text-primary" />
            تعديل عنصر المعرض
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Current Media Preview */}
          <div className="rounded-xl overflow-hidden border border-border bg-muted/20">
            {item.mediaType === "video" ? (
              <video src={item.imageUrl} className="w-full max-h-52 object-cover" controls muted />
            ) : (
              <img
                src={preview ?? item.imageUrl}
                alt="preview"
                className="w-full max-h-52 object-cover"
              />
            )}
          </div>

          {/* Replace Image Section */}
          <div className="border border-dashed border-border rounded-xl p-4 space-y-3 bg-muted/10">
            <p className="text-sm font-semibold text-muted-foreground">استبدال الصورة / الفيديو</p>
            <input
              ref={imgRef}
              type="file"
              accept="image/*,video/mp4,video/mov,video/webm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f && f.type.startsWith("image/")) setPreview(URL.createObjectURL(f));
              }}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
            />
            <Button size="sm" onClick={handleReplaceImage} disabled={savingImg} variant="outline" className="w-full sm:w-auto">
              {savingImg ? <><Loader2 className="w-3.5 h-3.5 animate-spin ml-1.5" />جاري الرفع...</> : <><Upload className="w-3.5 h-3.5 ml-1.5" />رفع الملف الجديد</>}
            </Button>
          </div>

          {/* Text Fields */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">العنوان (عربي)</label>
                <Input value={form.titleAr} onChange={(e) => set("titleAr", e.target.value)} placeholder="مثال: غرفة سيرفر" className="h-10" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">العنوان (إنجليزي)</label>
                <Input value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} placeholder="e.g. Server Room" className="h-10" dir="ltr" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">الفئة (عربي)</label>
                <Input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="مثال: كاميرات المراقبة" className="h-10" list="edit-cats-ar" />
                <datalist id="edit-cats-ar">{existingCategories.map((c) => <option key={c} value={c} />)}</datalist>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">الفئة (إنجليزي)</label>
                <Input value={form.categoryEn} onChange={(e) => set("categoryEn", e.target.value)} placeholder="e.g. CCTV" className="h-10" dir="ltr" list="edit-cats-en" />
                <datalist id="edit-cats-en">{existingCategoriesEn.map((c) => <option key={c} value={c} />)}</datalist>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">الفئة الفرعية (عربي)</label>
                <Input value={form.subcategory} onChange={(e) => set("subcategory", e.target.value)} placeholder="مثال: مشاريع فلل" className="h-10" list="edit-subcats-ar" />
                <datalist id="edit-subcats-ar">{existingSubcategories.map((s) => <option key={s} value={s} />)}</datalist>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">الفئة الفرعية (إنجليزي)</label>
                <Input value={form.subcategoryEn} onChange={(e) => set("subcategoryEn", e.target.value)} placeholder="e.g. Villa Projects" className="h-10" dir="ltr" list="edit-subcats-en" />
                <datalist id="edit-subcats-en">{existingSubcategoriesEn.map((s) => <option key={s} value={s} />)}</datalist>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground">الوصف</label>
              <Input value={form.descriptionAr} onChange={(e) => set("descriptionAr", e.target.value)} placeholder="وصف قصير للمشروع" className="h-10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">الترتيب</label>
                <Input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className="h-10" min={0} />
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div
                    className={`relative w-10 h-6 rounded-full transition-colors ${form.active ? "bg-primary" : "bg-muted-foreground/30"}`}
                    onClick={() => set("active", !form.active)}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${form.active ? "right-1" : "left-1"}`} />
                  </div>
                  <span className="text-sm font-medium">{form.active ? "ظاهر" : "مخفي"}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex gap-3 pt-2 border-t border-border">
            <Button onClick={handleSaveText} disabled={savingText} className="flex-1">
              {savingText ? <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الحفظ...</> : <><Save className="w-4 h-4 ml-2" />حفظ التعديلات</>}
            </Button>
            <Button variant="outline" onClick={onClose} className="px-6">إلغاء</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PortfolioTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [category, setCategory] = useState("");
  const [categoryEn, setCategoryEn] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [subcategoryEn, setSubcategoryEn] = useState("");
  const [filterCategory, setFilterCategory] = useState("الكل");
  const [uploading, setUploading] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItemType | null>(null);

  const { data: items, isLoading } = useListAllPortfolio({ query: { queryKey: getListAllPortfolioQueryKey(), enabled: authenticated } });
  const deleteMutation = useDeletePortfolioItem();
  const updateMutation = useUpdatePortfolioItem();

  const allCategories = ["الكل", ...Array.from(new Set((items ?? []).map((i) => i.category).filter(Boolean)))];

  const filteredItems = filterCategory === "الكل"
    ? (items ?? [])
    : (items ?? []).filter((i) => i.category === filterCategory);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListAllPortfolioQueryKey() });
    qc.invalidateQueries({ queryKey: getListPortfolioQueryKey() });
  };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) { toast({ variant: "destructive", title: "اختر ملفاً أولاً" }); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("titleAr", titleAr);
    fd.append("titleEn", titleEn);
    fd.append("descriptionAr", descriptionAr);
    fd.append("category", category);
    fd.append("categoryEn", categoryEn);
    fd.append("subcategory", subcategory);
    fd.append("subcategoryEn", subcategoryEn);
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    try {
      const res = await fetch("/api/portfolio", { method: "POST", body: fd, headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) throw new Error();
      toast({ title: "تم الرفع بنجاح" });
      setTitleAr(""); setTitleEn(""); setDescriptionAr(""); setCategory(""); setCategoryEn(""); setSubcategory(""); setSubcategoryEn("");
      if (fileRef.current) fileRef.current.value = "";
      invalidate();
    } catch {
      toast({ variant: "destructive", title: "فشل الرفع" });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا العنصر؟")) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => { toast({ title: "تم الحذف" }); invalidate(); },
      onError: () => toast({ variant: "destructive", title: "فشل الحذف" }),
    });
  };

  const toggleActive = (id: number, active: boolean) => {
    updateMutation.mutate({ id, data: { active: !active } }, { onSuccess: invalidate });
  };

  return (
    <div className="space-y-6">
      {editingItem && (
        <PortfolioEditModal
          item={editingItem}
          items={items ?? []}
          onClose={() => setEditingItem(null)}
          onSaved={invalidate}
        />
      )}

      {/* Upload Card */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" />
            رفع صورة أو فيديو للمعرض
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">العنوان (عربي)</label>
              <Input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} placeholder="مثال: غرفة سيرفر" className="h-11" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">العنوان (إنجليزي)</label>
              <Input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="e.g. Server Room" className="h-11" dir="ltr" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">الفئة (عربي)</label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="مثال: كاميرات المراقبة"
                className="h-11"
                list="existing-categories"
              />
              <datalist id="existing-categories">
                {Array.from(new Set((items ?? []).map((i) => i.category).filter(Boolean))).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">الفئة (إنجليزي)</label>
              <Input
                value={categoryEn}
                onChange={(e) => setCategoryEn(e.target.value)}
                placeholder="e.g. CCTV Systems"
                className="h-11"
                dir="ltr"
                list="existing-categories-en"
              />
              <datalist id="existing-categories-en">
                {Array.from(new Set((items ?? []).map((i) => i.categoryEn).filter(Boolean))).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">الفئة الفرعية (عربي)</label>
              <Input
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="مثال: مشاريع فلل"
                className="h-11"
                list="existing-subcategories"
              />
              <datalist id="existing-subcategories">
                {Array.from(new Set((items ?? []).filter((i) => !category || i.category === category).map((i) => i.subcategory).filter(Boolean))).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">الفئة الفرعية (إنجليزي)</label>
              <Input
                value={subcategoryEn}
                onChange={(e) => setSubcategoryEn(e.target.value)}
                placeholder="e.g. Villa Projects"
                className="h-11"
                dir="ltr"
                list="existing-subcategories-en"
              />
              <datalist id="existing-subcategories-en">
                {Array.from(new Set((items ?? []).filter((i) => !categoryEn || i.categoryEn === categoryEn).map((i) => i.subcategoryEn).filter(Boolean))).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">الوصف (اختياري)</label>
            <Input value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} placeholder="وصف قصير للمشروع" className="h-11" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">الملف <span className="text-destructive">*</span> <span className="text-muted-foreground text-xs">(صور: JPG/PNG/WebP — فيديو: MP4/MOV/WebM)</span></label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/mp4,video/mov,video/webm,video/avi,video/mkv"
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
            />
          </div>
          <Button onClick={handleUpload} disabled={uploading} className="w-full md:w-auto px-8">
            {uploading ? <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الرفع...</> : <><Upload className="w-4 h-4 ml-2" />رفع الملف</>}
          </Button>
        </CardContent>
      </Card>

      {/* Items Grid */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-lg">عناصر المعرض ({items?.length ?? 0})</CardTitle>
            {allCategories.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {allCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1 text-xs rounded-full font-medium transition-all ${filterCategory === cat ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-video bg-muted/50 rounded-xl animate-pulse" />)}
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredItems.map((item) => (
                <div key={item.id} className={`relative group rounded-xl overflow-hidden border ${item.active ? "border-border/50" : "border-dashed border-muted-foreground/30 opacity-60"}`}>
                  {item.mediaType === "video" ? (
                    <div className="w-full aspect-video bg-secondary flex items-center justify-center">
                      <video src={item.imageUrl} className="w-full h-full object-cover" muted preload="metadata" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 bg-white/80 rounded-full flex items-center justify-center">
                          <span className="text-primary text-lg ml-0.5">▶</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img src={item.imageUrl} alt={item.titleAr || "portfolio"} className="w-full aspect-video object-cover" />
                  )}
                  <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                    {item.titleAr && <p className="text-white text-xs font-bold text-center leading-tight">{item.titleAr}</p>}
                    {item.category && <p className="text-primary/90 text-xs text-center">{item.category}{item.subcategory ? ` · ${item.subcategory}` : ""}</p>}
                    <div className="flex gap-1.5 flex-wrap justify-center mt-1">
                      <button
                        onClick={() => setEditingItem(item)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        تعديل
                      </button>
                      <button
                        onClick={() => toggleActive(item.id, item.active)}
                        className={`px-2.5 py-1.5 text-xs rounded-lg font-medium ${item.active ? "bg-amber-500 text-white" : "bg-green-500 text-white"}`}
                      >
                        {item.active ? "إخفاء" : "إظهار"}
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-2.5 py-1.5 text-xs rounded-lg bg-red-500 text-white font-medium"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                  {!item.active && (
                    <div className="absolute top-1 right-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">مخفي</div>
                  )}
                  {item.mediaType === "video" && (
                    <div className="absolute top-1 left-1 bg-primary/90 text-white text-xs px-1.5 py-0.5 rounded">فيديو</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>لا توجد عناصر في المعرض بعد</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ClientsTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const editLogoRef = useRef<HTMLInputElement>(null);
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [website, setWebsite] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadingLogoFor, setUploadingLogoFor] = useState<number | null>(null);

  const { data: clients, isLoading } = useListAllClients({ query: { queryKey: getListAllClientsQueryKey(), enabled: authenticated } });
  const deleteMutation = useDeleteClient();
  const updateMutation = useUpdateClient();

  const invalidateClients = () => {
    qc.invalidateQueries({ queryKey: getListAllClientsQueryKey() });
    qc.invalidateQueries({ queryKey: getListClientsQueryKey() });
  };

  const handleUpload = async () => {
    if (!nameAr.trim() && !nameEn.trim()) {
      toast({ variant: "destructive", title: "أدخل اسم العميل أولاً" }); return;
    }
    const file = fileRef.current?.files?.[0];
    if (!file) { toast({ variant: "destructive", title: "اختر شعار العميل أولاً" }); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append("logo", file);
    fd.append("nameAr", nameAr);
    fd.append("nameEn", nameEn);
    if (website) fd.append("website", website);
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    try {
      const res = await fetch("/api/clients", { method: "POST", body: fd, headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) throw new Error();
      toast({ title: "تم إضافة العميل بنجاح" });
      setNameAr(""); setNameEn(""); setWebsite("");
      if (fileRef.current) fileRef.current.value = "";
      invalidateClients();
    } catch {
      toast({ variant: "destructive", title: "فشل إضافة العميل" });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => { toast({ title: "تم الحذف" }); invalidateClients(); },
      onError: () => toast({ variant: "destructive", title: "فشل الحذف" }),
    });
  };

  const toggleActive = (id: number, active: boolean) => {
    updateMutation.mutate({ id, data: { active: !active } }, { onSuccess: invalidateClients });
  };

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNameAr, setEditNameAr] = useState("");
  const [editNameEn, setEditNameEn] = useState("");
  const [editWebsite, setEditWebsite] = useState("");

  const startClientEdit = (client: { id: number; nameAr: string; nameEn: string; website?: string | null }) => {
    setEditingId(client.id);
    setEditNameAr(client.nameAr);
    setEditNameEn(client.nameEn);
    setEditWebsite(client.website ?? "");
  };

  const saveClientEdit = () => {
    if (editingId === null) return;
    updateMutation.mutate(
      { id: editingId, data: { nameAr: editNameAr, nameEn: editNameEn, website: editWebsite || undefined } },
      {
        onSuccess: () => {
          toast({ title: "تم التعديل" });
          invalidateClients();
          setEditingId(null);
        },
        onError: () => toast({ variant: "destructive", title: "فشل التعديل" }),
      }
    );
  };

  const handleLogoChange = async (clientId: number, file: File) => {
    setUploadingLogoFor(clientId);
    const fd = new FormData();
    fd.append("logo", file);
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    try {
      const res = await fetch(`/api/clients/${clientId}/logo`, {
        method: "POST",
        body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error();
      toast({ title: "تم تغيير الشعار" });
      invalidateClients();
    } catch {
      toast({ variant: "destructive", title: "فشل تغيير الشعار" });
    } finally {
      setUploadingLogoFor(null);
      if (editLogoRef.current) editLogoRef.current.value = "";
    }
  };

  useEffect(() => {
    const input = editLogoRef.current;
    if (!input) return;
    const onCancel = () => setUploadingLogoFor(null);
    input.addEventListener("cancel", onCancel);
    return () => input.removeEventListener("cancel", onCancel);
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" />
            إضافة عميل جديد
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">اسم العميل (عربي)</label>
              <Input value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="مثال: شركة الأمل" className="h-11" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">اسم العميل (إنجليزي)</label>
              <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="e.g. Al-Amal Company" className="h-11" dir="ltr" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">الموقع الإلكتروني (اختياري)</label>
            <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" className="h-11" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">شعار العميل (Logo) <span className="text-destructive">*</span></label>
            <p className="text-xs text-muted-foreground mb-2">يُفضل صورة PNG بخلفية شفافة أو بيضاء، حجم مناسب</p>
            <input ref={fileRef} type="file" accept="image/*" className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer" />
          </div>
          <Button onClick={handleUpload} disabled={uploading} className="w-full md:w-auto px-8">
            {uploading ? <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الإضافة...</> : <><Plus className="w-4 h-4 ml-2" />إضافة العميل</>}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">العملاء وشركاء النجاح ({clients?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 bg-muted/50 rounded-xl animate-pulse" />)}
            </div>
          ) : clients && clients.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {clients.map((client) => (
                <div key={client.id} className={`rounded-xl border p-3 ${client.active ? "border-border/50" : "border-dashed border-muted-foreground/30 opacity-60"}`}>
                  {editingId === client.id ? (
                    <div className="space-y-2">
                      <input
                        ref={editLogoRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleLogoChange(client.id, file);
                        }}
                      />
                      <div className="flex items-center gap-2 mb-1">
                        <div className="relative">
                          <img src={client.logoUrl} alt={client.nameAr || "client"} className="h-12 w-12 object-contain rounded border border-border" />
                          {uploadingLogoFor === client.id && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/70 rounded">
                              <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => { setUploadingLogoFor(client.id); editLogoRef.current?.click(); }}
                          disabled={uploadingLogoFor === client.id}
                          className="px-2 py-1 text-xs rounded-lg border border-dashed border-primary/50 text-primary hover:bg-primary/5 transition-colors"
                        >
                          تغيير الشعار
                        </button>
                      </div>
                      <Input value={editNameAr} onChange={(e) => setEditNameAr(e.target.value)} placeholder="الاسم بالعربي" className="h-8 text-xs" />
                      <Input value={editNameEn} onChange={(e) => setEditNameEn(e.target.value)} placeholder="Name in English" dir="ltr" className="h-8 text-xs" />
                      <Input value={editWebsite} onChange={(e) => setEditWebsite(e.target.value)} placeholder="https://..." dir="ltr" className="h-8 text-xs" />
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" className="h-7 text-xs flex-1" onClick={saveClientEdit} disabled={updateMutation.isPending}>
                          {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "حفظ البيانات"}
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setEditingId(null)}>إلغاء</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <img src={client.logoUrl} alt={client.nameAr || "client"} className="h-12 w-12 object-contain flex-shrink-0 rounded" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{client.nameAr || client.nameEn}</p>
                        {client.nameEn && client.nameAr && <p className="text-xs text-muted-foreground truncate" dir="ltr">{client.nameEn}</p>}
                        {client.website && (
                          <a href={client.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 mt-0.5">
                            <LinkIcon className="w-3 h-3" /> موقع
                          </a>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 flex-shrink-0">
                        <button onClick={() => startClientEdit(client)} className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 font-medium">تعديل</button>
                        <button onClick={() => toggleActive(client.id, client.active)} className={`px-2 py-0.5 text-xs rounded-full font-medium ${client.active ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                          {client.active ? "إخفاء" : "إظهار"}
                        </button>
                        <button onClick={() => handleDelete(client.id, client.nameAr || client.nameEn)} className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700 font-medium">حذف</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>لا يوجد عملاء مضافون بعد</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "pending") return <Badge className="bg-amber-100 text-amber-700 border-amber-200">قيد الانتظار</Badge>;
  if (status === "reviewed") return <Badge className="bg-blue-100 text-blue-700 border-blue-200">تمت المراجعة</Badge>;
  if (status === "completed" || status === "accepted") return <Badge className="bg-green-100 text-green-700 border-green-200">مكتمل</Badge>;
  if (status === "rejected") return <Badge className="bg-red-100 text-red-700 border-red-200">مرفوض</Badge>;
  return <Badge variant="outline">{status}</Badge>;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("ar-SA", {
    year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function JobTypesTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const qc = useQueryClient();

  const { data: jobTypes, isLoading } = useListJobTypes({
    query: { queryKey: getListJobTypesQueryKey(), enabled: authenticated },
  });

  const createMutation = useCreateJobType();
  const createMutateRef = useRef(createMutation.mutate);
  createMutateRef.current = createMutation.mutate;

  const deleteMutation = useDeleteJobType();
  const deleteMutateRef = useRef(deleteMutation.mutate);
  deleteMutateRef.current = deleteMutation.mutate;

  const handleAdd = () => {
    if (nameAr.trim().length < 2 || nameEn.trim().length < 2) {
      toast({ variant: "destructive", title: "خطأ", description: "يجب إدخال اسم الوظيفة بالعربي والإنجليزي (حرفان على الأقل)" });
      return;
    }
    createMutateRef.current(
      { data: { nameAr: nameAr.trim(), nameEn: nameEn.trim() } },
      {
        onSuccess: () => {
          setNameAr("");
          setNameEn("");
          qc.invalidateQueries({ queryKey: getListJobTypesQueryKey() });
          toast({ title: "تم الإضافة", description: "تمت إضافة نوع الوظيفة بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في إضافة نوع الوظيفة" });
        },
      }
    );
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    deleteMutateRef.current(
      { id },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListJobTypesQueryKey() });
          toast({ title: "تم الحذف", description: "تم حذف نوع الوظيفة بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في حذف نوع الوظيفة" });
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          إدارة أنواع الوظائف
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Form */}
        <div className="bg-muted/30 rounded-xl p-5 border border-border/60">
          <h3 className="font-bold mb-4 text-sm text-muted-foreground uppercase tracking-wide">إضافة نوع وظيفة جديد</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">اسم الوظيفة (عربي) <span className="text-destructive">*</span></label>
              <Input
                placeholder="مثال: مهندس شبكات"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="h-11"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">اسم الوظيفة (إنجليزي) <span className="text-destructive">*</span></label>
              <Input
                placeholder="e.g. Network Engineer"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="h-11"
                dir="ltr"
              />
            </div>
          </div>
          <Button
            onClick={handleAdd}
            disabled={createMutation.isPending}
            className="w-full md:w-auto px-8"
          >
            {createMutation.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الإضافة...</>
            ) : (
              <><Plus className="w-4 h-4 ml-2" />إضافة وظيفة</>
            )}
          </Button>
        </div>

        {/* List */}
        <div>
          <h3 className="font-bold mb-3 text-sm text-muted-foreground uppercase tracking-wide">
            الوظائف المتاحة ({jobTypes?.length ?? 0})
          </h3>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : jobTypes?.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground border border-dashed border-border rounded-xl">
              <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>لا توجد وظائف مضافة بعد</p>
              <p className="text-sm mt-1">أضف أنواع الوظائف من الحقل أعلاه</p>
            </div>
          ) : (
            <div className="space-y-2">
              {jobTypes?.map((jt) => (
                <div key={jt.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl hover:bg-muted/20 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                      #{jt.id}
                    </div>
                    <div>
                      <p className="font-semibold">{jt.nameAr}</p>
                      <p className="text-sm text-muted-foreground" dir="ltr">{jt.nameEn}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground hidden md:block">{formatDate(jt.createdAt)}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDelete(jt.id, jt.nameAr)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ExperienceLevelsTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const qc = useQueryClient();

  const { data: levels, isLoading } = useListExperienceLevels({
    query: { queryKey: getListExperienceLevelsQueryKey(), enabled: authenticated },
  });

  const createMutation = useCreateExperienceLevel();
  const createMutateRef = useRef(createMutation.mutate);
  createMutateRef.current = createMutation.mutate;

  const deleteMutation = useDeleteExperienceLevel();
  const deleteMutateRef = useRef(deleteMutation.mutate);
  deleteMutateRef.current = deleteMutation.mutate;

  const handleAdd = () => {
    if (nameAr.trim().length < 2 || nameEn.trim().length < 2) {
      toast({ variant: "destructive", title: "خطأ", description: "يجب إدخال الاسم بالعربي والإنجليزي (حرفان على الأقل)" });
      return;
    }
    createMutateRef.current(
      { data: { nameAr: nameAr.trim(), nameEn: nameEn.trim() } },
      {
        onSuccess: () => {
          setNameAr("");
          setNameEn("");
          qc.invalidateQueries({ queryKey: getListExperienceLevelsQueryKey() });
          toast({ title: "تم الإضافة", description: "تمت إضافة مستوى الخبرة بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في إضافة مستوى الخبرة" });
        },
      }
    );
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    deleteMutateRef.current(
      { id },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListExperienceLevelsQueryKey() });
          toast({ title: "تم الحذف", description: "تم حذف مستوى الخبرة بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في حذف مستوى الخبرة" });
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          إدارة مستويات الخبرة
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Form */}
        <div className="bg-muted/30 rounded-xl p-5 border border-border/60">
          <h3 className="font-bold mb-4 text-sm text-muted-foreground uppercase tracking-wide">إضافة مستوى خبرة جديد</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">مستوى الخبرة (عربي) <span className="text-destructive">*</span></label>
              <Input
                placeholder="مثال: أقل من سنة"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="h-11"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">مستوى الخبرة (إنجليزي) <span className="text-destructive">*</span></label>
              <Input
                placeholder="e.g. Less than 1 year"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="h-11"
                dir="ltr"
              />
            </div>
          </div>
          <Button
            onClick={handleAdd}
            disabled={createMutation.isPending}
            className="w-full md:w-auto px-8"
          >
            {createMutation.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الإضافة...</>
            ) : (
              <><Plus className="w-4 h-4 ml-2" />إضافة مستوى</>
            )}
          </Button>
        </div>

        {/* List */}
        <div>
          <h3 className="font-bold mb-3 text-sm text-muted-foreground uppercase tracking-wide">
            مستويات الخبرة المتاحة ({levels?.length ?? 0})
          </h3>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : levels?.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground border border-dashed border-border rounded-xl">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>لا توجد مستويات خبرة مضافة بعد</p>
              <p className="text-sm mt-1">أضف المستويات من الحقل أعلاه</p>
            </div>
          ) : (
            <div className="space-y-2">
              {levels?.map((el) => (
                <div key={el.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl hover:bg-muted/20 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                      #{el.id}
                    </div>
                    <div>
                      <p className="font-semibold">{el.nameAr}</p>
                      <p className="text-sm text-muted-foreground" dir="ltr">{el.nameEn}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground hidden md:block">{formatDate(el.createdAt)}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDelete(el.id, el.nameAr)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

const ICON_OPTIONS = [
  "camera","bell","fingerprint","network","server","zap","monitor","wrench","lock","star","shield","cpu","wifi","hard-drive","database","phone","mail","settings","layers","box",
  "globe","code","smartphone","layout","pen-tool","tablet","app-window","code-2",
];

const CATEGORY_OPTIONS = [
  { value: "security", label: "الأمن والمراقبة" },
  { value: "access", label: "التحكم في الدخول" },
  { value: "network", label: "الشبكات" },
  { value: "datacenter", label: "مراكز البيانات" },
  { value: "power", label: "الطاقة" },
  { value: "it", label: "تقنية المعلومات" },
  { value: "maintenance", label: "الصيانة" },
  { value: "electrical", label: "أعمال الكهرباء" },
  { value: "general", label: "عام" },
];

type ServiceForm = {
  nameAr: string; nameEn: string; descriptionAr: string; descriptionEn: string;
  featuresAr: string; featuresEn: string;
  category: string; icon: string; imageUrl: string; active: boolean;
};

const emptyForm = (): ServiceForm => ({
  nameAr: "", nameEn: "", descriptionAr: "", descriptionEn: "",
  featuresAr: "", featuresEn: "",
  category: "general", icon: "star", imageUrl: "", active: true,
});

const featuresToArray = (text: string): string[] =>
  text.split("\n").map((s) => s.trim()).filter(Boolean);

const arrayToFeatures = (arr: string[] | undefined | null): string =>
  (arr ?? []).join("\n");

function ServicesTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const editFormRef = useRef<HTMLDivElement>(null);
  const [uploadingFor, setUploadingFor] = useState<number | null>(null);

  useEffect(() => {
    const input = imageInputRef.current;
    if (!input) return;
    const onCancel = () => setUploadingFor(null);
    input.addEventListener("cancel", onCancel);
    return () => input.removeEventListener("cancel", onCancel);
  }, []);

  const { data: services, isLoading } = useListServices({
    query: { queryKey: getListServicesQueryKey(), enabled: authenticated },
  });

  const [editId, setEditId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<ServiceForm>(emptyForm());

  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const patchForm = (patch: Partial<ServiceForm>) => setForm((f) => ({ ...f, ...patch }));

  const startEdit = (s: { id: number; nameAr: string; nameEn: string; descriptionAr: string; descriptionEn: string; featuresAr?: string[] | null; featuresEn?: string[] | null; category: string; icon: string; imageUrl?: string | null; active: boolean }) => {
    setEditId(s.id);
    setShowAdd(false);
    setForm({ nameAr: s.nameAr, nameEn: s.nameEn, descriptionAr: s.descriptionAr, descriptionEn: s.descriptionEn, featuresAr: arrayToFeatures(s.featuresAr), featuresEn: arrayToFeatures(s.featuresEn), category: s.category, icon: s.icon, imageUrl: s.imageUrl ?? "", active: s.active });
    setTimeout(() => editFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const cancelEdit = () => { setEditId(null); setShowAdd(false); setForm(emptyForm()); };

  const handleSave = () => {
    const payload = { ...form, imageUrl: form.imageUrl || null, featuresAr: featuresToArray(form.featuresAr), featuresEn: featuresToArray(form.featuresEn) };
    if (editId !== null) {
      updateMutation.mutate({ id: editId, data: payload }, {
        onSuccess: () => { qc.invalidateQueries({ queryKey: getListServicesQueryKey() }); cancelEdit(); toast({ title: "تم التحديث" }); },
        onError: () => toast({ variant: "destructive", title: "خطأ في التحديث" }),
      });
    } else {
      createMutation.mutate({ data: payload }, {
        onSuccess: () => { qc.invalidateQueries({ queryKey: getListServicesQueryKey() }); cancelEdit(); toast({ title: "تمت الإضافة" }); },
        onError: () => toast({ variant: "destructive", title: "خطأ في الإضافة" }),
      });
    }
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`هل تريد حذف "${name}"؟`)) return;
    deleteMutation.mutate({ id }, {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getListServicesQueryKey() }); toast({ title: "تم الحذف" }); },
      onError: () => toast({ variant: "destructive", title: "خطأ في الحذف" }),
    });
  };

  const handleImageUpload = async (serviceId: number, file: File) => {
    setUploadingFor(serviceId);
    const fd = new FormData();
    fd.append("image", file);
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    try {
      const res = await fetch(`/api/services/${serviceId}/image`, {
        method: "POST",
        body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error();
      qc.invalidateQueries({ queryKey: getListServicesQueryKey() });
      toast({ title: "تم رفع الصورة" });
    } catch {
      toast({ variant: "destructive", title: "فشل رفع الصورة" });
    } finally {
      setUploadingFor(null);
    }
  };

  const formFields = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-medium mb-1">الاسم بالعربي *</label>
        <Input value={form.nameAr} onChange={(e) => patchForm({ nameAr: e.target.value })} placeholder="أنظمة الأمن والمراقبة" />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">الاسم بالإنجليزي</label>
        <Input value={form.nameEn} onChange={(e) => patchForm({ nameEn: e.target.value })} placeholder="Security Systems" dir="ltr" />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-medium mb-1">الوصف بالعربي *</label>
        <textarea
          className="w-full border border-input rounded-md px-3 py-2 text-sm min-h-[80px] bg-background resize-none"
          value={form.descriptionAr}
          onChange={(e) => patchForm({ descriptionAr: e.target.value })}
          placeholder="وصف الخدمة..."
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-medium mb-1">الوصف بالإنجليزي</label>
        <textarea
          className="w-full border border-input rounded-md px-3 py-2 text-sm min-h-[60px] bg-background resize-none"
          value={form.descriptionEn}
          onChange={(e) => patchForm({ descriptionEn: e.target.value })}
          placeholder="Service description..."
          dir="ltr"
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-medium mb-1">مميزات الخدمة بالعربي — سطر لكل ميزة</label>
        <textarea
          className="w-full border border-input rounded-md px-3 py-2 text-sm min-h-[90px] bg-background resize-none"
          value={form.featuresAr}
          onChange={(e) => patchForm({ featuresAr: e.target.value })}
          placeholder={"تركيب احترافي\nضمان شامل\nصيانة دورية"}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-medium mb-1">Service Features (English) — one per line</label>
        <textarea
          className="w-full border border-input rounded-md px-3 py-2 text-sm min-h-[90px] bg-background resize-none"
          value={form.featuresEn}
          onChange={(e) => patchForm({ featuresEn: e.target.value })}
          placeholder={"Professional installation\nFull warranty\nPeriodic maintenance"}
          dir="ltr"
        />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">التصنيف</label>
        <select
          className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background h-10"
          value={form.category}
          onChange={(e) => patchForm({ category: e.target.value })}
        >
          {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">الأيقونة</label>
        <select
          className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background h-10"
          value={form.icon}
          onChange={(e) => patchForm({ icon: e.target.value })}
        >
          {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="block text-xs font-medium mb-1">رابط الصورة (URL) — أو ارفع صورة بعد الحفظ</label>
        <Input value={form.imageUrl} onChange={(e) => patchForm({ imageUrl: e.target.value })} placeholder="https://..." dir="ltr" />
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="active" checked={form.active} onChange={(e) => patchForm({ active: e.target.checked })} className="w-4 h-4" />
        <label htmlFor="active" className="text-sm">نشط (يظهر للزوار)</label>
      </div>
    </div>
  );

  if (isLoading) return <Card><CardContent className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></CardContent></Card>;

  return (
    <div className="space-y-4">
      {/* Add new */}
      {!showAdd && editId === null && (
        <div className="flex justify-end">
          <Button onClick={() => { setShowAdd(true); setForm(emptyForm()); }} className="gap-2">
            <Plus className="w-4 h-4" /> إضافة خدمة جديدة
          </Button>
        </div>
      )}

      {(showAdd || editId !== null) && (
        <Card ref={editFormRef} className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>{editId !== null ? "تعديل الخدمة" : "إضافة خدمة جديدة"}</span>
              <Button variant="ghost" size="icon" onClick={cancelEdit}><X className="w-4 h-4" /></Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {formFields}
            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="gap-2">
                {(createMutation.isPending || updateMutation.isPending) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editId !== null ? "حفظ التعديلات" : "إضافة الخدمة"}
              </Button>
              <Button variant="outline" onClick={cancelEdit}>إلغاء</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Services list */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">الخدمات ({services?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && uploadingFor !== null) handleImageUpload(uploadingFor, file);
            e.target.value = "";
          }} />
          <div className="space-y-3">
            {services?.map((service) => (
              <div key={service.id} className="border border-border rounded-xl overflow-hidden">
                <div className="flex items-center gap-4 p-3">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0 relative">
                    {service.imageUrl ? (
                      <img src={service.imageUrl} alt={service.nameAr} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{service.nameAr}</p>
                    <p className="text-xs text-muted-foreground truncate" dir="ltr">{service.nameEn}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{service.category}</span>
                      {!service.active && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">مخفي</span>}
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1 text-xs"
                      disabled={uploadingFor === service.id}
                      onClick={() => { setUploadingFor(service.id); imageInputRef.current?.click(); }}
                    >
                      {uploadingFor === service.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <ImageIcon className="w-3 h-3" />}
                      صورة
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 gap-1 text-xs" onClick={() => startEdit(service)}>
                      <Pencil className="w-3 h-3" /> تعديل
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-8 w-8 p-0"
                      disabled={deleteMutation.isPending}
                      onClick={() => handleDelete(service.id, service.nameAr)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: settings, isLoading } = useGetSettings({
    query: { queryKey: getGetSettingsQueryKey(), enabled: authenticated },
  });

  const [form, setForm] = useState({
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    addressEn: "",
    workingHours: "",
    workingHoursEn: "",
    mapLat: "",
    mapLng: "",
    twitter: "",
    linkedin: "",
    instagram: "",
    facebook: "",
    youtube: "",
    snapchat: "",
    tiktok: "",
  });

  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setForm({
      phone: settings.phone ?? "",
      whatsapp: settings.whatsapp ?? "",
      email: settings.email ?? "",
      address: settings.address ?? "",
      addressEn: settings.addressEn ?? "",
      workingHours: settings.workingHours ?? "",
      workingHoursEn: settings.workingHoursEn ?? "",
      mapLat: settings.mapLat ?? "",
      mapLng: settings.mapLng ?? "",
      twitter: settings.twitter ?? "",
      linkedin: settings.linkedin ?? "",
      instagram: settings.instagram ?? "",
      facebook: settings.facebook ?? "",
      youtube: settings.youtube ?? "",
      snapchat: settings.snapchat ?? "",
      tiktok: settings.tiktok ?? "",
    });
    setInitialized(true);
  }

  const updateMutation = useUpdateSettings();

  const handleSave = () => {
    updateMutation.mutate(
      { data: form },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "تم الحفظ", description: "تم تحديث بيانات التواصل بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في حفظ البيانات" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  const contactFields: { key: keyof typeof form; label: string; placeholder: string; dir?: "ltr" | "rtl"; hint?: string }[] = [
    { key: "phone", label: "رقم الهاتف", placeholder: "0581213137", dir: "ltr", hint: "يُستخدم لأيقونة الاتصال" },
    { key: "whatsapp", label: "رقم الواتساب (بدون +)", placeholder: "966581213137", dir: "ltr", hint: "رمز الدولة + الرقم بدون 0 في البداية" },
    { key: "email", label: "البريد الإلكتروني", placeholder: "amr@almsara.com", dir: "ltr" },
    { key: "address", label: "العنوان (عربي)", placeholder: "الرياض، المملكة العربية السعودية" },
    { key: "addressEn", label: "العنوان (إنجليزي)", placeholder: "Riyadh, Saudi Arabia", dir: "ltr" as const },
    { key: "workingHours", label: "ساعات العمل (عربي)", placeholder: "الأحد – الخميس: 8 صباحاً – 5 مساءً" },
    { key: "workingHoursEn", label: "ساعات العمل (إنجليزي)", placeholder: "Sunday – Thursday: 8 AM – 5 PM", dir: "ltr" as const },
    { key: "mapLat", label: "خط العرض (Latitude)", placeholder: "24.7136", dir: "ltr" as const, hint: "للخريطة التفاعلية في صفحة التواصل" },
    { key: "mapLng", label: "خط الطول (Longitude)", placeholder: "46.6753", dir: "ltr" as const, hint: "مثال: الرياض 24.7136 / 46.6753" },
  ];

  const socialFields: { key: keyof typeof form; label: string; placeholder: string }[] = [
    { key: "twitter", label: "X (تويتر)", placeholder: "https://x.com/yourhandle" },
    { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourcompany" },
    { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourhandle" },
    { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
    { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
    { key: "snapchat", label: "Snapchat", placeholder: "https://snapchat.com/add/yourhandle" },
    { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@yourhandle" },
  ];

  return (
    <div className="space-y-6">
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          بيانات التواصل
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {contactFields.map((f) => (
          <div key={f.key}>
            <label className="block text-sm font-medium mb-1.5">
              {f.label}
              {f.hint && <span className="text-muted-foreground font-normal text-xs mr-2">— {f.hint}</span>}
            </label>
            <Input
              value={form[f.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
              placeholder={f.placeholder}
              dir={f.dir}
              className="h-11"
            />
          </div>
        ))}
        <div className="pt-2">
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="w-full md:w-auto px-10"
          >
            {updateMutation.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الحفظ...</>
            ) : (
              "حفظ التغييرات"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>

    {/* Social Media Card */}
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          حسابات التواصل الاجتماعي
          <span className="text-xs text-muted-foreground font-normal">— اتركها فارغة لإخفائها</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {socialFields.map((f) => (
          <div key={f.key}>
            <label className="block text-sm font-medium mb-1.5">{f.label}</label>
            <Input
              value={form[f.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
              placeholder={f.placeholder}
              dir="ltr"
              className="h-11"
            />
          </div>
        ))}
        <div className="pt-2">
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="w-full md:w-auto px-10"
          >
            {updateMutation.isPending ? (
              <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الحفظ...</>
            ) : (
              "حفظ التغييرات"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>

    </div>
  );
}

function CompanyInfoTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: settings, isLoading } = useGetSettings({
    query: { queryKey: getGetSettingsQueryKey(), enabled: authenticated },
  });

  const [form, setForm] = useState({ crNumber: "", vatNumber: "" });
  const [initialized, setInitialized] = useState(false);

  if (settings && !initialized) {
    setForm({ crNumber: settings.crNumber ?? "", vatNumber: settings.vatNumber ?? "" });
    setInitialized(true);
  }

  const updateMutation = useUpdateSettings();

  const handleSave = () => {
    if (!settings) return;
    updateMutation.mutate(
      { data: { ...settings, ...form } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "تم الحفظ", description: "تم تحديث البيانات التجارية بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في حفظ البيانات" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>البيانات التجارية</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                تُعرض في التذييل وصفحة التواصل
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">رقم السجل التجاري (CR)</label>
            <Input
              dir="ltr"
              placeholder="مثال: 1010xxxxxxx"
              value={form.crNumber}
              onChange={e => setForm(f => ({ ...f, crNumber: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">الرقم الضريبي (VAT)</label>
            <Input
              dir="ltr"
              placeholder="مثال: 3xxxxxxxxxxxxxxx3"
              value={form.vatNumber}
              onChange={e => setForm(f => ({ ...f, vatNumber: e.target.value }))}
            />
          </div>
          <Button onClick={handleSave} disabled={updateMutation.isPending || !settings} className="w-full gap-2">
            {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            حفظ البيانات التجارية
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationsTab({ authenticated }: { authenticated: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: settings, isLoading } = useGetSettings({
    query: { queryKey: getGetSettingsQueryKey(), enabled: authenticated },
  });

  const [form, setForm] = useState({
    email: "",
    whatsapp: "",
    smtp_host: "",
    smtp_port: "",
    smtp_servername: "",
    smtp_user: "",
    smtp_pass: "",
    ultramsg_instance: "",
    ultramsg_token: "",
    callmebot_apikey: "",
  });
  const [initialized, setInitialized] = useState(false);
  const [testing, setTesting] = useState(false);

  if (settings && !initialized) {
    setForm({
      email: settings.email ?? "",
      whatsapp: settings.whatsapp ?? "",
      smtp_host: settings.smtp_host ?? "",
      smtp_port: settings.smtp_port ?? "",
      smtp_servername: settings.smtp_servername ?? "",
      smtp_user: settings.smtp_user ?? "",
      smtp_pass: settings.smtp_pass ?? "",
      ultramsg_instance: settings.ultramsg_instance ?? "",
      ultramsg_token: settings.ultramsg_token ?? "",
      callmebot_apikey: settings.callmebot_apikey ?? "",
    });
    setInitialized(true);
  }

  const updateMutation = useUpdateSettings();

  const handleSave = () => {
    updateMutation.mutate(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { data: form as any },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "تم الحفظ", description: "تم تحديث إعدادات الإشعارات بنجاح" });
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "فشل في حفظ الإعدادات" });
        },
      }
    );
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
      const res = await fetch("/api/settings/test-notification", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const result = await res.json() as { email?: boolean; whatsapp?: boolean; error?: string };
      if (result.error) throw new Error(result.error);
      const emailStatus = result.email ? "✓ الإيميل" : "✗ الإيميل";
      const waStatus = result.whatsapp ? "✓ الواتساب" : "✗ الواتساب";
      toast({
        title: "نتيجة الاختبار",
        description: `${emailStatus} — ${waStatus}`,
        variant: result.email || result.whatsapp ? "default" : "destructive",
      });
    } catch {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إرسال الإشعار التجريبي" });
    } finally {
      setTesting(false);
    }
  };

  const field = (key: keyof typeof form, label: string, placeholder: string, hint?: string, type = "text") => (
    <div key={key}>
      <label className="block text-sm font-medium mb-1.5">
        {label}
        {hint && <span className="text-muted-foreground font-normal text-xs mr-2">— {hint}</span>}
      </label>
      <Input
        type={type}
        value={form[key]}
        onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
        placeholder={placeholder}
        dir="ltr"
        className="h-11"
      />
    </div>
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Email Section */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary" />
            إعدادات البريد الإلكتروني (SMTP)
          </CardTitle>
          <p className="text-sm text-muted-foreground">اترك الحقول فارغة لاستخدام إعدادات البيئة الافتراضية</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {field("email", "البريد المُستلِم للإشعارات", "amr@almsara.com", "الإيميل الذي يستقبل الطلبات الجديدة")}
          {field("smtp_host", "SMTP Host", "mail.example.com", "عنوان سيرفر الإيميل")}
          <div className="grid grid-cols-2 gap-4">
            {field("smtp_port", "SMTP Port", "465", "المنفذ (465 أو 587)")}
            {field("smtp_servername", "TLS Servername", "mailserver.example.com", "اسم السيرفر للـ TLS")}
          </div>
          {field("smtp_user", "SMTP Username / From Email", "amr@almsara.com", "المرسِل")}
          {field("smtp_pass", "SMTP Password", "••••••••", "كلمة المرور", "password")}
        </CardContent>
      </Card>

      {/* WhatsApp Section */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            إعدادات الواتساب
          </CardTitle>
          <p className="text-sm text-muted-foreground">اختر طريقة الإرسال — CallMeBot مجاني تماماً، UltraMsg احتياطي</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {field("whatsapp", "رقم الواتساب المُستلِم (بدون +)", "966581213137", "رمز الدولة + الرقم بدون 0")}

          <div className="border rounded-lg p-4 space-y-3 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-green-600 text-white px-2 py-0.5 rounded">مجاني</span>
              <span className="font-medium text-sm">CallMeBot</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              للتفعيل: أرسل رسالة واتساب على <span dir="ltr" className="font-mono bg-muted px-1 rounded">+34 644 59 88 13</span> بالنص: <span className="font-mono bg-muted px-1 rounded">I allow callmebot to send me messages</span> — هيردوا عليك بالـ API Key
            </p>
            {field("callmebot_apikey", "CallMeBot API Key", "1234567", "مفتاح مجاني من CallMeBot", "password")}
          </div>

          <div className="border rounded-lg p-4 space-y-3 border-dashed">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-muted text-muted-foreground px-2 py-0.5 rounded">احتياطي</span>
              <span className="font-medium text-sm">UltraMsg</span>
            </div>
            {field("ultramsg_instance", "UltraMsg Instance ID", "instance12345", "من لوحة تحكم UltraMsg")}
            {field("ultramsg_token", "UltraMsg Token", "••••••••••••", "مفتاح الـ API", "password")}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleSave} disabled={updateMutation.isPending} className="px-10">
          {updateMutation.isPending ? (
            <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الحفظ...</>
          ) : (
            <><Save className="w-4 h-4 ml-2" />حفظ الإعدادات</>
          )}
        </Button>
        <Button variant="outline" onClick={handleTest} disabled={testing} className="px-8">
          {testing ? (
            <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الإرسال...</>
          ) : (
            <><SendHorizonal className="w-4 h-4 ml-2" />إرسال إشعار تجريبي</>
          )}
        </Button>
      </div>
    </div>
  );
}

const QUOTE_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:   { label: "قيد الانتظار", color: "bg-amber-100 text-amber-700 border-amber-200" },
  reviewed:  { label: "تمت المراجعة", color: "bg-blue-100 text-blue-700 border-blue-200" },
  completed: { label: "مكتمل",       color: "bg-green-100 text-green-700 border-green-200" },
  rejected:  { label: "مرفوض",       color: "bg-red-100 text-red-700 border-red-200" },
};

const JOB_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:  { label: "قيد الانتظار", color: "bg-amber-100 text-amber-700 border-amber-200" },
  reviewed: { label: "تمت المراجعة", color: "bg-blue-100 text-blue-700 border-blue-200" },
  accepted: { label: "مقبول",       color: "bg-green-100 text-green-700 border-green-200" },
  rejected: { label: "مرفوض",       color: "bg-red-100 text-red-700 border-red-200" },
};

const ADMIN_TAB_KEY = "admin_active_tab";

function exportToCSV(rows: Record<string, unknown>[], filename: string) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const csv = [
    keys.join(","),
    ...rows.map((r) => keys.map((k) => JSON.stringify(r[k] ?? "")).join(",")),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function Admin() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(() => Boolean(sessionStorage.getItem(ADMIN_TOKEN_KEY)));
  const [loggingIn, setLoggingIn] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem(ADMIN_TAB_KEY) ?? "quotes");
  const [quoteSearch, setQuoteSearch] = useState("");
  const [quoteStatusFilter, setQuoteStatusFilter] = useState("all");
  const [jobSearch, setJobSearch] = useState("");
  const [jobStatusFilter, setJobStatusFilter] = useState("all");
  const qc = useQueryClient();
  const { toast } = useToast();
  const updateQuoteStatusMutation = useUpdateQuoteStatus();
  const updateJobStatusMutation = useUpdateJobStatus();

  useEffect(() => {
    const stored = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (stored) {
      setAuthTokenGetter(() => stored);
    }
  }, []);

  const { data: quotes, isLoading: loadingQuotes } = useListQuoteRequests(
    { query: { queryKey: getListQuoteRequestsQueryKey(), enabled: authenticated } }
  );
  const { data: jobs, isLoading: loadingJobs } = useListJobApplications(
    { query: { queryKey: getListJobApplicationsQueryKey(), enabled: authenticated } }
  );
  const { data: stats } = useGetStats(
    { query: { queryKey: getGetStatsQueryKey(), enabled: authenticated } }
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError("كلمة المرور غير صحيحة");
        return;
      }
      const { token } = await res.json() as { token: string };
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
      setAuthTokenGetter(() => token);
      setAuthenticated(true);
      setPassword("");
    } catch {
      setError("حدث خطأ أثناء تسجيل الدخول، يرجى المحاولة مرة أخرى");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setAuthTokenGetter(null);
    setAuthenticated(false);
    setPassword("");
  };

  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        qc.invalidateQueries({ queryKey: getListQuoteRequestsQueryKey() }),
        qc.invalidateQueries({ queryKey: getListJobApplicationsQueryKey() }),
        qc.invalidateQueries({ queryKey: getGetStatsQueryKey() }),
        qc.invalidateQueries({ queryKey: getListJobTypesQueryKey() }),
        qc.invalidateQueries({ queryKey: getListExperienceLevelsQueryKey() }),
        qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() }),
        qc.invalidateQueries({ queryKey: getListServicesQueryKey() }),
        qc.invalidateQueries({ queryKey: getListAllPortfolioQueryKey() }),
        qc.invalidateQueries({ queryKey: getListPortfolioQueryKey() }),
        qc.invalidateQueries({ queryKey: getListAllClientsQueryKey() }),
        qc.invalidateQueries({ queryKey: getListClientsQueryKey() }),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center" dir="rtl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl shadow-2xl p-8 w-full max-w-md"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">لوحة إدارة المسرة</h1>
            <p className="text-muted-foreground text-sm mt-1">أدخل كلمة المرور للمتابعة</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              placeholder="كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 text-center text-lg tracking-widest"
              autoFocus
            />
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
            <Button type="submit" disabled={loggingIn} className="w-full h-12 text-base font-bold">
              {loggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : "دخول"}
            </Button>
          </form>
        </motion.div>
      </div>
    );
  }

  const pendingQuotes = quotes?.filter((q) => q.status === "pending").length || 0;
  const pendingJobs = jobs?.filter((j) => j.status === "pending").length || 0;

  const filteredQuotes = (quotes ?? []).filter((q) => {
    const s = quoteSearch.toLowerCase();
    const matchSearch = !s || q.fullName.toLowerCase().includes(s) || q.phone.includes(s) || (q.serviceType ?? "").toLowerCase().includes(s);
    const matchStatus = quoteStatusFilter === "all" || q.status === quoteStatusFilter;
    return matchSearch && matchStatus;
  });

  const filteredJobs = (jobs ?? []).filter((j) => {
    const s = jobSearch.toLowerCase();
    const matchSearch = !s || j.fullName.toLowerCase().includes(s) || j.phone.includes(s) || (j.position ?? "").toLowerCase().includes(s);
    const matchStatus = jobStatusFilter === "all" || j.status === jobStatusFilter;
    return matchSearch && matchStatus;
  });

  // eslint-disable-next-line react/no-unstable-nested-components
  function BackupTab() {
    const { toast } = useToast();
    const [downloading, setDownloading] = useState(false);
    const [downloadingCode, setDownloadingCode] = useState(false);
    const [restoring, setRestoring] = useState(false);
    const [confirmRestore, setConfirmRestore] = useState(false);
    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const triggerDownload = async (url: string, filename: string) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("فشل التحميل");
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(objUrl);
    };

    const handleDownload = async () => {
      setDownloading(true);
      try {
        const t = sessionStorage.getItem(ADMIN_TOKEN_KEY);
        const date = new Date().toISOString().slice(0, 10);
        await triggerDownload(`/api/admin/backup/full?token=${t}`, `masara-full-backup-${date}.zip`);
        toast({ title: "تم التحميل", description: "تم تحميل النسخة الاحتياطية الكاملة بنجاح" });
      } catch {
        toast({ variant: "destructive", title: "خطأ", description: "فشل تحميل النسخة الاحتياطية" });
      } finally {
        setDownloading(false);
      }
    };

    const handleDownloadCode = async () => {
      setDownloadingCode(true);
      try {
        const t = sessionStorage.getItem(ADMIN_TOKEN_KEY);
        const date = new Date().toISOString().slice(0, 10);
        await triggerDownload(`/api/admin/backup/code?token=${t}`, `masara-code-backup-${date}.zip`);
        toast({ title: "تم التحميل", description: "تم تحميل نسخة الكود البرمجي بنجاح" });
      } catch {
        toast({ variant: "destructive", title: "خطأ", description: "فشل تحميل نسخة الكود" });
      } finally {
        setDownloadingCode(false);
      }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setPendingFile(file);
      setConfirmRestore(true);
      if (fileRef.current) fileRef.current.value = "";
    };

    const handleRestore = async () => {
      if (!pendingFile) return;
      setRestoring(true);
      setConfirmRestore(false);
      try {
        const t = sessionStorage.getItem(ADMIN_TOKEN_KEY);
        const fd = new FormData();
        fd.append("backup", pendingFile);
        const res = await fetch("/api/admin/restore/full", {
          method: "POST",
          headers: { Authorization: `Bearer ${t}` },
          body: fd,
        });
        const data = await res.json() as { ok?: boolean; message?: string; error?: string };
        if (!res.ok) throw new Error(data.error ?? "فشلت الاستعادة");
        toast({ title: "تمت الاستعادة", description: data.message });
      } catch (err) {
        toast({ variant: "destructive", title: "خطأ في الاستعادة", description: (err as Error).message });
      } finally {
        setRestoring(false);
        setPendingFile(null);
      }
    };

    return (
      <div className="p-6 space-y-6 max-w-2xl">
        <div>
          <h2 className="text-xl font-bold mb-1">النسخ الاحتياطي والاستعادة</h2>
          <p className="text-sm text-muted-foreground">نسخ احتياطية شاملة تشمل قاعدة البيانات والملفات والكود البرمجي</p>
        </div>

        {/* Full Backup Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Download className="w-5 h-5 text-primary" />
              نسخة احتياطية كاملة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">يشمل الملف المضغوط:</p>
            <ul className="text-sm text-muted-foreground space-y-1 mr-4 list-disc">
              <li>قاعدة البيانات كاملة (database.sql)</li>
              <li>جميع الصور والملفات المرفوعة (storage/)</li>
              <li>الكود البرمجي وملفات الإعدادات (code/)</li>
            </ul>
            <Button onClick={handleDownload} disabled={downloading} className="mt-2">
              {downloading ? (
                <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري التحميل...</>
              ) : (
                <><Download className="w-4 h-4 ml-2" />تحميل النسخة الكاملة</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Code Backup Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Download className="w-5 h-5 text-orange-500" />
              نسخة الكود البرمجي فقط
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">يشمل الملف المضغوط:</p>
            <ul className="text-sm text-muted-foreground space-y-1 mr-4 list-disc">
              <li>جميع ملفات الكود المصدري (artifacts / lib / scripts)</li>
              <li>ملفات الإعدادات (package.json، tsconfig، إلخ)</li>
              <li>لا يشمل البيانات أو الملفات المرفوعة</li>
            </ul>
            <Button variant="outline" onClick={handleDownloadCode} disabled={downloadingCode} className="mt-2 border-orange-400 text-orange-600 hover:bg-orange-50">
              {downloadingCode ? (
                <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري التحميل...</>
              ) : (
                <><Download className="w-4 h-4 ml-2" />تحميل نسخة الكود</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Restore Card */}
        <Card className="border-destructive/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-destructive" />
              استعادة من نسخة احتياطية
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>تحذير: ستحل النسخة الاحتياطية محل جميع البيانات الحالية بشكل كامل ولا يمكن التراجع عنه.</span>
            </div>
            <input ref={fileRef} type="file" accept=".zip" className="hidden" onChange={handleFileSelect} />
            <Button
              variant="outline"
              className="border-destructive/50 text-destructive hover:bg-destructive hover:text-white"
              disabled={restoring}
              onClick={() => fileRef.current?.click()}
            >
              {restoring ? (
                <><Loader2 className="w-4 h-4 animate-spin ml-2" />جاري الاستعادة...</>
              ) : (
                <><RotateCcw className="w-4 h-4 ml-2" />اختيار ملف الاستعادة</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Confirm Dialog */}
        {confirmRestore && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-card rounded-2xl shadow-2xl p-6 max-w-sm w-full space-y-4">
              <div className="flex items-center gap-3 text-destructive">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="font-bold text-lg">تأكيد الاستعادة</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                سيتم استبدال جميع البيانات الحالية بمحتوى الملف: <strong className="text-foreground">{pendingFile?.name}</strong>
              </p>
              <p className="text-sm font-medium text-destructive">هذا الإجراء لا يمكن التراجع عنه.</p>
              <div className="flex gap-3 pt-1">
                <Button className="flex-1" variant="destructive" onClick={handleRestore}>
                  نعم، استعادة
                </Button>
                <Button className="flex-1" variant="outline" onClick={() => { setConfirmRestore(false); setPendingFile(null); }}>
                  إلغاء
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const NAV_ITEMS = [
    { value: "dashboard", icon: BarChart2, label: "لوحة المعلومات", badge: null },
    { value: "quotes", icon: FileText, label: "عروض الأسعار", badge: pendingQuotes > 0 ? pendingQuotes : null },
    { value: "jobs", icon: Briefcase, label: "طلبات التوظيف", badge: pendingJobs > 0 ? pendingJobs : null },
    { value: "services", icon: Layers, label: "الخدمات", badge: null },
    { value: "portfolio", icon: ImageIcon, label: "معرض الأعمال", badge: null },
    { value: "clients", icon: Users, label: "العملاء", badge: null },
    { value: "job-types", icon: Settings, label: "أنواع الوظائف", badge: null },
    { value: "experience-levels", icon: TrendingUp, label: "مستويات الخبرة", badge: null },
    { value: "settings", icon: Settings, label: "بيانات التواصل", badge: null },
    { value: "company-info", icon: Building2, label: "البيانات التجارية", badge: null },
    { value: "notifications", icon: Bell, label: "الإشعارات", badge: null },
    { value: "backup", icon: DatabaseBackup, label: "النسخ الاحتياطي", badge: null },
  ];

  return (
    <div className="h-screen flex flex-col bg-muted/10" dir="rtl">
      {/* Header */}
      <header className="bg-secondary text-secondary-foreground px-6 py-3.5 flex items-center justify-between shadow-lg flex-shrink-0">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-9 h-9 object-contain" />
          <div>
            <h1 className="text-base font-bold text-white leading-tight">لوحة التحكم</h1>
            <p className="text-xs text-white/60">مؤسسة شبكة المسرة</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={refresh} disabled={refreshing} className="text-white/80 hover:text-white hover:bg-white/10 h-8 px-3 text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ml-1 ${refreshing ? "animate-spin" : ""}`} /> تحديث
          </Button>
          <a href="/">
            <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10 h-8 px-3 text-xs">
              <Home className="w-3.5 h-3.5 ml-1" /> الموقع
            </Button>
          </a>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-white/80 hover:text-white hover:bg-white/10 h-8 px-3 text-xs">
            <LogOut className="w-3.5 h-3.5 ml-1" /> خروج
          </Button>
        </div>
      </header>

      {/* Body: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <aside className="w-56 bg-card border-l border-border flex-shrink-0 flex flex-col overflow-y-auto">
          {/* Stats Summary */}
          <div className="p-4 border-b border-border space-y-2">
            <div className="flex items-center justify-between rounded-lg bg-primary/8 px-3 py-2">
              <div>
                <p className="text-xs text-muted-foreground">طلبات الأسعار</p>
                <p className="text-xl font-bold text-primary leading-none mt-0.5">{stats?.totalQuotes ?? quotes?.length ?? 0}</p>
              </div>
              <FileText className="w-6 h-6 text-primary/30" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-secondary/8 px-3 py-2">
              <div>
                <p className="text-xs text-muted-foreground">طلبات التوظيف</p>
                <p className="text-xl font-bold text-secondary leading-none mt-0.5">{jobs?.length ?? 0}</p>
              </div>
              <Briefcase className="w-6 h-6 text-secondary/30" />
            </div>
            {(pendingQuotes > 0 || pendingJobs > 0) && (
              <div className="flex items-center justify-between rounded-lg bg-amber-500/8 px-3 py-2">
                <div>
                  <p className="text-xs text-muted-foreground">قيد الانتظار</p>
                  <p className="text-xl font-bold text-amber-500 leading-none mt-0.5">{pendingQuotes + pendingJobs}</p>
                </div>
                <Clock className="w-6 h-6 text-amber-500/30" />
              </div>
            )}
          </div>

          {/* Nav Items */}
          <nav className="flex-1 p-2 space-y-0.5">
            {NAV_ITEMS.map(({ value, icon: Icon, label, badge }) => (
              <button
                key={value}
                onClick={() => { setActiveTab(value); localStorage.setItem(ADMIN_TAB_KEY, value); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1 text-right">{label}</span>
                {badge !== null && (
                  <span className={`text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 font-bold ${
                    activeTab === value ? "bg-white/20 text-white" : "bg-primary text-primary-foreground"
                  }`}>{badge}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === "quotes" && (
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="text-lg">طلبات عروض الأسعار ({quotes?.length ?? 0})</CardTitle>
                  <Button
                    size="sm" variant="outline"
                    className="border-green-500 text-green-700 hover:bg-green-50 h-8 px-3 text-xs"
                    onClick={() => exportToCSV(
                      filteredQuotes.map(q => ({ الاسم: q.fullName, الجوال: q.phone, الإيميل: q.email, الشركة: q.company ?? "", الخدمة: q.serviceType ?? "", الرسالة: q.message, الحالة: q.status, التاريخ: q.createdAt })),
                      `quotes-${new Date().toISOString().slice(0,10)}.csv`
                    )}
                  >
                    <Download className="w-3.5 h-3.5 ml-1" /> تصدير CSV
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <div className="relative flex-1 min-w-40">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      value={quoteSearch}
                      onChange={e => setQuoteSearch(e.target.value)}
                      placeholder="بحث بالاسم، الجوال، الخدمة..."
                      className="w-full h-8 pr-9 pl-3 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <select
                    value={quoteStatusFilter}
                    onChange={e => setQuoteStatusFilter(e.target.value)}
                    className="h-8 px-3 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="all">كل الحالات</option>
                    <option value="pending">قيد الانتظار</option>
                    <option value="reviewed">تمت المراجعة</option>
                    <option value="completed">مكتمل</option>
                    <option value="rejected">مرفوض</option>
                  </select>
                </div>
              </CardHeader>
              <CardContent>
                {loadingQuotes ? (
                  <div className="flex justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : filteredQuotes.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">{quoteSearch || quoteStatusFilter !== "all" ? "لا توجد نتائج مطابقة" : "لا توجد طلبات بعد"}</div>
                ) : (
                  <div className="space-y-3">
                    {filteredQuotes.map((quote) => (
                      <div key={quote.id} className="border border-border rounded-xl overflow-hidden">
                        <div
                          className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                          onClick={() => setExpandedId(expandedId === quote.id ? null : quote.id)}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                              #{quote.id}
                            </div>
                            <div>
                              <p className="font-semibold">{quote.fullName}</p>
                              <p className="text-sm text-muted-foreground">{quote.serviceType}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground hidden md:block">{formatDate(quote.createdAt)}</span>
                            <StatusBadge status={quote.status} />
                            <Eye className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </div>
                        {expandedId === quote.id && (
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            className="border-t border-border bg-muted/20 p-4"
                          >
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4 text-sm">
                              <div><span className="text-muted-foreground">الجوال: </span><span dir="ltr" className="font-medium">{quote.phone}</span></div>
                              <div><span className="text-muted-foreground">الإيميل: </span><span className="font-medium">{quote.email}</span></div>
                              {quote.company && <div><span className="text-muted-foreground">الشركة: </span><span className="font-medium">{quote.company}</span></div>}
                            </div>
                            <div className="bg-card rounded-lg p-4 border border-border/50 mb-4">
                              <p className="text-sm text-muted-foreground mb-2">تفاصيل الطلب:</p>
                              <p className="text-sm leading-relaxed">{quote.message}</p>
                            </div>
                            {/* Status change */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-sm text-muted-foreground">تغيير الحالة:</span>
                              {Object.entries(QUOTE_STATUS_LABELS).map(([val, { label, color }]) => (
                                <button
                                  key={val}
                                  disabled={quote.status === val || updateQuoteStatusMutation.isPending}
                                  onClick={() => {
                                    updateQuoteStatusMutation.mutate(
                                      { id: quote.id, data: { status: val } },
                                      {
                                        onSuccess: () => {
                                          qc.invalidateQueries({ queryKey: getListQuoteRequestsQueryKey() });
                                          qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
                                          toast({ title: "تم تحديث الحالة" });
                                        },
                                        onError: () => toast({ variant: "destructive", title: "فشل تحديث الحالة" }),
                                      }
                                    );
                                  }}
                                  className={`px-3 py-1 text-xs rounded-full border font-medium transition-all ${
                                    quote.status === val
                                      ? `${color} ring-2 ring-offset-1 ring-current`
                                      : "bg-background border-border text-muted-foreground hover:border-primary hover:text-primary"
                                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground mt-3">تاريخ الطلب: {formatDate(quote.createdAt)}</p>
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "jobs" && (
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="text-lg">طلبات التوظيف ({jobs?.length ?? 0})</CardTitle>
                  <Button
                    size="sm" variant="outline"
                    className="border-green-500 text-green-700 hover:bg-green-50 h-8 px-3 text-xs"
                    onClick={() => exportToCSV(
                      filteredJobs.map(j => ({ الاسم: j.fullName, الجوال: j.phone, الإيميل: j.email, الوظيفة: j.position ?? "", الخبرة: j.experience ?? "", الحالة: j.status, التاريخ: j.createdAt })),
                      `jobs-${new Date().toISOString().slice(0,10)}.csv`
                    )}
                  >
                    <Download className="w-3.5 h-3.5 ml-1" /> تصدير CSV
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <div className="relative flex-1 min-w-40">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      value={jobSearch}
                      onChange={e => setJobSearch(e.target.value)}
                      placeholder="بحث بالاسم، الجوال، الوظيفة..."
                      className="w-full h-8 pr-9 pl-3 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <select
                    value={jobStatusFilter}
                    onChange={e => setJobStatusFilter(e.target.value)}
                    className="h-8 px-3 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="all">كل الحالات</option>
                    <option value="pending">قيد الانتظار</option>
                    <option value="reviewed">تمت المراجعة</option>
                    <option value="accepted">مقبول</option>
                    <option value="rejected">مرفوض</option>
                  </select>
                </div>
              </CardHeader>
              <CardContent>
                {loadingJobs ? (
                  <div className="flex justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : filteredJobs.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">{jobSearch || jobStatusFilter !== "all" ? "لا توجد نتائج مطابقة" : "لا توجد طلبات بعد"}</div>
                ) : (
                  <div className="space-y-3">
                    {filteredJobs.map((job) => (
                      <div key={job.id} className="border border-border rounded-xl overflow-hidden">
                        <div
                          className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                          onClick={() => setExpandedId(expandedId === job.id ? null : job.id)}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center text-secondary font-bold text-sm flex-shrink-0">
                              #{job.id}
                            </div>
                            <div>
                              <p className="font-semibold">{job.fullName}</p>
                              <p className="text-sm text-muted-foreground">{job.position} · {job.experience}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground hidden md:block">{formatDate(job.createdAt)}</span>
                            <StatusBadge status={job.status} />
                            <Eye className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </div>
                        {expandedId === job.id && (
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            className="border-t border-border bg-muted/20 p-4"
                          >
                            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                              <div><span className="text-muted-foreground">الجوال: </span><span dir="ltr" className="font-medium">{job.phone}</span></div>
                              <div><span className="text-muted-foreground">الإيميل: </span><span className="font-medium">{job.email}</span></div>
                            </div>
                            {job.cvUrl && (
                              <button
                                onClick={async () => {
                                  try {
                                    const adminToken = sessionStorage.getItem(ADMIN_TOKEN_KEY);
                                    const res = await fetch(`/api/cv/signed-url?path=${encodeURIComponent(job.cvUrl!)}`, {
                                      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
                                    });
                                    if (!res.ok) throw new Error("Failed");
                                    const { signedUrl } = await res.json() as { signedUrl: string };
                                    window.open(signedUrl, "_blank", "noopener,noreferrer");
                                  } catch {
                                    toast({ variant: "destructive", title: "خطأ", description: "تعذّر تحميل السيرة الذاتية" });
                                  }
                                }}
                                className="inline-flex items-center gap-2 mb-4 px-4 py-2.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-sm font-medium transition-colors border border-primary/20"
                              >
                                <Download className="w-4 h-4" />
                                تحميل السيرة الذاتية PDF
                              </button>
                            )}
                            <div className="bg-card rounded-lg p-4 border border-border/50 mb-4">
                              <p className="text-sm text-muted-foreground mb-2">نبذة عن المتقدم:</p>
                              <p className="text-sm leading-relaxed">{job.coverLetter}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-sm text-muted-foreground">تغيير الحالة:</span>
                              {Object.entries(JOB_STATUS_LABELS).map(([val, { label, color }]) => (
                                <button
                                  key={val}
                                  disabled={job.status === val || updateJobStatusMutation.isPending}
                                  onClick={() => {
                                    updateJobStatusMutation.mutate(
                                      { id: job.id, data: { status: val } },
                                      {
                                        onSuccess: () => {
                                          qc.invalidateQueries({ queryKey: getListJobApplicationsQueryKey() });
                                          qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
                                          toast({ title: "تم تحديث الحالة" });
                                        },
                                        onError: () => toast({ variant: "destructive", title: "فشل تحديث الحالة" }),
                                      }
                                    );
                                  }}
                                  className={`px-3 py-1 text-xs rounded-full border font-medium transition-all ${
                                    job.status === val
                                      ? `${color} ring-2 ring-offset-1 ring-current`
                                      : "bg-background border-border text-muted-foreground hover:border-primary hover:text-primary"
                                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground mt-3">تاريخ التقديم: {formatDate(job.createdAt)}</p>
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-1">لوحة المعلومات</h2>
                <p className="text-sm text-muted-foreground">نظرة عامة على نشاط الموقع</p>
              </div>
              {/* Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "إجمالي طلبات الأسعار", value: quotes?.length ?? 0, icon: FileText, color: "text-primary", bg: "bg-primary/10" },
                  { label: "إجمالي طلبات التوظيف", value: jobs?.length ?? 0, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-50" },
                  { label: "طلبات قيد الانتظار", value: pendingQuotes + pendingJobs, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
                  { label: "طلبات مكتملة/مقبولة", value: (quotes?.filter(q => q.status === "completed").length ?? 0) + (jobs?.filter(j => j.status === "accepted").length ?? 0), icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
                ].map(({ label, value, icon: Icon, color, bg }) => (
                  <Card key={label}>
                    <CardContent className="p-5 flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-5 h-5 ${color}`} />
                      </div>
                      <div>
                        <p className="text-2xl font-bold leading-none">{value}</p>
                        <p className="text-xs text-muted-foreground mt-1 leading-snug">{label}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {/* Quotes by status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />توزيع حالات عروض الأسعار</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: "pending", label: "قيد الانتظار", color: "bg-amber-400" },
                      { key: "reviewed", label: "تمت المراجعة", color: "bg-blue-400" },
                      { key: "completed", label: "مكتمل", color: "bg-green-400" },
                      { key: "rejected", label: "مرفوض", color: "bg-red-400" },
                    ].map(({ key, label, color }) => {
                      const count = quotes?.filter(q => q.status === key).length ?? 0;
                      const total = quotes?.length || 1;
                      return (
                        <div key={key}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">{label}</span>
                            <span className="font-semibold">{count}</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${(count / total) * 100}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Briefcase className="w-4 h-4 text-blue-600" />توزيع حالات طلبات التوظيف</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: "pending", label: "قيد الانتظار", color: "bg-amber-400" },
                      { key: "reviewed", label: "تمت المراجعة", color: "bg-blue-400" },
                      { key: "accepted", label: "مقبول", color: "bg-green-400" },
                      { key: "rejected", label: "مرفوض", color: "bg-red-400" },
                    ].map(({ key, label, color }) => {
                      const count = jobs?.filter(j => j.status === key).length ?? 0;
                      const total = jobs?.length || 1;
                      return (
                        <div key={key}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">{label}</span>
                            <span className="font-semibold">{count}</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${(count / total) * 100}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>
              {/* Latest 5 quotes */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">آخر طلبات الأسعار</CardTitle>
                    <button onClick={() => { setActiveTab("quotes"); localStorage.setItem(ADMIN_TAB_KEY, "quotes"); }} className="text-xs text-primary hover:underline">عرض الكل</button>
                  </div>
                </CardHeader>
                <CardContent>
                  {(quotes?.length ?? 0) === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">لا توجد طلبات بعد</p>
                  ) : (
                    <div className="divide-y divide-border">
                      {quotes?.slice(0, 5).map(q => (
                        <div key={q.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{q.fullName}</p>
                            <p className="text-xs text-muted-foreground truncate">{q.serviceType}</p>
                          </div>
                          <StatusBadge status={q.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
          {activeTab === "job-types" && <JobTypesTab authenticated={authenticated} />}
          {activeTab === "experience-levels" && <ExperienceLevelsTab authenticated={authenticated} />}
          {activeTab === "services" && <ServicesTab authenticated={authenticated} />}
          {activeTab === "settings" && <SettingsTab authenticated={authenticated} />}
          {activeTab === "company-info" && <CompanyInfoTab authenticated={authenticated} />}
          {activeTab === "portfolio" && <PortfolioTab authenticated={authenticated} />}
          {activeTab === "clients" && <ClientsTab authenticated={authenticated} />}
          {activeTab === "notifications" && <NotificationsTab authenticated={authenticated} />}
          {activeTab === "backup" && <BackupTab />}
        </main>
      </div>
    </div>
  );
}
