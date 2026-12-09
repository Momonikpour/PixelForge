export type Lang = "en" | "tr" | "fa";

export const TRANSLATIONS: Record<
  Lang,
  {
    tagline: string;
    heroTitle: string;
    heroDesc: string;
    startBtn: string;
    exploreBtn: string;
    workspaceTitle: string;
    workspaceDesc: string;
    dropTitle: string;
    dropDesc: string;
    browseBtn: string;
    targetRes: string;
    aspectNote: string;
    interpAlgo: string;
    denoiseTitle: string;
    sharpenTitle: string;
    claheTitle: string;
    claheDesc: string;
    outputFormat: string;
    preferredDefaults: string;
    upscaleBtn: string;
    processing: string;
    compareAllBtn: string;
    comparing: string;
    howItWorks: string;
    algorithms: string;
    about: string;
    footer: string;
  }
> = {
  en: {
    tagline: "100% Classical CV • No AI",
    heroTitle: "Make Every Pixel Count.",
    heroDesc:
      "Transform low-resolution photographs into larger, sharper-looking images using classical computer vision. Estimate new pixel values with Bicubic, Lanczos, Bilinear, and Nearest Neighbor interpolation—without any AI hallucinations.",
    startBtn: "Start Enhancing",
    exploreBtn: "Explore Algorithms",
    workspaceTitle: "Processing Workspace",
    workspaceDesc:
      "Upload a photograph, configure your classical CV pipeline, and inspect the result.",
    dropTitle: "Drop your photograph here",
    dropDesc: "Supports JPG, JPEG, PNG, and WebP up to 20 MB",
    browseBtn: "Browse Files",
    targetRes: "Target Resolution",
    aspectNote: "Aspect ratio preserved",
    interpAlgo: "Interpolation Algorithm",
    denoiseTitle: "1. Optional Denoising (Pre-Upscale)",
    sharpenTitle: "2. Unsharp Masking (Sharpening)",
    claheTitle: "3. CLAHE Local Contrast",
    claheDesc: "Adaptive histogram equalization on luminance channel",
    outputFormat: "Output Format",
    preferredDefaults: "Apply Preferred Defaults",
    upscaleBtn: "Upscale & Enhance",
    processing: "Processing...",
    compareAllBtn: "Compare All 4",
    comparing: "Comparing...",
    howItWorks: "How It Works",
    algorithms: "Interpolation Algorithms",
    about: "About PixelForge",
    footer:
      "Powered by Classical Computer Vision. No AI image-generation or super-resolution models.",
  },
  tr: {
    tagline: "100% Klasik Görüntü İşleme • Yapay Zeka Yok",
    heroTitle: "Her Pikselin Değerini Artırın.",
    heroDesc:
      "Düşük çözünürlüklü fotoğrafları klasik bilgisayarlı görü algoritmalarıyla daha büyük ve net görüntülere dönüştürün. Yapay zeka halüsinasyonları olmadan Bicubic, Lanczos, Bilinear ve En Yakın Komşu enterpolasyonu kullanın.",
    startBtn: "İyileştirmeye Başla",
    exploreBtn: "Algoritmaları Keşfet",
    workspaceTitle: "İşleme Çalışma Alanı",
    workspaceDesc:
      "Bir fotoğraf yükleyin, klasik görüntü işleme hattını yapılandırın ve sonucu inceleyin.",
    dropTitle: "Fotoğrafınızı buraya bırakın",
    dropDesc: "20 MB'a kadar JPG, JPEG, PNG ve WebP desteklenir",
    browseBtn: "Dosya Seç",
    targetRes: "Hedef Çözünürlük",
    aspectNote: "En-boy oranı korunur",
    interpAlgo: "Enterpolasyon Algoritması",
    denoiseTitle: "1. İsteğe Bağlı Gürültü Azaltma",
    sharpenTitle: "2. Unsharp Masking (Keskinleştirme)",
    claheTitle: "3. CLAHE Yerel Kontrast",
    claheDesc: "Parlaklık kanalında uyarlamalı histogram eşitleme",
    outputFormat: "Çıktı Formatı",
    preferredDefaults: "Varsayılanları Uygula",
    upscaleBtn: "Büyüt ve İyileştir",
    processing: "İşleniyor...",
    compareAllBtn: "4'ünü Karşılaştır",
    comparing: "Karşılaştırılıyor...",
    howItWorks: "Nasıl Çalışır",
    algorithms: "Enterpolasyon Algoritmaları",
    about: "PixelForge Hakkında",
    footer:
      "Klasik Bilgisayarlı Görü ile güçlendirilmiştir. Yapay zeka veya süper çözünürlük modeli içermez.",
  },
  fa: {
    tagline: "۱۰۰٪ بینایی ماشین کلاسیک • بدون هوش مصنوعی",
    heroTitle: "هر پیکسل را ارزشمند کنید.",
    heroDesc:
      "تصاویر کم‌وضوح را با الگوریتم‌های کلاسیک بینایی ماشین به عکس‌های بزرگ‌تر و شفاف‌تر تبدیل کنید. بدون توهم هوش مصنوعی و با استفاده از روش‌های Bicubic، Lanczos، Bilinear و Nearest Neighbor.",
    startBtn: "شروع بهبود تصویر",
    exploreBtn: "بررسی الگوریتم‌ها",
    workspaceTitle: "محیط پردازش تصویر",
    workspaceDesc:
      "یک عکس بارگذاری کنید، تنظیمات پردازش کلاسیک را انتخاب کرده و نتیجه را مقایسه کنید.",
    dropTitle: "عکس خود را اینجا رها کنید",
    dropDesc: "پشتیبانی از JPG، JPEG، PNG و WebP تا ۲۰ مگابایت",
    browseBtn: "انتخاب فایل",
    targetRes: "رزولوشن خروجی",
    aspectNote: "نسبت تصویر حفظ می‌شود",
    interpAlgo: "الگوریتم درون‌یابی",
    denoiseTitle: "۱. حذف نویز اختیاری (قبل از بزرگ‌نمایی)",
    sharpenTitle: "۲. شارپنینگ (Unsharp Masking)",
    claheTitle: "۳. کنتراست محلی CLAHE",
    claheDesc: "تعدیل هیستوگرام تطبیقی روی کانال روشنایی",
    outputFormat: "فرمت خروجی",
    preferredDefaults: "اعمال تنظیمات پیشنهادی",
    upscaleBtn: "بزرگ‌نمایی و بهبود",
    processing: "در حال پردازش...",
    compareAllBtn: "مقایسه هر ۴ روش",
    comparing: "در حال مقایسه...",
    howItWorks: "نحوه عملکرد",
    algorithms: "الگوریتم‌های درون‌یابی",
    about: "درباره PixelForge",
    footer:
      "قدرت‌گرفته از بینایی ماشین کلاسیک. بدون هیچ‌گونه مدل هوش مصنوعی.",
  },
};
