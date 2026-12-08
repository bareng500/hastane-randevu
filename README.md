# Hastane Randevu

Aile üyelerinin hastane/doktor randevularını ortak bir takvimde takip ettiği Expo (React Native) uygulaması. Veriler Firebase Firestore'da tutulur; yeni randevu eklendiğinde bir Cloud Function diğer aile üyelerine push bildirimi gönderir.

## Özellikler

- Aile kodu ile ortak randevu listesi ve takvim görünümü
- Randevu ekleme / düzenleme, hastane ve doktor için otomatik tamamlama
- Randevu hatırlatıcıları (yerel bildirim)
- Yeni randevuda aile üyelerine push bildirimi (Firebase Functions + Expo Push)

## Kurulum

Gerçek erişim bilgileri repoda yoktur. Kendi Firebase / Expo projenizin değerleriyle aşağıdaki dosyaları oluşturun:

| Örnek dosya | Kopyalanacağı yer | İçerik |
| --- | --- | --- |
| `firebase/config.example.ts` | `firebase/config.ts` | Firebase web uygulaması yapılandırması |
| `app.example.json` | `app.json` | Paket adı, EAS proje ID'si, Expo kullanıcı adı |
| `.firebaserc.example` | `.firebaserc` | Firebase proje ID'si |
| `google-services.example.json` | `google-services.json` | Firebase Android yapılandırması |

```bash
npm install
cd functions && npm install && cd ..
npx expo start
```

Cloud Function'ı yayınlamak için: `firebase deploy --only functions`
