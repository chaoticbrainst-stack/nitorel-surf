# surf.nitorel.com landing

Statik, bağımlılıksız tek sayfa (`public/index.html` + `fonts/` + `img/`). Derleme yok.

- Tasarım dili dump.nitorel.com ile aynı (koyu tuval, Fraunces/Inter/JetBrains Mono, glass kartlar); Surf rengi gökyüzü mavisi.
- Fontlar nitorel `public/fonts` kopyası, Google Fonts yok.
- Header (yüzen cam kapsül + menü), hero ve footer Nitorel uygulama standardı: Dump `SiteHeader`, landing hero ve paylaşılan `NitorelFooter`. `public/nitorel-footer.css` brain-dump `src/nitorel-footer.css` ile birebir aynı; orada değişirse buraya da kopyala.
- "Yolda" listesi plan; bir madde yayına girince "Bugün çalışan" tablosuna taşı ve `docs/NITOREL.md` ile eş tut.

Önizleme: `npx serve site/public` veya dosyayı tarayıcıda aç.

Yayın: Worker `nitorel-surf-web` (dosyalar `src/worker.js` içine gömülü; yeni dosya eklersen oraya da ekle), özel alan adı surf.nitorel.com:

```bash
cd site && npx wrangler deploy
```
