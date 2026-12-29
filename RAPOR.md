# HİTİT ÜNİVERSİTESİ
### Mühendislik Fakültesi — Bilgisayar Mühendisliği Bölümü
## GÖRÜNTÜ İŞLEME DERSİ PROJE RAPORU

---

**Proje Adı:** PixelForge — Klasik Görüntü Büyütme ve İyileştirme Platformu (Yapay Zeka İçermez)  
**Öğrenci:** Mohammad Nikpour  
**Ders Sorumlusu:** Dr. Serkan DİŞLİTAŞ  
**Canlı Yayın (Vercel):** https://pixel-forge-mu-one.vercel.app  
**Backend API (Render):** https://pixelforge-eaod.onrender.com  
**GitHub Deposu:** https://github.com/Momonikpour/PixelForge  
**Sunum / YouTube Videosu:** *(YouTube linkinizi buraya ekleyin)*  

---

## 1. Proje Amacı ve Kapsamı
PixelForge, düşük çözünürlüklü fotoğrafları (ör. 720p) **yalnızca klasik bilgisayarlı görü (Classical Computer Vision)** ve matematiksel enterpolasyon yöntemleri kullanarak Full HD, QHD ve 4K UHD çözünürlüklere büyüten ve görsel kalitesini artıran tam kapsamlı bir web uygulamasıdır.

**Temel İlke:** Projede hiçbir yapay zeka (AI), derin öğrenme (Deep Learning), GAN veya hazır süper-çözünürlük modeli kullanılmamıştır. Tüm işlemler Python + OpenCV + NumPy kullanılarak deterministik matematiksel operatörlerle gerçekleştirilmektedir.

---

## 2. Algoritma Kullanımı (%20)

### 2.1 Enterpolasyon (Büyütme) Algoritmaları
1. **Nearest Neighbor (`cv2.INTER_NEAREST`):** En yakın orijinal pikseli seçer ($1 \times 1$). En hızlı yöntemdir ancak kenarlarda bloklanma (aliasing) oluşturabilir.
2. **Bilinear (`cv2.INTER_LINEAR`):** En yakın 4 komşu pikselin ($2 \times 2$) mesafe ağırlıklı ortalamasını alır. Pürüzsüz geçişler sağlar.
3. **Bicubic (`cv2.INTER_CUBIC`):** $4 \times 4$ komşuluk (16 piksel) üzerinde kübik polinom uygular. Fotoğraflar için keskinlik ve pürüzsüzlük arasında en iyi dengeyi sunar.
4. **Lanczos4 (`cv2.INTER_LANCZOS4`):** $8 \times 8$ komşulukta $L(x) = \text{sinc}(x)\cdot\text{sinc}(x/4)$ çekirdeğini kullanır. Kenar netliğini çok iyi korur.
*(Küçültme işlemlerinde `cv2.INTER_AREA` kullanılmaktadır.)*

### 2.2 Klasik Görüntü İyileştirme Hattı
- **Gürültü Azaltma (Denoising):**
  - *Median Filter (`cv2.medianBlur`):* Tuz-biber (salt-and-pepper) gürültüsünü temizler.
  - *Bilateral Filter (`cv2.bilateralFilter`):* Kenarları koruyarak yüzey gürültüsünü azaltır.
- **Keskinleştirme (Unsharp Masking):** `cv2.GaussianBlur()` ve `cv2.addWeighted()` ile orijinal görüntüden bulanık kopya çıkarılarak kenar kontrastı artırılır.
- **Yerel Kontrast (CLAHE):** `cv2.createCLAHE()` ile parlaklık (L) kanalında aşırı doygunluk oluşturmadan yerel kontrast artırılır.
- **Renk ve Ton Ayarları:** Parlaklık/Kontrast (`cv2.convertScaleAbs`), Gamma düzeltmesi (`cv2.LUT`) ve HSV uzayında Doygunluk (Saturation) ayarı.
- **Kalite Analizi:** `cv2.Laplacian()` varyansı ile keskinlik skoru ve `cv2.calcHist()` ile 32-bin parlaklık histogramı hesaplanır.

---

## 3. Yazılım Geliştirme (%20)
- **Backend (`backend/`):** Python, FastAPI, OpenCV, NumPy, Pillow.
  - `POST /api/image/info`: Görüntü boyut, format ve piksel sayısı analizi.
  - `POST /api/image/upscale`: Yapılandırılabilir klasik görüntü işleme hattı ve metadata (`X-PixelForge-Metadata`) dönüşü.
  - `POST /api/image/compare-export`: OpenCV + NumPy ile yan yana `ORIGINAL` ve `ENHANCED` karşılaştırma PNG'si üretimi.
  - `POST /api/image/compare-algorithms`: 4 enterpolasyon algoritmasının paralel karşılaştırması.
- **Frontend (`frontend/`):** Next.js 15, React 19, TypeScript, Tailwind CSS, Lucide Icons.
- **Güvenlik ve Doğrulama:** Dosya içeriği doğrulama, 20 MB yükleme sınırı, maksimum çözünürlük koruması ve CORS yapılandırması.

---

## 4. Arayüz (UI/UX) (%20)
- **Çoklu Dil Desteği:** İngilizce (EN), Türkçe (TR) ve Farsça (FA — RTL destekli).
- **Tema Desteği:** Koyu (Dark) ve Açık (Light) mod.
- **Öncesi / Sonrası Karşılaştırma:** Yan yana görünüm, sürüklenebilir karşılaştırma çubuğu (slider), yakınlaştırma (zoom), kaydırma (pan) ve tam ekran modu.
- **Eğitici Algoritma Sayfası (`/algorithms`):** Tüm algoritmaların matematiksel açıklamaları ve açılır/kapanır kartlar.

### Ekran Görüntüleri
*(Buraya uygulamanızdan aldığınız 2–3 ekran görüntüsünü ekleyebilirsiniz:)*
1. *Ana Çalışma Alanı ve Ayarlar Paneli*
2. *Öncesi / Sonrası Karşılaştırma ve Histogram / Laplacian Keskinlik Sonucu*
3. *`/algorithms` Sayfası*

---

## 5. Yayın ve Sunum (%10 + %10)
- **Frontend Yayını (Vercel):** https://pixel-forge-mu-one.vercel.app
- **Backend Yayını (Render):** https://pixelforge-eaod.onrender.com
- **Video Sunum:** *(YouTube video linki eklenecek)*
