# Nitorel Surf: Omarchy (Arch + Hyprland) kurulumu

Nitorel Surf, Deta Surf'ün Nitorel ile entegre çatalıdır. Bu sayfa Omarchy'de
kaynaktan derleyip kullanıcıya kurmayı anlatır.

## Kurulum

```bash
git clone https://github.com/chaoticbrainst-stack/nitorel-surf.git ~/src/nitorel-surf
cd ~/src/nitorel-surf
./scripts/omarchy/install.sh
```

| Adım       | Ne yapar                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Bağımlılık | `base-devel git pkgconf openssl clang libnotify yarn rustup` eksikse `pacman` ile kurar; Node >= 22.18 ister (`mise use -g node@22`) |
| Derleme    | `yarn install` → `yarn build` (Rust backend + Electron) → `electron-builder --linux dir`                                             |
| Kurulum    | `~/.local/share/nitorel-surf/` uygulama, `~/.local/bin/nitorel-surf` başlatıcı, `.desktop` + ikon                                    |

Başlat: `Super + Space` → "Nitorel Surf".

| Seçenek      | Anlamı                                     |
| ------------ | ------------------------------------------ |
| `--no-build` | Son build'i yeniden kurar                  |
| `--default`  | Varsayılan tarayıcı yapar (`xdg-settings`) |

Güncelleme: `git pull && ./scripts/omarchy/install.sh`.
Kaldırma: `./scripts/omarchy/uninstall.sh` (tarama verisi `~/.config/` altında kalır).

## Wayland bayrakları

`~/.config/nitorel-surf-flags.conf` her açılışta okunur, script üzerine yazmaz.

| Bayrak                                                   | Neden                                     |
| -------------------------------------------------------- | ----------------------------------------- |
| `--ozone-platform-hint=auto`                             | Wayland'de yerel çalışır (XWayland değil) |
| `--enable-features=WaylandWindowDecorations`             | Hyprland dışı ortamlarda pencere kenarı   |
| `--enable-wayland-ime`, `--wayland-text-input-version=3` | fcitx5 ile Türkçe/IME girişi              |

Sorun olursa satırı `#` ile kapat ve uygulamayı yeniden aç.

## Nitorel entegrasyonu

Bkz. [NITOREL.md](NITOREL.md).
