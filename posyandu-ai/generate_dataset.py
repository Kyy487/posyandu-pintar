import csv
import os

# Define the rows for the dataset
dataset = [
    # --- BB/U Laki-laki (0-6 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 6, "status": "Normal",
        "rekomendasi": "Berat badan bayi laki-laki Anda normal. Teruskan pemberian ASI Eksklusif sesering mungkin (on demand) tanpa makanan tambahan hingga usia 6 bulan, dan pastikan Ibu mengonsumsi makanan bergizi tinggi."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 6, "status": "Kurang",
        "rekomendasi": "Berat badan bayi laki-laki Anda kurang. Segera konsultasikan ke Bidan atau Puskesmas. Pastikan posisi pelekatan menyusui sudah benar, tingkatkan frekuensi pemberian ASI, dan perhatikan asupan gizi Ibu menyusui."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 6, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan bayi laki-laki Anda sangat kurang (risiko gizi buruk). Wajib segera periksakan ke dokter anak atau Puskesmas terdekat untuk mendapatkan penanganan gizi medis khusus atau PMT pemulihan."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 6, "status": "Risiko Lebih",
        "rekomendasi": "Berat badan bayi laki-laki Anda di atas rata-rata. Tetap berikan ASI Eksklusif tanpa susu formula tambahan. Hindari mengenalkan MPASI dini sebelum usia 6 bulan kecuali atas saran dokter."
    },

    # --- BB/U Laki-laki (7-12 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 7, "usia_max": 12, "status": "Normal",
        "rekomendasi": "Berat badan bayi laki-laki Anda normal. Lanjutkan pemberian ASI ditambah MPASI dengan tekstur lumat hingga lembik secara bertahap, berikan protein hewani seperti hati ayam, telur, atau ikan setiap hari."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 7, "usia_max": 12, "status": "Kurang",
        "rekomendasi": "Berat badan bayi laki-laki Anda kurang. Konsultasikan dengan petugas kesehatan. Tingkatkan kalori MPASI dengan menambahkan lemak tambahan (minyak kelapa/mentega) dan naikkan porsi protein hewani."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 7, "usia_max": 12, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan bayi laki-laki Anda sangat kurang. Segera bawa ke Puskesmas untuk evaluasi penyakit penyerta (seperti ISPA/TBC) dan dapatkan Formula 75/100 serta makanan tambahan pemulihan."
    },
    
    # --- BB/U Laki-laki (13-24 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 13, "usia_max": 24, "status": "Normal",
        "rekomendasi": "Berat badan anak normal. Berikan MPASI dengan menu keluarga (tekstur padat/cincang). Berikan makanan selingan (camilan sehat) 2 kali sehari seperti buah atau puding susu, dan teruskan ASI hingga usia 2 tahun."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 13, "usia_max": 24, "status": "Kurang",
        "rekomendasi": "Berat badan anak kurang. Disarankan konsultasi ke bidan/Puskesmas. Berikan camilan padat gizi di sela makan utama, kurangi pemberian air putih atau teh sebelum makan agar anak tidak kenyang air."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 13, "usia_max": 24, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan anak sangat kurang. Segera periksakan ke Puskesmas atau rumah sakit. Anak memerlukan pemeriksaan medis menyeluruh dan pemberian makanan terapi gizi dari petugas kesehatan."
    },

    # --- BB/U Laki-laki (25-60 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 25, "usia_max": 60, "status": "Normal",
        "rekomendasi": "Berat badan anak normal dan seimbang. Jaga kebersihan tangan sebelum makan untuk mencegah diare, berikan makanan bervariasi mencakup karbohidrat, protein hewani/nabati, sayur, dan buah."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 25, "usia_max": 60, "status": "Kurang",
        "rekomendasi": "Berat badan anak kurang. Evaluasi apakah anak cacingan atau sering sakit. Pastikan porsi makan anak cukup, batasi camilan kemasan (ciki/permen) yang dapat menurunkan nafsu makan utamanya."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "L", "usia_min": 25, "usia_max": 60, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan anak sangat kurang. Harus segera dirujuk ke fasilitas kesehatan/Puskesmas untuk mendapatkan program pemulihan gizi buruk dan mendeteksi adanya infeksi kronis."
    },

    # --- BB/U Perempuan (0-6 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 0, "usia_max": 6, "status": "Normal",
        "rekomendasi": "Berat badan bayi perempuan Anda normal. Cukup berikan ASI Eksklusif secara berkala, perhatikan kecukupan cairan Ibu, serta timbang rutin berat badannya di Posyandu setiap bulan."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 0, "usia_max": 6, "status": "Kurang",
        "rekomendasi": "Berat badan bayi perempuan Anda kurang. Konsultasikan ke petugas medis. Ibu disarankan mengonsumsi makanan pelancar ASI, menyusui bayi hingga payudara terasa kosong agar mendapatkan hindmilk yang kaya lemak."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 0, "usia_max": 6, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan bayi perempuan Anda sangat kurang. Rujuk segera ke Puskesmas. Perlu pengawasan dokter untuk memantau kenaikan berat badan harian dan kecukupan volume ASI."
    },

    # --- BB/U Perempuan (7-12 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 7, "usia_max": 12, "status": "Normal",
        "rekomendasi": "Berat badan bayi perempuan normal. Lanjutkan MPASI dengan variasi rasa dan jenis makanan. Kenalkan protein hewani (ikan, telur, ayam) secara bertahap untuk mendukung perkembangan otak dan fisiknya."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 7, "usia_max": 12, "status": "Kurang",
        "rekomendasi": "Berat badan bayi perempuan kurang. Tambahkan lemak sehat (minyak kelapa, mentega, keju) ke dalam MPASI. Evaluasi jadwal makan anak dan pastikan suasana makan menyenangkan tanpa paksaan."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 7, "usia_max": 12, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan bayi perempuan sangat kurang. Segera bawa ke Puskesmas atau RS untuk skrining kesehatan dan pemberian makanan formula terapi gizi khusus."
    },

    # --- BB/U Perempuan (13-24 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 13, "usia_max": 24, "status": "Normal",
        "rekomendasi": "Berat badan anak perempuan Anda normal. Terapkan jadwal makan teratur (3 kali makan utama, 2 kali selingan). Berikan susu pendamping atau lanjutkan ASI hingga usia 2 tahun."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 13, "usia_max": 24, "status": "Kurang",
        "rekomendasi": "Berat badan anak perempuan kurang. Konsultasikan dengan bidan. Variasikan menu agar anak tertarik makan, kurangi konsumsi jajanan pasar yang kurang higienis atau tinggi pemanis buatan."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 13, "usia_max": 24, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan anak perempuan sangat kurang. Konsultasikan segera dengan dokter spesialis anak di Puskesmas/RS untuk penanganan gizi klinis."
    },

    # --- BB/U Perempuan (25-60 Bulan) ---
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 25, "usia_max": 60, "status": "Normal",
        "rekomendasi": "Berat badan anak perempuan normal. Dukung tumbuh kembangnya dengan mengajak aktif bermain di luar ruangan, batasi waktu menonton layar (screen time), dan pastikan istirahat tidur malam cukup."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 25, "usia_max": 60, "status": "Kurang",
        "rekomendasi": "Berat badan anak perempuan kurang. Coba buat kreasi makanan yang menarik bentuknya. Berikan suplemen vitamin penambah nafsu makan jika diresepkan oleh dokter atau bidan."
    },
    {
        "kategori": "BB/U", "jenis_kelamin": "P", "usia_min": 25, "usia_max": 60, "status": "Sangat Kurang",
        "rekomendasi": "Berat badan anak perempuan sangat kurang. Harus segera ditangani oleh tim asuhan gizi Puskesmas untuk mencegah dampak buruk gizi buruk jangka panjang pada kecerdasan."
    },

    # --- TB/U Laki-laki (0-24 Bulan) ---
    {
        "kategori": "TB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 24, "status": "Normal",
        "rekomendasi": "Tinggi badan bayi laki-laki Anda normal. Lanjutkan pemantauan panjang badan setiap bulan, berikan nutrisi mikro penting (seperti seng dan zat besi) dari MPASI kaya protein hewani."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 24, "status": "Pendek",
        "rekomendasi": "Tinggi badan bayi laki-laki kurang (risiko stunting). Segera konsultasi ke bidan/Puskesmas. Perbaiki asupan nutrisi MPASI dengan protein hewani tinggi (telur, susu, daging) dan jaga higienitas air bersih rumah tangga."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "L", "usia_min": 0, "usia_max": 24, "status": "Sangat Pendek",
        "rekomendasi": "Tinggi badan bayi laki-laki sangat pendek (stunting berat). Segera bawa ke Puskesmas/RS untuk intervensi dini gizi spesifik guna mengejar ketertinggalan tinggi badannya sebelum usia 2 tahun berakhir."
    },

    # --- TB/U Laki-laki (25-60 Bulan) ---
    {
        "kategori": "TB/U", "jenis_kelamin": "L", "usia_min": 25, "usia_max": 60, "status": "Normal",
        "rekomendasi": "Tinggi badan anak normal. Berikan susu tinggi kalsium untuk pertumbuhan tulang, dukung aktivitas fisik aktif (berlari, melompat), dan pastikan anak tidur malam minimal 10-12 jam."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "L", "usia_min": 25, "usia_max": 60, "status": "Pendek",
        "rekomendasi": "Tinggi badan anak kurang (stunting). Konsultasikan ke petugas kesehatan. Berikan makanan padat gizi, batasi camilan junk food, dan lengkapi imunisasi dasar anak secara penuh."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "L", "usia_min": 25, "usia_max": 60, "status": "Sangat Pendek",
        "rekomendasi": "Tinggi badan anak sangat pendek. Diperlukan rujukan ke dokter spesialis anak untuk mengevaluasi hormon pertumbuhan atau penyakit kronis yang menghambat tumbuh kembang fisiknya."
    },

    # --- TB/U Perempuan (0-24 Bulan) ---
    {
        "kategori": "TB/U", "jenis_kelamin": "P", "usia_min": 0, "usia_max": 24, "status": "Normal",
        "rekomendasi": "Panjang badan bayi perempuan Anda normal. Pastikan pemenuhan kebutuhan kalsium dari ASI dan MPASI kaya ikan, telur, atau tahu-tempe untuk menunjang pertumbuhan tulangnya."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "P", "usia_min": 0, "usia_max": 24, "status": "Pendek",
        "rekomendasi": "Panjang badan bayi perempuan kurang (stunting). Konsultasikan ke Puskesmas. Berikan MPASI bervariasi dengan protein hewani, pastikan sanitasi lingkungan bersih, dan hindari paparan asap rokok."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "P", "usia_min": 0, "usia_max": 24, "status": "Sangat Pendek",
        "rekomendasi": "Panjang badan bayi perempuan sangat pendek. Wajib segera dirujuk ke Puskesmas/RS untuk intervensi gizi terpadu agar mencegah dampak kognitif jangka panjang akibat stunting."
    },

    # --- TB/U Perempuan (25-60 Bulan) ---
    {
        "kategori": "TB/U", "jenis_kelamin": "P", "usia_min": 25, "usia_max": 60, "status": "Normal",
        "rekomendasi": "Tinggi badan anak perempuan normal. Tetap berikan asupan kalsium, fosfor, dan vitamin D melalui asupan susu, keju, ikan, sayuran hijau, serta jemur pagi di bawah sinar matahari secara teratur."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "P", "usia_min": 25, "usia_max": 60, "status": "Pendek",
        "rekomendasi": "Tinggi badan anak perempuan kurang. Konsultasikan dengan bidan. Tingkatkan porsi makan bergizi seimbang, pastikan anak tidak cacingan dengan rutin memberikan obat cacing setiap 6 bulan."
    },
    {
        "kategori": "TB/U", "jenis_kelamin": "P", "usia_min": 25, "usia_max": 60, "status": "Sangat Pendek",
        "rekomendasi": "Tinggi badan anak perempuan sangat pendek. Bawa segera ke dokter anak atau Puskesmas untuk evaluasi stunting kronis dan program pemberian nutrisi tambahan medis."
    },

    # --- LILA Ibu Hamil ---
    {
        "kategori": "LILA", "jenis_kelamin": "N/A", "usia_min": 0, "usia_max": 40, "status": "Normal",
        "rekomendasi": "Lingkar lengan atas Anda normal (>= 23.5 cm). Pertahankan asupan makanan bergizi seimbang (karbohidrat kompleks, protein, lemak sehat, serat) untuk menunjang tumbuh kembang janin."
    },
    {
        "kategori": "LILA", "jenis_kelamin": "N/A", "usia_min": 0, "usia_max": 40, "status": "Risiko KEK",
        "rekomendasi": "Lingkar lengan atas Anda < 23.5 cm (risiko Kurang Energi Kronis). Segera periksakan diri ke bidan/Puskesmas. Ibu hamil wajib mengonsumsi PMT (Pemberian Makanan Tambahan) Ibu Hamil dan menambah porsi makan harian."
    },

    # --- Hb Ibu Hamil ---
    {
        "kategori": "Hb", "jenis_kelamin": "N/A", "usia_min": 0, "usia_max": 40, "status": "Normal",
        "rekomendasi": "Kadar hemoglobin Anda normal (>= 11 g/dL). Lanjutkan minum Tablet Tambah Darah (TTD) minimal 90 tablet selama kehamilan dan konsumsi makanan kaya zat besi seperti daging merah, hati, dan bayam."
    },
    {
        "kategori": "Hb", "jenis_kelamin": "N/A", "usia_min": 0, "usia_max": 40, "status": "Anemia",
        "rekomendasi": "Kadar hemoglobin Anda < 11 g/dL (anemia). Segera konsultasikan ke Bidan atau dokter kandungan. Tingkatkan konsumsi makanan sumber zat besi hewani dan minum Tablet Tambah Darah disertai vitamin C agar penyerapan optimal."
    }
]

# Create folder if it doesn't exist
os.makedirs("d:/laragon/www/posyandu/posyandu-ai", exist_ok=True)

# Write to CSV
csv_path = "d:/laragon/www/posyandu/posyandu-ai/posyandu_dataset.csv"
fields = ["kategori", "jenis_kelamin", "usia_min", "usia_max", "status", "rekomendasi"]

with open(csv_path, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    for row in dataset:
        writer.writerow(row)

print(f"Dataset successfully created at: {csv_path}")
