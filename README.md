Portfolio Vaskya (Next.js)
Taruh foto PNG transparan di public/photo.png
npm install
npm run dev -> http://localhost:3000 Konten ada di lib/data.js. Deploy: push ke GitHub lalu import ke Vercel.

## Thumbnail ribbon

Simpan foto di `public/projects/<id>/thumbnail.webp`, misalnya
`public/projects/bki/thumbnail.webp` untuk PT BKI. Format JPG, PNG, JPEG, dan
AVIF juga didukung. Ukuran 16:10 disarankan, misalnya 1280 × 800 piksel.
ID yang tampil di ribbon adalah `bki`, `sig`, `dw`, `kg`, `fr`, `kc`, `fc`, dan `db`.
Jika thumbnail khusus belum ada, ribbon memakai foto pertama dari galeri proyek
atau ilustrasi bawaan. Jalankan build ulang setelah menambahkan file untuk deployment.
