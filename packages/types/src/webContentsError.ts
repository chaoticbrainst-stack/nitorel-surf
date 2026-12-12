// User friendly error messages for Chrome network errors (generated using an LLM)
// JS Conversion from https://github.com/ccnokes/chrome-network-errors/blob/master/index.js - Cameron Nokes (ISC License)
// Original list of errors from: https://cs.chromium.org/chromium/src/net/base/net_error_list.h

// Ranges:
//   0- 99 System related errors
//   100-199 Connection related errors
//   200-299 Certificate errors
//   300-399 HTTP errors
//   400-499 Cache errors
//   500-599 ?
//   600-699 FTP errors
//   700-799 Certificate manager errors
//   800-899 DNS resolver errors

export type ErrorCode = keyof typeof WEB_CONTENTS_ERRORS

export type WebContentsError = {
  code: number
  description: string
  url: string
}

export type WebContentsErrorParsed = {
  code: number
  name: string
  title: string
  description: string
}

export const WEB_CONTENTS_ERRORS: Record<string, WebContentsErrorParsed> = {
  '-1': {
    code: -1,
    name: 'IO_PENDING',
    title: 'İşlem Bekliyor',
    description: 'İşlem hâlâ sürüyor. Lütfen bekle.'
  },
  '-2': {
    code: -2,
    name: 'FAILED',
    title: 'İşlem Başarısız',
    description: 'İşlem tamamlanamadı. Lütfen tekrar dene.'
  },
  '-3': {
    code: -3,
    name: 'ABORTED',
    title: 'İşlem İptal Edildi',
    description: 'İşlem iptal edildi. Lütfen tekrar dene.'
  },
  '-4': {
    code: -4,
    name: 'INVALID_ARGUMENT',
    title: 'Geçersiz Argüman',
    description: 'Geçersiz bir argüman verildi. Girdini kontrol edip tekrar dene.'
  },
  '-5': {
    code: -5,
    name: 'INVALID_HANDLE',
    title: 'Geçersiz Tanıtıcı',
    description: 'Geçersiz bir tanıtıcıyla karşılaşıldı. Lütfen uygulamayı yeniden başlat.'
  },
  '-6': {
    code: -6,
    name: 'FILE_NOT_FOUND',
    title: 'Dosya Bulunamadı',
    description: 'İstenen dosya bulunamadı. Lütfen dosya yolunu kontrol et.'
  },
  '-7': {
    code: -7,
    name: 'TIMED_OUT',
    title: 'İşlem Zaman Aşımına Uğradı',
    description: 'İşlem çok uzun sürdü. Lütfen daha sonra tekrar dene.'
  },
  '-8': {
    code: -8,
    name: 'FILE_TOO_BIG',
    title: 'Dosya Çok Büyük',
    description: 'Dosya işlenemeyecek kadar büyük. Lütfen daha küçük bir dosya dene.'
  },
  '-9': {
    code: -9,
    name: 'UNEXPECTED',
    title: 'Beklenmeyen Hata',
    description: 'Beklenmeyen bir hata oluştu. Lütfen tekrar dene.'
  },
  '-10': {
    code: -10,
    name: 'ACCESS_DENIED',
    title: 'Erişim Reddedildi',
    description: 'İstenen kaynağa erişim iznin yok.'
  },
  '-11': {
    code: -11,
    name: 'NOT_IMPLEMENTED',
    title: 'Henüz Desteklenmiyor',
    description: 'Bu özellik henüz uygulanmadı. Lütfen daha sonra tekrar bak.'
  },
  '-12': {
    code: -12,
    name: 'INSUFFICIENT_RESOURCES',
    title: 'Yetersiz Kaynak',
    description: 'İşlemi tamamlamak için yeterli kaynak yok. Diğer uygulamaları kapatmayı dene.'
  },
  '-13': {
    code: -13,
    name: 'OUT_OF_MEMORY',
    title: 'Bellek Yetersiz',
    description: 'Sistemin belleği tükendi. Diğer uygulamaları kapatmayı dene.'
  },
  '-14': {
    code: -14,
    name: 'UPLOAD_FILE_CHANGED',
    title: 'Yüklenen Dosya Değişti',
    description: 'Yüklenen dosya değişti. Lütfen yeniden yükle.'
  },
  '-15': {
    code: -15,
    name: 'SOCKET_NOT_CONNECTED',
    title: 'Soket Bağlı Değil',
    description: 'Soket bağlı değil. Lütfen ağ bağlantını kontrol et.'
  },
  '-16': {
    code: -16,
    name: 'FILE_EXISTS',
    title: 'Dosya Zaten Var',
    description: 'Dosya zaten var. Lütfen farklı bir ad seç.'
  },
  '-17': {
    code: -17,
    name: 'FILE_PATH_TOO_LONG',
    title: 'Dosya Yolu Çok Uzun',
    description: 'Dosya yolu çok uzun. Yolu kısaltıp tekrar dene.'
  },
  '-18': {
    code: -18,
    name: 'FILE_NO_SPACE',
    title: 'Cihazda Yer Yok',
    description: 'Cihazda boş yer kalmadı. Biraz yer açıp tekrar dene.'
  },
  '-19': {
    code: -19,
    name: 'FILE_VIRUS_INFECTED',
    title: 'Dosyada Virüs Var',
    description: 'Dosyaya virüs bulaşmış, açılamaz.'
  },
  '-20': {
    code: -20,
    name: 'BLOCKED_BY_CLIENT',
    title: 'İstemci Tarafından Engellendi',
    description: 'İşlem istemci tarafından engellendi. Lütfen ayarlarını kontrol et.'
  },
  '-21': {
    code: -21,
    name: 'NETWORK_CHANGED',
    title: 'Ağ Değişti',
    description: 'Ağ bağlantısı değişti. Lütfen tekrar dene.'
  },
  '-22': {
    code: -22,
    name: 'BLOCKED_BY_ADMINISTRATOR',
    title: 'Yönetici Tarafından Engellendi',
    description: 'İşlem yönetici tarafından engellendi. Lütfen yöneticinle iletişime geç.'
  },
  '-23': {
    code: -23,
    name: 'SOCKET_IS_CONNECTED',
    title: 'Soket Zaten Bağlı',
    description: 'Soket zaten bağlı. Başka bir işlem gerekmiyor.'
  },
  '-24': {
    code: -24,
    name: 'BLOCKED_ENROLLMENT_CHECK_PENDING',
    title: 'Kayıt Kontrolü Bekliyor',
    description: 'Kayıt kontrolü bekliyor. Lütfen tamamlanmasını bekle.'
  },
  '-25': {
    code: -25,
    name: 'UPLOAD_STREAM_REWIND_NOT_SUPPORTED',
    title: 'Yükleme Akışı Geri Sarılamıyor',
    description: 'Yükleme akışını geri sarma desteklenmiyor. Lütfen tekrar dene.'
  },
  '-26': {
    code: -26,
    name: 'CONTEXT_SHUT_DOWN',
    title: 'Bağlam Kapatıldı',
    description: 'Bağlam kapatıldı. Lütfen uygulamayı yeniden başlat.'
  },
  '-27': {
    code: -27,
    name: 'BLOCKED_BY_RESPONSE',
    title: 'Yanıt Tarafından Engellendi',
    description: 'İşlem yanıt tarafından engellendi. Lütfen tekrar dene.'
  },
  '-100': {
    code: -100,
    name: 'CONNECTION_CLOSED',
    title: 'Bağlantı Kapandı',
    description: 'Bağlantı beklenmedik şekilde kapandı. Lütfen tekrar dene.'
  },
  '-101': {
    code: -101,
    name: 'CONNECTION_RESET',
    title: 'Bağlantı Sıfırlandı',
    description: 'Bağlantı sıfırlandı. Lütfen ağ bağlantını kontrol et.'
  },
  '-102': {
    code: -102,
    name: 'CONNECTION_REFUSED',
    title: 'Web Sitesi Bağlantıyı Reddetti',
    description: 'Siteye ulaşılamıyor. Adresi kontrol edip tekrar dene.'
  },
  '-103': {
    code: -103,
    name: 'CONNECTION_ABORTED',
    title: 'Bağlantı Kesildi',
    description: 'Bağlantı kesildi. Lütfen tekrar dene.'
  },
  '-104': {
    code: -104,
    name: 'CONNECTION_FAILED',
    title: 'Bağlantı Başarısız',
    description: 'Bağlantı denemesi başarısız oldu. Lütfen ağ ayarlarını kontrol et.'
  },
  '-105': {
    code: -105,
    name: 'NAME_NOT_RESOLVED',
    title: 'Alan Adı Çözümlenemedi',
    description: 'Alan adı çözümlenemedi. Lütfen adresi kontrol et.'
  },
  '-106': {
    code: -106,
    name: 'INTERNET_DISCONNECTED',
    title: 'İnternet Bağlantısı Yok',
    description: 'İnternet bağlantısı kesildi. Lütfen ağ bağlantını kontrol et.'
  },
  '-107': {
    code: -107,
    name: 'SSL_PROTOCOL_ERROR',
    title: 'SSL Protokol Hatası',
    description: 'SSL protokolünde bir hata oluştu. Lütfen tekrar dene.'
  },
  '-108': {
    code: -108,
    name: 'ADDRESS_INVALID',
    title: 'Geçersiz Adres',
    description: 'Verilen adres geçersiz. Adresi kontrol edip tekrar dene.'
  },
  '-109': {
    code: -109,
    name: 'ADDRESS_UNREACHABLE',
    title: 'Adrese Ulaşılamıyor',
    description: 'Adrese ulaşılamıyor. Lütfen ağ bağlantını kontrol et.'
  },
  '-110': {
    code: -110,
    name: 'SSL_CLIENT_AUTH_CERT_NEEDED',
    title: 'İstemci Sertifikası Gerekli',
    description: 'Kimlik doğrulama için istemci sertifikası gerekiyor. Lütfen sertifikayı sağla.'
  },
  '-111': {
    code: -111,
    name: 'TUNNEL_CONNECTION_FAILED',
    title: 'Tünel Bağlantısı Başarısız',
    description: 'Tünel bağlantısı başarısız oldu. Lütfen ağ ayarlarını kontrol et.'
  },
  '-112': {
    code: -112,
    name: 'NO_SSL_VERSIONS_ENABLED',
    title: 'Etkin SSL Sürümü Yok',
    description: 'Hiçbir SSL sürümü etkin değil. SSL’i etkinleştirip tekrar dene.'
  },
  '-113': {
    code: -113,
    name: 'SSL_VERSION_OR_CIPHER_MISMATCH',
    title: 'SSL Sürümü veya Şifre Uyuşmazlığı',
    description: 'SSL sürümü veya şifreleme uyuşmuyor. Lütfen SSL ayarlarını kontrol et.'
  },
  '-114': {
    code: -114,
    name: 'SSL_RENEGOTIATION_REQUESTED',
    title: 'SSL Yeniden Görüşme İstendi',
    description: 'SSL yeniden görüşmesi istendi. Lütfen tekrar dene.'
  },
  '-115': {
    code: -115,
    name: 'PROXY_AUTH_UNSUPPORTED',
    title: 'Proxy Kimlik Doğrulaması Desteklenmiyor',
    description: 'Proxy kimlik doğrulaması desteklenmiyor. Lütfen proxy ayarlarını kontrol et.'
  },
  '-116': {
    code: -116,
    name: 'CERT_ERROR_IN_SSL_RENEGOTIATION',
    title: 'SSL Yeniden Görüşmede Sertifika Hatası',
    description: 'SSL yeniden görüşmesi sırasında sertifika hatası oluştu. Lütfen sertifika ayarlarını kontrol et.'
  },
  '-117': {
    code: -117,
    name: 'BAD_SSL_CLIENT_AUTH_CERT',
    title: 'Hatalı SSL İstemci Sertifikası',
    description: 'SSL istemci kimlik doğrulama sertifikası geçersiz. Lütfen geçerli bir sertifika sağla.'
  },
  '-118': {
    code: -118,
    name: 'CONNECTION_TIMED_OUT',
    title: 'Bağlantı Zaman Aşımına Uğradı',
    description: 'Bağlantı denemesi zaman aşımına uğradı. Lütfen daha sonra tekrar dene.'
  },
  '-119': {
    code: -119,
    name: 'HOST_RESOLVER_QUEUE_TOO_LARGE',
    title: 'Ana Bilgisayar Çözümleyici Kuyruğu Dolu',
    description: 'Ana bilgisayar çözümleyici kuyruğu çok büyük. Lütfen daha sonra tekrar dene.'
  },
  '-120': {
    code: -120,
    name: 'SOCKS_CONNECTION_FAILED',
    title: 'SOCKS Bağlantısı Başarısız',
    description: 'SOCKS bağlantı denemesi başarısız oldu. Lütfen SOCKS ayarlarını kontrol et.'
  },
  '-121': {
    code: -121,
    name: 'SOCKS_CONNECTION_HOST_UNREACHABLE',
    title: 'SOCKS Sunucusuna Ulaşılamıyor',
    description: 'SOCKS bağlantı sunucusuna ulaşılamıyor. Lütfen ağ ayarlarını kontrol et.'
  },
  '-122': {
    code: -122,
    name: 'NPN_NEGOTIATION_FAILED',
    title: 'NPN Görüşmesi Başarısız',
    description: 'NPN görüşmesi başarısız oldu. Lütfen ağ ayarlarını kontrol et.'
  },
  '-123': {
    code: -123,
    name: 'SSL_NO_RENEGOTIATION',
    title: 'SSL Yeniden Görüşme Yok',
    description: 'SSL yeniden görüşmesi desteklenmiyor. Lütfen tekrar dene.'
  },
  '-124': {
    code: -124,
    name: 'WINSOCK_UNEXPECTED_WRITTEN_BYTES',
    title: 'Winsock Beklenmeyen Bayt Yazımı',
    description: 'Winsock’a beklenmeyen baytlar yazıldı. Lütfen ağ ayarlarını kontrol et.'
  },
  '-125': {
    code: -125,
    name: 'SSL_DECOMPRESSION_FAILURE_ALERT',
    title: 'SSL Açma Hatası Uyarısı',
    description: 'SSL açma hatası uyarısı alındı. Lütfen SSL ayarlarını kontrol et.'
  },
  '-126': {
    code: -126,
    name: 'SSL_BAD_RECORD_MAC_ALERT',
    title: 'SSL Hatalı Kayıt MAC Uyarısı',
    description: 'SSL hatalı kayıt MAC uyarısı alındı. Lütfen SSL ayarlarını kontrol et.'
  },
  '-127': {
    code: -127,
    name: 'PROXY_AUTH_REQUESTED',
    title: 'Proxy Kimlik Doğrulaması İstendi',
    description: 'Proxy kimlik doğrulaması gerekiyor. Lütfen gerekli bilgileri gir.'
  },
  '-129': {
    code: -129,
    name: 'SSL_WEAK_SERVER_EPHEMERAL_DH_KEY',
    title: 'Zayıf SSL Sunucu DH Anahtarı',
    description: 'Sunucunun geçici DH anahtarı zayıf. Lütfen SSL ayarlarını kontrol et.'
  },
  '-130': {
    code: -130,
    name: 'PROXY_CONNECTION_FAILED',
    title: 'Proxy Bağlantısı Başarısız',
    description: 'Proxy bağlantı denemesi başarısız oldu. Lütfen proxy ayarlarını kontrol et.'
  },
  '-131': {
    code: -131,
    name: 'MANDATORY_PROXY_CONFIGURATION_FAILED',
    title: 'Zorunlu Proxy Yapılandırması Başarısız',
    description: 'Zorunlu proxy yapılandırması başarısız oldu. Lütfen proxy ayarlarını kontrol et.'
  },
  '-133': {
    code: -133,
    name: 'PRECONNECT_MAX_SOCKET_LIMIT',
    title: 'Ön Bağlantı Soket Sınırına Ulaşıldı',
    description: 'Ön bağlantı için azami soket sınırına ulaşıldı. Lütfen daha sonra tekrar dene.'
  },
  '-134': {
    code: -134,
    name: 'SSL_CLIENT_AUTH_PRIVATE_KEY_ACCESS_DENIED',
    title: 'SSL İstemci Özel Anahtarına Erişim Reddedildi',
    description: 'SSL istemci kimlik doğrulama özel anahtarına erişim reddedildi. Lütfen anahtar izinlerini kontrol et.'
  },
  '-135': {
    code: -135,
    name: 'SSL_CLIENT_AUTH_CERT_NO_PRIVATE_KEY',
    title: 'SSL İstemci Sertifikasında Özel Anahtar Yok',
    description: 'SSL istemci sertifikasının özel anahtarı yok. Lütfen geçerli bir sertifika sağla.'
  },
  '-136': {
    code: -136,
    name: 'PROXY_CERTIFICATE_INVALID',
    title: 'Proxy Sertifikası Geçersiz',
    description: 'Proxy sertifikası geçersiz. Lütfen proxy ayarlarını kontrol et.'
  },
  '-137': {
    code: -137,
    name: 'NAME_RESOLUTION_FAILED',
    title: 'Ad Çözümleme Başarısız',
    description: 'Alan adı çözümlemesi başarısız oldu. Lütfen ağ ayarlarını kontrol et.'
  },
  '-138': {
    code: -138,
    name: 'NETWORK_ACCESS_DENIED',
    title: 'Ağ Erişimi Reddedildi',
    description: 'Ağa erişim reddedildi. Lütfen ağ ayarlarını kontrol et.'
  },
  '-139': {
    code: -139,
    name: 'TEMPORARILY_THROTTLED',
    title: 'Geçici Olarak Yavaşlatıldı',
    description: 'İşlem geçici olarak yavaşlatıldı. Lütfen daha sonra tekrar dene.'
  },
  '-140': {
    code: -140,
    name: 'HTTPS_PROXY_TUNNEL_RESPONSE',
    title: 'HTTPS Proxy Tüneli Yanıt Hatası',
    description: 'HTTPS proxy tüneli yanıtında hata oluştu. Lütfen proxy ayarlarını kontrol et.'
  },
  '-141': {
    code: -141,
    name: 'SSL_CLIENT_AUTH_SIGNATURE_FAILED',
    title: 'SSL İstemci İmzası Başarısız',
    description: 'SSL istemci kimlik doğrulama imzası başarısız oldu. Lütfen sertifika ayarlarını kontrol et.'
  },
  '-142': {
    code: -142,
    name: 'MSG_TOO_BIG',
    title: 'İleti Çok Büyük',
    description: 'İleti işlenemeyecek kadar büyük. Lütfen daha küçük bir ileti dene.'
  },
  '-143': {
    code: -143,
    name: 'SPDY_SESSION_ALREADY_EXISTS',
    title: 'SPDY Oturumu Zaten Var',
    description: 'Bir SPDY oturumu zaten var. Lütfen daha sonra tekrar dene.'
  },
  '-145': {
    code: -145,
    name: 'WS_PROTOCOL_ERROR',
    title: 'WebSocket Protokol Hatası',
    description: 'WebSocket’te protokol hatası oluştu. Lütfen tekrar dene.'
  },
  '-147': {
    code: -147,
    name: 'ADDRESS_IN_USE',
    title: 'Adres Kullanımda',
    description: 'Adres zaten kullanımda. Lütfen farklı bir adres dene.'
  },
  '-148': {
    code: -148,
    name: 'SSL_HANDSHAKE_NOT_COMPLETED',
    title: 'SSL El Sıkışması Tamamlanmadı',
    description: 'SSL el sıkışması tamamlanmadı. Lütfen tekrar dene.'
  },
  '-149': {
    code: -149,
    name: 'SSL_BAD_PEER_PUBLIC_KEY',
    title: 'Hatalı SSL Karşı Taraf Açık Anahtarı',
    description: 'Karşı tarafın açık anahtarı geçersiz. Lütfen SSL ayarlarını kontrol et.'
  },
  '-150': {
    code: -150,
    name: 'SSL_PINNED_KEY_NOT_IN_CERT_CHAIN',
    title: 'Sabitlenmiş Anahtar Sertifika Zincirinde Yok',
    description: 'Sabitlenmiş anahtar sertifika zincirinde yok. Lütfen SSL ayarlarını kontrol et.'
  },
  '-151': {
    code: -151,
    name: 'CLIENT_AUTH_CERT_TYPE_UNSUPPORTED',
    title: 'İstemci Sertifika Türü Desteklenmiyor',
    description: 'İstemci kimlik doğrulama sertifika türü desteklenmiyor. Lütfen desteklenen bir sertifika sağla.'
  },
  '-152': {
    code: -152,
    name: 'ORIGIN_BOUND_CERT_GENERATION_TYPE_MISMATCH',
    title: 'Kaynağa Bağlı Sertifika Türü Uyuşmazlığı',
    description: 'Kaynağa bağlı sertifika üretim türünde uyuşmazlık var. Lütfen sertifika ayarlarını kontrol et.'
  },
  '-153': {
    code: -153,
    name: 'SSL_DECRYPT_ERROR_ALERT',
    title: 'SSL Şifre Çözme Hatası Uyarısı',
    description: 'SSL şifre çözme hatası uyarısı alındı. Lütfen SSL ayarlarını kontrol et.'
  },
  '-154': {
    code: -154,
    name: 'WS_THROTTLE_QUEUE_TOO_LARGE',
    title: 'WebSocket Kısıtlama Kuyruğu Dolu',
    description: 'WebSocket kısıtlama kuyruğu çok büyük. Lütfen daha sonra tekrar dene.'
  },
  '-156': {
    code: -156,
    name: 'SSL_SERVER_CERT_CHANGED',
    title: 'SSL Sunucu Sertifikası Değişti',
    description: 'SSL sunucu sertifikası değişti. Lütfen SSL ayarlarını kontrol et.'
  },
  '-157': {
    code: -157,
    name: 'SSL_INAPPROPRIATE_FALLBACK',
    title: 'Uygunsuz SSL Geri Dönüşü',
    description: 'Uygunsuz bir SSL geri dönüşü denendi. Lütfen SSL ayarlarını kontrol et.'
  },
  '-158': {
    code: -158,
    name: 'CT_NO_SCTS_VERIFIED_OK',
    title: 'Sertifika Şeffaflığı SCT’leri Doğrulanmadı',
    description: 'Sertifika Şeffaflığı SCT’leri doğrulanmadı. Lütfen sertifika ayarlarını kontrol et.'
  },
  '-159': {
    code: -159,
    name: 'SSL_UNRECOGNIZED_NAME_ALERT',
    title: 'SSL Tanınmayan Ad Uyarısı',
    description: 'SSL el sıkışması sırasında tanınmayan ad uyarısı alındı. Lütfen SSL ayarlarını kontrol et.'
  },
  '-160': {
    code: -160,
    name: 'SOCKET_SET_RECEIVE_BUFFER_SIZE_ERROR',
    title: 'Soket Alma Arabelleği Hatası',
    description: 'Soket alma arabelleği boyutu ayarlanırken hata oluştu. Lütfen ağ ayarlarını kontrol et.'
  },
  '-161': {
    code: -161,
    name: 'SOCKET_SET_SEND_BUFFER_SIZE_ERROR',
    title: 'Soket Gönderme Arabelleği Hatası',
    description: 'Soket gönderme arabelleği boyutu ayarlanırken hata oluştu. Lütfen ağ ayarlarını kontrol et.'
  },
  '-162': {
    code: -162,
    name: 'SOCKET_RECEIVE_BUFFER_SIZE_UNCHANGEABLE',
    title: 'Soket Alma Arabelleği Değiştirilemiyor',
    description: 'Soket alma arabelleği boyutu değiştirilemiyor. Lütfen ağ ayarlarını kontrol et.'
  },
  '-163': {
    code: -163,
    name: 'SOCKET_SEND_BUFFER_SIZE_UNCHANGEABLE',
    title: 'Soket Gönderme Arabelleği Değiştirilemiyor',
    description: 'Soket gönderme arabelleği boyutu değiştirilemiyor. Lütfen ağ ayarlarını kontrol et.'
  },
  '-164': {
    code: -164,
    name: 'SSL_CLIENT_AUTH_CERT_BAD_FORMAT',
    title: 'SSL İstemci Sertifikası Hatalı Biçimde',
    description: 'SSL istemci kimlik doğrulama sertifikası hatalı biçimde. Lütfen geçerli bir sertifika sağla.'
  },
  '-165': {
    code: -165,
    name: 'SSL_FALLBACK_BEYOND_MINIMUM_VERSION',
    title: 'SSL Asgari Sürüm Altına Geri Dönüş',
    description: 'Asgari sürümün altına SSL geri dönüşü denendi. Lütfen SSL ayarlarını kontrol et.'
  },
  '-166': {
    code: -166,
    name: 'ICANN_NAME_COLLISION',
    title: 'ICANN Ad Çakışması',
    description: 'ICANN’in ayrılmış adlarıyla bir ad çakışması oluştu. Lütfen alan adını kontrol et.'
  },
  '-167': {
    code: -167,
    name: 'SSL_SERVER_CERT_BAD_FORMAT',
    title: 'SSL Sunucu Sertifikası Hatalı Biçimde',
    description: 'SSL sunucu sertifikası hatalı biçimde. Lütfen sunucunun sertifikasını kontrol et.'
  },
  '-168': {
    code: -168,
    name: 'CT_STH_PARSING_FAILED',
    title: 'Sertifika Şeffaflığı STH Ayrıştırılamadı',
    description: 'Sertifika Şeffaflığı İmzalı Ağaç Başlığı ayrıştırılamadı. Lütfen CT ayarlarını kontrol et.'
  },
  '-169': {
    code: -169,
    name: 'CT_STH_INCOMPLETE',
    title: 'Sertifika Şeffaflığı STH Eksik',
    description: 'Sertifika Şeffaflığı İmzalı Ağaç Başlığı eksik. Lütfen CT ayarlarını kontrol et.'
  },
  '-170': {
    code: -170,
    name: 'UNABLE_TO_REUSE_CONNECTION_FOR_PROXY_AUTH',
    title: 'Bağlantı Proxy Kimlik Doğrulaması İçin Kullanılamıyor',
    description: 'Bağlantı proxy kimlik doğrulaması için yeniden kullanılamıyor. Lütfen proxy ayarlarını kontrol et.'
  },
  '-171': {
    code: -171,
    name: 'CT_CONSISTENCY_PROOF_PARSING_FAILED',
    title: 'Sertifika Şeffaflığı Tutarlılık Kanıtı Ayrıştırılamadı',
    description: 'Sertifika Şeffaflığı tutarlılık kanıtı ayrıştırılamadı. Lütfen CT ayarlarını kontrol et.'
  },
  '-200': {
    code: -200,
    name: 'CERT_COMMON_NAME_INVALID',
    title: 'Sertifika Ortak Adı Geçersiz',
    description: 'Sertifikanın ortak adı geçersiz. Lütfen sertifikayı kontrol et.'
  },
  '-201': {
    code: -201,
    name: 'CERT_DATE_INVALID',
    title: 'Sertifika Tarihi Geçersiz',
    description: 'Sertifikanın tarihi geçersiz. Lütfen sertifikanın geçerlilik süresini kontrol et.'
  },
  '-202': {
    code: -202,
    name: 'CERT_AUTHORITY_INVALID',
    title: 'Sertifika Yetkilisi Geçersiz',
    description: 'Sertifika yetkilisi geçersiz. Lütfen sertifikayı veren yetkiliyi kontrol et.'
  },
  '-203': {
    code: -203,
    name: 'CERT_CONTAINS_ERRORS',
    title: 'Sertifika Hatalar İçeriyor',
    description: 'Sertifika hatalar içeriyor. Lütfen sertifikayı kontrol et.'
  },
  '-204': {
    code: -204,
    name: 'CERT_NO_REVOCATION_MECHANISM',
    title: 'Sertifika İptal Denetimi Yok',
    description: 'Sertifikanın iptal durumunu denetleyecek bir mekanizma yok. Lütfen sertifikayı kontrol et.'
  },
  '-205': {
    code: -205,
    name: 'CERT_UNABLE_TO_CHECK_REVOCATION',
    title: 'Sertifika İptal Durumu Denetlenemiyor',
    description: 'Sertifikanın iptal durumu denetlenemiyor. Lütfen ağ bağlantını kontrol et.'
  },
  '-206': {
    code: -206,
    name: 'CERT_REVOKED',
    title: 'Sertifika İptal Edildi',
    description: 'Sertifika iptal edilmiş. Lütfen sertifikanın iptal durumunu kontrol et.'
  },
  '-207': {
    code: -207,
    name: 'CERT_INVALID',
    title: 'Sertifika Geçersiz',
    description: 'Sertifika geçersiz. Lütfen sertifikayı kontrol et.'
  },
  '-208': {
    code: -208,
    name: 'CERT_WEAK_SIGNATURE_ALGORITHM',
    title: 'Sertifika Zayıf İmza Algoritması Kullanıyor',
    description: 'Sertifika zayıf bir imza algoritması kullanıyor. Lütfen sertifikanın imzasını kontrol et.'
  },
  '-210': {
    code: -210,
    name: 'CERT_NON_UNIQUE_NAME',
    title: 'Sertifika Adı Benzersiz Değil',
    description: 'Sertifikanın adı benzersiz değil. Lütfen sertifikayı kontrol et.'
  },
  '-211': {
    code: -211,
    name: 'CERT_WEAK_KEY',
    title: 'Sertifika Zayıf Anahtar Kullanıyor',
    description: 'Sertifika zayıf bir anahtar kullanıyor. Lütfen sertifikanın anahtar gücünü kontrol et.'
  },
  '-212': {
    code: -212,
    name: 'CERT_NAME_CONSTRAINT_VIOLATION',
    title: 'Sertifika Ad Kısıtlaması İhlali',
    description: 'Sertifika ad kısıtlamalarını ihlal ediyor. Lütfen sertifikayı kontrol et.'
  },
  '-213': {
    code: -213,
    name: 'CERT_VALIDITY_TOO_LONG',
    title: 'Sertifika Geçerlilik Süresi Çok Uzun',
    description: 'Sertifikanın geçerlilik süresi çok uzun. Lütfen sertifikanın geçerlilik süresini kontrol et.'
  },
  '-300': {
    code: -300,
    name: 'INVALID_URL',
    title: 'Geçersiz Adres',
    description: 'Verilen adres geçersiz. Adresi kontrol edip tekrar dene.'
  },
  '-301': {
    code: -301,
    name: 'DISALLOWED_URL_SCHEME',
    title: 'İzin Verilmeyen Adres Şeması',
    description: 'Adres şemasına izin verilmiyor. Adresi kontrol edip tekrar dene.'
  },
  '-302': {
    code: -302,
    name: 'UNKNOWN_URL_SCHEME',
    title: 'Bilinmeyen Adres Şeması',
    description: 'Adres şeması bilinmiyor. Adresi kontrol edip tekrar dene.'
  },
  '-310': {
    code: -310,
    name: 'TOO_MANY_REDIRECTS',
    title: 'Çok Fazla Yönlendirme',
    description: 'İstek çok fazla kez yönlendirildi. Lütfen daha sonra tekrar dene.'
  },
  '-311': {
    code: -311,
    name: 'UNSAFE_REDIRECT',
    title: 'Güvenli Olmayan Yönlendirme',
    description: 'İstek güvenli olmayan bir konuma yönlendirildi. Lütfen adresi kontrol et.'
  },
  '-312': {
    code: -312,
    name: 'UNSAFE_PORT',
    title: 'Güvenli Olmayan Bağlantı Noktası',
    description: 'İstek güvenli olmayan bir bağlantı noktasına yapıldı. Lütfen adresi kontrol et.'
  },
  '-320': {
    code: -320,
    name: 'INVALID_RESPONSE',
    title: 'Geçersiz Yanıt',
    description: 'Alınan yanıt geçersiz. Lütfen tekrar dene.'
  },
  '-321': {
    code: -321,
    name: 'INVALID_CHUNKED_ENCODING',
    title: 'Geçersiz Parçalı Kodlama',
    description: 'Yanıt geçersiz parçalı kodlama kullanıyor. Lütfen tekrar dene.'
  },
  '-322': {
    code: -322,
    name: 'METHOD_NOT_SUPPORTED',
    title: 'Yöntem Desteklenmiyor',
    description: 'İstek yöntemi desteklenmiyor. Lütfen istek yöntemini kontrol et.'
  },
  '-323': {
    code: -323,
    name: 'UNEXPECTED_PROXY_AUTH',
    title: 'Beklenmeyen Proxy Kimlik Doğrulaması',
    description: 'Beklenmeyen bir proxy kimlik doğrulaması istendi. Lütfen proxy ayarlarını kontrol et.'
  },
  '-324': {
    code: -324,
    name: 'EMPTY_RESPONSE',
    title: 'Boş Yanıt',
    description: 'Yanıt boş. Lütfen tekrar dene.'
  },
  '-325': {
    code: -325,
    name: 'RESPONSE_HEADERS_TOO_BIG',
    title: 'Yanıt Başlıkları Çok Büyük',
    description: 'Yanıt başlıkları çok büyük. Lütfen tekrar dene.'
  },
  '-326': {
    code: -326,
    name: 'PAC_STATUS_NOT_OK',
    title: 'PAC Durumu Hatalı',
    description: 'PAC durumu hatalı. Lütfen proxy ayarlarını kontrol et.'
  },
  '-327': {
    code: -327,
    name: 'PAC_SCRIPT_FAILED',
    title: 'PAC Betiği Başarısız',
    description: 'PAC betiği çalıştırılamadı. Lütfen proxy ayarlarını kontrol et.'
  },
  '-328': {
    code: -328,
    name: 'REQUEST_RANGE_NOT_SATISFIABLE',
    title: 'İstenen Aralık Karşılanamıyor',
    description: 'İstenen aralık karşılanamıyor. Lütfen istek aralığını kontrol et.'
  },
  '-329': {
    code: -329,
    name: 'MALFORMED_IDENTITY',
    title: 'Hatalı Biçimli Kimlik',
    description: 'Kimlik hatalı biçimde. Kimliği kontrol edip tekrar dene.'
  },
  '-330': {
    code: -330,
    name: 'CONTENT_DECODING_FAILED',
    title: 'İçerik Kod Çözme Başarısız',
    description: 'İçeriğin kodu çözülemedi. Lütfen tekrar dene.'
  },
  '-331': {
    code: -331,
    name: 'NETWORK_IO_SUSPENDED',
    title: 'Ağ G/Ç Askıya Alındı',
    description: 'Ağ G/Ç askıya alındı. Lütfen daha sonra tekrar dene.'
  },
  '-332': {
    code: -332,
    name: 'SYN_REPLY_NOT_RECEIVED',
    title: 'SYN Yanıtı Alınmadı',
    description: 'SYN yanıtı alınmadı. Lütfen ağ bağlantını kontrol et.'
  },
  '-333': {
    code: -333,
    name: 'ENCODING_CONVERSION_FAILED',
    title: 'Kodlama Dönüştürme Başarısız',
    description: 'Kodlama dönüştürülemedi. Lütfen tekrar dene.'
  },
  '-334': {
    code: -334,
    name: 'UNRECOGNIZED_FTP_DIRECTORY_LISTING_FORMAT',
    title: 'Tanınmayan FTP Dizin Listesi Biçimi',
    description: 'FTP dizin listesi biçimi tanınmıyor. Lütfen FTP ayarlarını kontrol et.'
  },
  '-335': {
    code: -335,
    name: 'INVALID_SPDY_STREAM',
    title: 'Geçersiz SPDY Akışı',
    description: 'SPDY akışı geçersiz. Lütfen tekrar dene.'
  },
  '-336': {
    code: -336,
    name: 'NO_SUPPORTED_PROXIES',
    title: 'Desteklenen Proxy Yok',
    description: 'Desteklenen bir proxy bulunamadı. Lütfen proxy ayarlarını kontrol et.'
  },
  '-337': {
    code: -337,
    name: 'SPDY_PROTOCOL_ERROR',
    title: 'SPDY Protokol Hatası',
    description: 'SPDY protokol hatası oluştu. Lütfen tekrar dene.'
  },
  '-338': {
    code: -338,
    name: 'INVALID_AUTH_CREDENTIALS',
    title: 'Geçersiz Kimlik Bilgileri',
    description: 'Kimlik doğrulama bilgileri geçersiz. Lütfen bilgilerini kontrol et.'
  },
  '-339': {
    code: -339,
    name: 'UNSUPPORTED_AUTH_SCHEME',
    title: 'Desteklenmeyen Kimlik Doğrulama Şeması',
    description: 'Kimlik doğrulama şeması desteklenmiyor. Lütfen kimlik doğrulama ayarlarını kontrol et.'
  },
  '-340': {
    code: -340,
    name: 'ENCODING_DETECTION_FAILED',
    title: 'Kodlama Algılanamadı',
    description: 'Kodlama algılanamadı. Lütfen tekrar dene.'
  },
  '-341': {
    code: -341,
    name: 'MISSING_AUTH_CREDENTIALS',
    title: 'Kimlik Bilgileri Eksik',
    description: 'Kimlik doğrulama bilgileri eksik. Lütfen gerekli bilgileri gir.'
  },
  '-342': {
    code: -342,
    name: 'UNEXPECTED_SECURITY_LIBRARY_STATUS',
    title: 'Beklenmeyen Güvenlik Kitaplığı Durumu',
    description: 'Güvenlik kitaplığı beklenmeyen bir durum döndürdü. Lütfen tekrar dene.'
  },
  '-343': {
    code: -343,
    name: 'MISCONFIGURED_AUTH_ENVIRONMENT',
    title: 'Kimlik Doğrulama Ortamı Hatalı Yapılandırılmış',
    description: 'Kimlik doğrulama ortamı hatalı yapılandırılmış. Lütfen kimlik doğrulama ayarlarını kontrol et.'
  },
  '-344': {
    code: -344,
    name: 'UNDOCUMENTED_SECURITY_LIBRARY_STATUS',
    title: 'Belgelenmemiş Güvenlik Kitaplığı Durumu',
    description: 'Güvenlik kitaplığı belgelenmemiş bir durum döndürdü. Lütfen tekrar dene.'
  },
  '-345': {
    code: -345,
    name: 'RESPONSE_BODY_TOO_BIG_TO_DRAIN',
    title: 'Yanıt Gövdesi Çok Büyük',
    description: 'Yanıt gövdesi boşaltılamayacak kadar büyük. Lütfen tekrar dene.'
  },
  '-346': {
    code: -346,
    name: 'RESPONSE_HEADERS_MULTIPLE_CONTENT_LENGTH',
    title: 'Birden Fazla Content-Length Başlığı',
    description: 'Birden fazla Content-Length başlığı bulundu. Lütfen yanıt başlıklarını kontrol et.'
  },
  '-347': {
    code: -347,
    name: 'INCOMPLETE_SPDY_HEADERS',
    title: 'Eksik SPDY Başlıkları',
    description: 'SPDY başlıkları eksik. Lütfen tekrar dene.'
  },
  '-348': {
    code: -348,
    name: 'PAC_NOT_IN_DHCP',
    title: 'PAC DHCP’de Yok',
    description: 'PAC dosyası DHCP’de bulunamadı. Lütfen proxy ayarlarını kontrol et.'
  },
  '-349': {
    code: -349,
    name: 'RESPONSE_HEADERS_MULTIPLE_CONTENT_DISPOSITION',
    title: 'Birden Fazla Content-Disposition Başlığı',
    description: 'Birden fazla Content-Disposition başlığı bulundu. Lütfen yanıt başlıklarını kontrol et.'
  },
  '-350': {
    code: -350,
    name: 'RESPONSE_HEADERS_MULTIPLE_LOCATION',
    title: 'Birden Fazla Location Başlığı',
    description: 'Birden fazla Location başlığı bulundu. Lütfen yanıt başlıklarını kontrol et.'
  },
  '-351': {
    code: -351,
    name: 'SPDY_SERVER_REFUSED_STREAM',
    title: 'SPDY Sunucusu Akışı Reddetti',
    description: 'SPDY sunucusu akışı reddetti. Lütfen tekrar dene.'
  },
  '-352': {
    code: -352,
    name: 'SPDY_PING_FAILED',
    title: 'SPDY Ping Başarısız',
    description: 'SPDY ping başarısız oldu. Lütfen tekrar dene.'
  },
  '-354': {
    code: -354,
    name: 'CONTENT_LENGTH_MISMATCH',
    title: 'Content-Length Uyuşmazlığı',
    description: 'Content-Length başlığı gerçek içerik uzunluğuyla eşleşmiyor. Lütfen yanıtı kontrol et.'
  },
  '-355': {
    code: -355,
    name: 'INCOMPLETE_CHUNKED_ENCODING',
    title: 'Eksik Parçalı Kodlama',
    description: 'Parçalı kodlama eksik. Lütfen tekrar dene.'
  },
  '-356': {
    code: -356,
    name: 'QUIC_PROTOCOL_ERROR',
    title: 'QUIC Protokol Hatası',
    description: 'QUIC protokol hatası oluştu. Lütfen tekrar dene.'
  },
  '-357': {
    code: -357,
    name: 'RESPONSE_HEADERS_TRUNCATED',
    title: 'Yanıt Başlıkları Kesildi',
    description: 'Yanıt başlıkları kesildi. Lütfen tekrar dene.'
  },
  '-358': {
    code: -358,
    name: 'QUIC_HANDSHAKE_FAILED',
    title: 'QUIC El Sıkışması Başarısız',
    description: 'QUIC el sıkışması başarısız oldu. Lütfen tekrar dene.'
  },
  '-360': {
    code: -360,
    name: 'SPDY_INADEQUATE_TRANSPORT_SECURITY',
    title: 'Yetersiz SPDY Taşıma Güvenliği',
    description: 'SPDY taşıma güvenliği yetersiz. Lütfen güvenlik ayarlarını kontrol et.'
  },
  '-361': {
    code: -361,
    name: 'SPDY_FLOW_CONTROL_ERROR',
    title: 'SPDY Akış Denetimi Hatası',
    description: 'SPDY akış denetimi hatası oluştu. Lütfen tekrar dene.'
  },
  '-362': {
    code: -362,
    name: 'SPDY_FRAME_SIZE_ERROR',
    title: 'SPDY Çerçeve Boyutu Hatası',
    description: 'SPDY çerçeve boyutu hatası oluştu. Lütfen tekrar dene.'
  },
  '-363': {
    code: -363,
    name: 'SPDY_COMPRESSION_ERROR',
    title: 'SPDY Sıkıştırma Hatası',
    description: 'SPDY sıkıştırma hatası oluştu. Lütfen tekrar dene.'
  },
  '-364': {
    code: -364,
    name: 'PROXY_AUTH_REQUESTED_WITH_NO_CONNECTION',
    title: 'Bağlantısız Proxy Kimlik Doğrulaması İstendi',
    description: 'Proxy kimlik doğrulaması istendi ama bağlantı kurulmadı. Lütfen proxy ayarlarını kontrol et.'
  },
  '-365': {
    code: -365,
    name: 'HTTP_1_1_REQUIRED',
    title: 'HTTP/1.1 Gerekli',
    description: 'Sunucu HTTP/1.1 gerektiriyor. Lütfen HTTP ayarlarını kontrol et.'
  },
  '-366': {
    code: -366,
    name: 'PROXY_HTTP_1_1_REQUIRED',
    title: 'Proxy HTTP/1.1 Gerektiriyor',
    description: 'Proxy HTTP/1.1 gerektiriyor. Lütfen proxy ayarlarını kontrol et.'
  },
  '-367': {
    code: -367,
    name: 'PAC_SCRIPT_TERMINATED',
    title: 'PAC Betiği Sonlandırıldı',
    description: 'PAC betiği sonlandırıldı. Lütfen proxy ayarlarını kontrol et.'
  },
  '-368': {
    code: -368,
    name: 'ALTERNATIVE_CERT_NOT_VALID_FOR_ORIGIN',
    title: 'Alternatif Sertifika Kaynak İçin Geçersiz',
    description: 'Alternatif sertifika bu kaynak için geçerli değil. Lütfen sertifikayı kontrol et.'
  },
  '-369': {
    code: -369,
    name: 'TEMPORARY_BACKOFF',
    title: 'Geçici Bekleme',
    description: 'İşlem geçici olarak ertelendi. Lütfen daha sonra tekrar dene.'
  },
  '-400': {
    code: -400,
    name: 'CACHE_MISS',
    title: 'Önbellekte Yok',
    description: 'İstenen kaynak önbellekte bulunamadı. Lütfen tekrar dene.'
  },
  '-401': {
    code: -401,
    name: 'CACHE_READ_FAILURE',
    title: 'Önbellek Okuma Hatası',
    description: 'Önbellekten okunamadı. Lütfen tekrar dene.'
  },
  '-402': {
    code: -402,
    name: 'CACHE_WRITE_FAILURE',
    title: 'Önbellek Yazma Hatası',
    description: 'Önbelleğe yazılamadı. Lütfen tekrar dene.'
  },
  '-403': {
    code: -403,
    name: 'CACHE_OPERATION_NOT_SUPPORTED',
    title: 'Önbellek İşlemi Desteklenmiyor',
    description: 'Önbellek işlemi desteklenmiyor. Lütfen ayarlarını kontrol et.'
  },
  '-404': {
    code: -404,
    name: 'CACHE_OPEN_FAILURE',
    title: 'Önbellek Açma Hatası',
    description: 'Önbellek açılamadı. Lütfen tekrar dene.'
  },
  '-405': {
    code: -405,
    name: 'CACHE_CREATE_FAILURE',
    title: 'Önbellek Oluşturma Hatası',
    description: 'Önbellek oluşturulamadı. Lütfen tekrar dene.'
  },
  '-406': {
    code: -406,
    name: 'CACHE_RACE',
    title: 'Önbellek Yarış Durumu',
    description: 'Önbellekte yarış durumu oluştu. Lütfen tekrar dene.'
  },
  '-407': {
    code: -407,
    name: 'CACHE_CHECKSUM_READ_FAILURE',
    title: 'Önbellek Sağlama Toplamı Okunamadı',
    description: 'Önbellek sağlama toplamı okunamadı. Lütfen tekrar dene.'
  },
  '-408': {
    code: -408,
    name: 'CACHE_CHECKSUM_MISMATCH',
    title: 'Önbellek Sağlama Toplamı Uyuşmazlığı',
    description: 'Önbellek sağlama toplamı eşleşmiyor. Lütfen tekrar dene.'
  },
  '-409': {
    code: -409,
    name: 'CACHE_LOCK_TIMEOUT',
    title: 'Önbellek Kilidi Zaman Aşımı',
    description: 'Önbellek kilidi zaman aşımına uğradı. Lütfen tekrar dene.'
  },
  '-410': {
    code: -410,
    name: 'CACHE_AUTH_FAILURE_AFTER_READ',
    title: 'Önbellek Okuması Sonrası Kimlik Doğrulama Hatası',
    description: 'Önbellekten okuduktan sonra kimlik doğrulama başarısız oldu. Lütfen tekrar dene.'
  },
  '-501': {
    code: -501,
    name: 'INSECURE_RESPONSE',
    title: 'Güvenli Olmayan Yanıt',
    description: 'Yanıt güvenli değil olarak değerlendirildi. Lütfen güvenlik ayarlarını kontrol et.'
  },
  '-502': {
    code: -502,
    name: 'NO_PRIVATE_KEY_FOR_CERT',
    title: 'Sertifika İçin Özel Anahtar Yok',
    description: 'Sertifika için özel anahtar bulunamadı. Lütfen sertifika ayarlarını kontrol et.'
  },
  '-503': {
    code: -503,
    name: 'ADD_USER_CERT_FAILED',
    title: 'Kullanıcı Sertifikası Eklenemedi',
    description: 'Kullanıcı sertifikası eklenemedi. Lütfen tekrar dene.'
  },
  '-601': {
    code: -601,
    name: 'FTP_FAILED',
    title: 'FTP Başarısız',
    description: 'FTP işlemi başarısız oldu. Lütfen FTP ayarlarını kontrol et.'
  },
  '-602': {
    code: -602,
    name: 'FTP_SERVICE_UNAVAILABLE',
    title: 'FTP Hizmeti Kullanılamıyor',
    description: 'FTP hizmeti kullanılamıyor. Lütfen daha sonra tekrar dene.'
  },
  '-603': {
    code: -603,
    name: 'FTP_TRANSFER_ABORTED',
    title: 'FTP Aktarımı İptal Edildi',
    description: 'FTP aktarımı iptal edildi. Lütfen tekrar dene.'
  },
  '-604': {
    code: -604,
    name: 'FTP_FILE_BUSY',
    title: 'FTP Dosyası Meşgul',
    description: 'FTP dosyası meşgul. Lütfen daha sonra tekrar dene.'
  },
  '-605': {
    code: -605,
    name: 'FTP_SYNTAX_ERROR',
    title: 'FTP Söz Dizimi Hatası',
    description: 'FTP komutunda söz dizimi hatası var. Komutu kontrol edip tekrar dene.'
  },
  '-606': {
    code: -606,
    name: 'FTP_COMMAND_NOT_SUPPORTED',
    title: 'FTP Komutu Desteklenmiyor',
    description: 'FTP komutu desteklenmiyor. Lütfen FTP ayarlarını kontrol et.'
  },
  '-607': {
    code: -607,
    name: 'FTP_BAD_COMMAND_SEQUENCE',
    title: 'Hatalı FTP Komut Sırası',
    description: 'FTP komutlarının sırası yanlış. Lütfen komut sırasını kontrol et.'
  },
  '-701': {
    code: -701,
    name: 'PKCS12_IMPORT_BAD_PASSWORD',
    title: 'PKCS#12 İçe Aktarma Parolası Hatalı',
    description: 'PKCS#12 dosyasının parolası yanlış. Lütfen tekrar dene.'
  },
  '-702': {
    code: -702,
    name: 'PKCS12_IMPORT_FAILED',
    title: 'PKCS#12 İçe Aktarma Başarısız',
    description: 'PKCS#12 dosyası içe aktarılamadı. Dosyayı kontrol edip tekrar dene.'
  },
  '-703': {
    code: -703,
    name: 'IMPORT_CA_CERT_NOT_CA',
    title: 'İçe Aktarılan Sertifika CA Değil',
    description: 'İçe aktarılan sertifika bir CA sertifikası değil. Lütfen sertifikayı kontrol et.'
  },
  '-704': {
    code: -704,
    name: 'IMPORT_CERT_ALREADY_EXISTS',
    title: 'Sertifika Zaten Var',
    description: 'Sertifika zaten var. Lütfen sertifikalarını kontrol et.'
  },
  '-705': {
    code: -705,
    name: 'IMPORT_CA_CERT_FAILED',
    title: 'CA Sertifikası İçe Aktarılamadı',
    description: 'CA sertifikası içe aktarılamadı. Lütfen tekrar dene.'
  },
  '-706': {
    code: -706,
    name: 'IMPORT_SERVER_CERT_FAILED',
    title: 'Sunucu Sertifikası İçe Aktarılamadı',
    description: 'Sunucu sertifikası içe aktarılamadı. Lütfen tekrar dene.'
  },
  '-707': {
    code: -707,
    name: 'PKCS12_IMPORT_INVALID_MAC',
    title: 'PKCS#12 Geçersiz MAC',
    description: 'PKCS#12 dosyasındaki MAC geçersiz. Lütfen dosyayı kontrol et.'
  },
  '-708': {
    code: -708,
    name: 'PKCS12_IMPORT_INVALID_FILE',
    title: 'PKCS#12 Geçersiz Dosya',
    description: 'PKCS#12 dosyası geçersiz. Dosyayı kontrol edip tekrar dene.'
  },
  '-709': {
    code: -709,
    name: 'PKCS12_IMPORT_UNSUPPORTED',
    title: 'PKCS#12 Desteklenmiyor',
    description: 'PKCS#12 dosya biçimi desteklenmiyor. Lütfen dosyayı kontrol et.'
  },
  '-710': {
    code: -710,
    name: 'KEY_GENERATION_FAILED',
    title: 'Anahtar Oluşturulamadı',
    description: 'Anahtar oluşturulamadı. Lütfen tekrar dene.'
  },
  '-712': {
    code: -712,
    name: 'PRIVATE_KEY_EXPORT_FAILED',
    title: 'Özel Anahtar Dışa Aktarılamadı',
    description: 'Özel anahtar dışa aktarılamadı. Lütfen tekrar dene.'
  },
  '-713': {
    code: -713,
    name: 'SELF_SIGNED_CERT_GENERATION_FAILED',
    title: 'Kendinden İmzalı Sertifika Oluşturulamadı',
    description: 'Kendinden imzalı sertifika oluşturulamadı. Lütfen tekrar dene.'
  },
  '-714': {
    code: -714,
    name: 'CERT_DATABASE_CHANGED',
    title: 'Sertifika Veritabanı Değişti',
    description: 'Sertifika veritabanı değişti. Lütfen sertifikalarını kontrol et.'
  },
  '-800': {
    code: -800,
    name: 'DNS_MALFORMED_RESPONSE',
    title: 'Hatalı DNS Yanıtı',
    description: 'DNS yanıtı hatalı biçimde. Lütfen DNS ayarlarını kontrol et.'
  },
  '-801': {
    code: -801,
    name: 'DNS_SERVER_REQUIRES_TCP',
    title: 'DNS Sunucusu TCP Gerektiriyor',
    description: 'DNS sunucusu TCP gerektiriyor. Lütfen ağ ayarlarını kontrol et.'
  },
  '-802': {
    code: -802,
    name: 'DNS_SERVER_FAILED',
    title: 'DNS Sunucusu Başarısız',
    description: 'DNS sunucusu yanıt vermedi. Lütfen tekrar dene.'
  },
  '-803': {
    code: -803,
    name: 'DNS_TIMED_OUT',
    title: 'DNS Zaman Aşımı',
    description: 'DNS isteği zaman aşımına uğradı. Lütfen ağ bağlantını kontrol et.'
  },
  '-804': {
    code: -804,
    name: 'DNS_CACHE_MISS',
    title: 'DNS Önbellekte Yok',
    description: 'İstenen DNS kaydı önbellekte bulunamadı. Lütfen tekrar dene.'
  },
  '-805': {
    code: -805,
    name: 'DNS_SEARCH_EMPTY',
    title: 'DNS Araması Boş',
    description: 'DNS araması sonuç döndürmedi. Lütfen DNS ayarlarını kontrol et.'
  },
  '-806': {
    code: -806,
    name: 'DNS_SORT_ERROR',
    title: 'DNS Sıralama Hatası',
    description: 'DNS kayıtları sıralanırken hata oluştu. Lütfen tekrar dene.'
  }
}
