# Rilis MekayaStudio

Jalankan `npm run deploy` dari folder proyek dengan akun Cloudflare yang mengelola `mekayastudio.com`. Untuk salinan proyek yang baru diunduh, gunakan Node.js 22.19+ dan jalankan `npm ci` lebih dahulu.

Perintah rilis membangun 25 halaman, memeriksa metadata dan aset, lalu menerbitkan dua konfigurasi secara berurutan.

- [Situs utama](wrangler.jsonc) menyajikan isi `dist/` di [mekayastudio.com](https://mekayastudio.com/).
- [Worker pengalihan](wrangler.redirects.jsonc) menerima HTTP pada domain utama serta permintaan ke `www.mekayastudio.com`. Respons 301 mempertahankan jalur dan parameter. Cloudflare mengelola DNS dan sertifikat untuk [Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) baru. [Aturan rute HTTP](https://developers.cloudflare.com/workers/configuration/routing/routes/) berlaku khusus pada alamat yang cocok.

Jika tahap kedua gagal, situs utama mungkin sudah terbit. Setelah kendala domain atau izin diselesaikan, tahap kedua bisa diulang dengan `npx wrangler deploy --config wrangler.redirects.jsonc`. Arsip `MekayaStudio-deploy.zip` hanya berisi situs statis. Pengalihan memerlukan konfigurasi Cloudflare di atas.

## Pemeriksaan

- `npm run check:deploy` membangun situs dan melakukan simulasi kedua konfigurasi Wrangler tanpa menerbitkan perubahan.
- Untuk pengujian lokal, jalankan `npx wrangler dev --local --port 8787` setelah build. Jalankan `npm run check:links` serta `npm run check:ui` di terminal lain. Tes UI memakai Chrome lokal.
- Setelah domain aktif, `npm run check:links -- https://mekayastudio.com` membandingkan halaman dan JPEG publik dengan hasil build lokal, memeriksa sitemap, serta menguji pengalihan HTTP dan www.
- Untuk melihat kartu yang benar-benar dibuat WhatsApp, tempel [tautan proyek](https://mekayastudio.com/karya/kepala-bantal/) di kolom pesan dan tunggu hingga 10 detik sebelum mengirim, sesuai [panduan Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews). Jika beranda masih menampilkan hasil lama, uji juga [URL dengan parameter baru](https://mekayastudio.com/?v=3). Alamat kanonis tetap tanpa parameter.
- Pantau [sitemap](https://mekayastudio.com/sitemap.xml) dan status indeks di [Google Search Console](https://search.google.com/search-console). Kelayakan muncul di hasil AI Google bergantung pada indeks dan konten halaman. Lihat [panduan Google](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Untuk ChatGPT Search, pertahankan akses `OAI-SearchBot`. [Dokumentasi OpenAI](https://developers.openai.com/api/docs/bots) menjelaskan pengaturan terpisah untuk `GPTBot`.

## Memperbarui kartu

Sumber judul dan gambar proyek ada di `index.html`. Isi studi kasus ada di [scripts/projects.js](scripts/projects.js). Setelah mengganti visual, jalankan `npm run cards` dengan Chrome lokal dan simpan hasil di `public/og/` bersama kode. Build biasa memakai JPEG yang sudah tersedia. Alamat gambar mendapat versi baru saat isi file berubah.

[Galeri pratinjau](lighthouse-reports/social/index.html) dan [hasil Lighthouse](lighthouse-reports/social/metrics.csv) mendokumentasikan pengujian lokal saat rilis ini disiapkan.
