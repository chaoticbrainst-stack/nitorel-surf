# Nitorel entegrasyonu

Surf'te okuduğunu tek tuşla Nitorel hesabına gönderir.

## Bağlanma

1. Surf'te `Ctrl+Shift+N` → nitorel.com/profil açılır.
2. Normal şekilde giriş yap. Surf token saklamaz; tarayıcı oturumu (`.nitorel.com` çerezi) kullanılır.
3. `Nitorel` menüsü → "Oturumu kontrol et" bağlı hesabı bildirir.

## Komutlar

| Kısayol        | Sağ tık menüsü                    | Hedef                                                       |
| -------------- | --------------------------------- | ----------------------------------------------------------- |
| `Ctrl+Shift+M` | Sayfayı Nitorel Marks'a kaydet    | Marks gelen kutusu (URL + başlık; aynı URL tekrar eklenmez) |
|                | Bağlantıyı Nitorel Marks'a kaydet | Marks gelen kutusu (link + link metni)                      |
| `Ctrl+Shift+D` | Seçimi Nitorel Dump'a gönder      | Dump gelen kutusu (alıntı + "Kaynak: başlık · URL")         |
| `Ctrl+Shift+N` |                                   | nitorel.com/profil'i yeni sekmede açar                      |

Sonuç masaüstü bildirimi olarak gelir (Omarchy'de mako). Oturum yoksa Profil sekmesi açılır.

## Nasıl çalışır

`app/src/main/nitorelBridge.ts`:

- Nitorel'in capture API'leri (`dump.nitorel.com/api/dump/capture`,
  `marks.nitorel.com/api/marks/capture`) yalnız `https://nitorel.com` kökenini kabul eder.
- Köprü, sekmelerle aynı oturumda (`persist:horizon`) gizli bir pencerede
  `nitorel.com/robots.txt` açar ve isteği oradan `credentials: 'include'` ile atar.
- Hesap kimliği `auth.nitorel.com/api/auth/get-session` ile okunur ve `?account=` olarak gider.
- Dump notları her gönderimde yeni `operation_id` (`surf-<uuid>`) taşır.

## Sınırlar (MVP)

- Çevrimdışı kuyruk yok: ağ yoksa bildirim "kaydedilemedi" der, tekrar gönder.
- Metin üst sınırı 2000 karakter (Nitorel ile aynı).
- Marks proje/koleksiyon seçimi yok; her şey gelen kutusuna düşer.
