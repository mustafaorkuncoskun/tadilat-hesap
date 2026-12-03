# Tadilat Hesap

Tadilat işleri için telefondan kullanılan PWA: sesle not, notlardan otomatik kalem/ekip analizi, maliyet hesabı ve teklif.

- **Fiyat Listesi:** kalemler (malzeme/işçilik, KDV dahil/hariç, notta geçen adları), ekip yevmiyeleri, oranlar, her işe eklenen giderler. Örnek değerler `src/lib/defaults.ts` (2026 piyasa rehberleri orta bandı).
- **İş:** Notlar (dikte + analiz) → Kalemler → Ekip → Hesap/Teklif (paylaş, PDF).
- Veriler telefonda (`localStorage`) durur; Fiyat Listesi → Yedek ile JSON yedek alınır.

## Hesap sırası
malzeme + fire + birim işçilik + ekip (yevmiye + yemek/yol + SGK) + ek giderler → öngörülmeyen → kâr → KDV.
Bir kalemde "Kendi ekibim" seçilirse o kalemin birim işçiliği sayılmaz (çift sayım olmasın).

## Komutlar
```
npm run dev       # geliştirme
npm test          # birim testleri (vitest)
npm run test:e2e  # telefon boyutunda uçtan uca testler (playwright)
npm run build
npm run deploy    # test + derle + GitHub Pages (gh-pages dalı)
```
Ses tanıma için HTTPS gerekir; yerel ağdaki http adresinde mikrofon çalışmaz.
