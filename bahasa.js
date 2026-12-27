/* Ganti bahasa: Indonesia / English / Basa Sunda (lemes). Dipasang per desain (sekarang desain 2).
   Cara kerja: kode app tetap nulis bahasa Indonesia. File ini nerjemahin teks di layar (teks, aria-label,
   placeholder, title, alt) begitu muncul, pakai kamus kalimat tetap + pola kalimat yang ada angkanya.
   Data kamu (nama dompet, kategori dari sheet, catatan transaksi, nama tagihan) sengaja nggak diterjemahin.
   Sunda lemes: draf, sebaiknya dicek penutur asli. */
(function () {
  const FILE = window.KAS_KEY || location.pathname.split('/').pop();
  const KEY = 'kas-bahasa:' + FILE;
  const LANGS = [
    { k: 'id', short: 'ID', name: 'Indonesia', html: 'id' },
    { k: 'en', short: 'EN', name: 'English', html: 'en' },
    { k: 'su', short: 'SU', name: 'Basa Sunda', html: 'su' },
  ];
  let cur = 'id';
  try { cur = localStorage.getItem(KEY) || 'id'; } catch (e) {}
  if (!LANGS.some(l => l.k === cur)) cur = 'id';

  /* ---------- tanggal ---------- */
  const MON = { id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    su: ['Januari', 'Pébruari', 'Maret', 'April', 'Méi', 'Juni', 'Juli', 'Agustus', 'Séptémber', 'Oktober', 'Nopémber', 'Désémber'] };
  const MS = { id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    su: ['Jan', 'Péb', 'Mar', 'Apr', 'Méi', 'Jun', 'Jul', 'Agu', 'Sép', 'Okt', 'Nop', 'Dés'] };
  const DS = { id: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], su: ['Sen', 'Sal', 'Reb', 'Kem', 'Jum', 'Sap', 'Min'] };
  const reMon = new RegExp('\\b(' + MON.id.join('|') + ')\\b', 'g');
  const mon = s => s.replace(reMon, m => MON[cur][MON.id.indexOf(m)]);
  const ms = s => MS[cur][MS.id.indexOf(s)] || s;
  const ds = s => DS[cur][DS.id.indexOf(s)] || s;
  /* angka singkat: 430 rb → 430k, 1,5 jt → 1.5M (Inggris). Sunda: rébu / juta */
  const sh = s => cur === 'en' ? s.replace(/(-?\d+(?:,\d+)?) (rb|jt)/g, (_, n, u) => n.replace(',', '.') + (u === 'rb' ? 'k' : 'M'))
    : cur === 'su' ? s.replace(/(-?\d+(?:,\d+)?) (rb|jt)/g, (_, n, u) => n + (u === 'rb' ? ' rébu' : ' juta')) : s;

  /* ---------- kamus kalimat tetap ---------- */
  const E = {}; // isi: 'teks indo': [english, sunda]
  const add = (id, en, su) => { E[id] = [en, su]; };
  [
    // navigasi & beranda
    ['Beranda', 'Home', 'Tepas'], ['Analisis', 'Insights', 'Analisis'], ['Tagihan', 'Bills', 'Tagihan'], ['Riwayat', 'History', 'Riwayat'],
    ['Menu utama', 'Main menu', 'Ménu utama'], ['Catat', 'Add', 'Catet'], ['Catat pengeluaran', 'Add an expense', 'Catet pengeluaran'],
    ['Kas Rumah', 'Kas Rumah', 'Kas Rumah'], ['Nadhir & Hilda', 'Nadhir & Hilda', 'Nadhir & Hilda'],
    ['Sisa uang', 'Money left', 'Sésa artos'], ['Sembunyikan angka', 'Hide amounts', 'Sumputkeun angka'], ['Tampilkan angka', 'Show amounts', 'Témbongkeun angka'],
    ['Scan nota belanja', 'Scan a receipt', 'Scan nota balanja'], ['Budget kepakai', 'Budget used', 'Anggaran kaanggo'],
    ['Dompet', 'Wallets', 'Dompét'], ['Tambah', 'Add', 'Tambih'], ['Dompet baru', 'New wallet', 'Dompét énggal'],
    ['Transaksi terakhir', 'Latest transactions', 'Transaksi pamungkas'], ['Lihat semua', 'See all', 'Tingali sadayana'],
    ['Tekan tombol catat, isi nominal, pilih kategori. Selesai.', 'Tap add, enter the amount, pick a category. Done.', 'Toél tombol catet, eusian nominal, pilih kategori. Réngsé.'],
    ['Ngambil data dari sheet…', 'Getting data from the sheet…', 'Nuju nyandak data tina sheet…'], ['Biasanya 1 sampai 3 detik.', 'Usually 1 to 3 seconds.', 'Biasana 1 dugi ka 3 detik.'],
    ['Gagal nyambung ke sheet', "Couldn't connect to the sheet", 'Teu tiasa nyambung ka sheet'],
    ['Cek internet kamu. Data yang tadi dicatat tetap aman di HP dan dikirim ulang otomatis.', 'Check your internet. What you just recorded is safe on your phone and will be sent again automatically.', 'Mangga parios internétna. Data anu tadi dicatet tetep aman di HP sareng dikintunkeun deui otomatis.'],
    ['Coba lagi', 'Try again', 'Cobian deui'],
    // dompet detail & analisis
    ['Detail dompet', 'Wallet details', 'Detil dompét'], ['Kembali', 'Back', 'Wangsul'], ['Kembali ke beranda', 'Back to home', 'Wangsul ka tepas'],
    ['Cari transaksi', 'Search transactions', 'Milarian transaksi'], ['Nggak ada yang cocok sama pencarian.', 'Nothing matches your search.', 'Teu aya anu cocog sareng pamilarian.'],
    ['Belum ada transaksi di dompet ini.', 'No transactions in this wallet yet.', 'Teu acan aya transaksi di dompét ieu.'],
    ['Analisis belanja', 'Spending insights', 'Analisis balanja'], ['Pembagian per dompet', 'Split by wallet', 'Babagian per dompét'],
    ['Per hari', 'Per day', 'Per dinten'], ['Rentang', 'Range', 'Rentang'], ['Warna batang ikut warna dompet.', 'Bar colours follow the wallet colours.', 'Warni batang nuturkeun warni dompét.'],
    ['Budget per kategori', 'Budget per category', 'Anggaran per kategori'],
    // tagihan
    ['Pilih bulan', 'Choose month', 'Pilih sasih'], ['Bulan sebelumnya', 'Previous month', 'Sasih sateuacanna'], ['Bulan berikutnya', 'Next month', 'Sasih salajengna'],
    ['Belum ada tagihan', 'No bills yet', 'Teu acan aya tagihan'], ['Tambah tagihan', 'Add a bill', 'Tambih tagihan'], ['Telat', 'Late', 'Telat'],
    ['nominal belum diisi', 'no amount yet', 'nominal kosong'],
    ['masih harus dibayar bulan ini (yang nominalnya udah diisi)', 'still to pay this month (bills with an amount)', 'kantun kedah dibayar sasih ieu (anu nominalna parantos dieusian)'],
    ['Tekan Tambah buat masukin tagihan, misalnya listrik atau wifi.', 'Tap Add to put in a bill, like electricity or wifi.', 'Toél Tambih kanggo ngalebetkeun tagihan, contona listrik atanapi wifi.'],
    ['Nama tagihan', 'Bill name', 'Nami tagihan'], ['Contoh: Listrik', 'E.g. Electricity', 'Contona: Listrik'], ['Saran nama', 'Name ideas', 'Usulan nami'],
    ['Nominal', 'Amount', 'Nominal'], ['Jatuh tempo', 'Due date', 'Jatuh tempo'], ['(tgl)', '(day)', '(tgl)'], ['Ulangi', 'Repeat', 'Malikan'],
    ['Tiap bulan', 'Every month', 'Unggal sasih'], ['Bulan ini aja', 'This month only', 'Sasih ieu wungkul'], ['Perubahan berlaku', 'Change applies to', 'Robihan lumaku'],
    ['Nama tagihannya diisi dulu ya.', 'Please fill in the bill name first.', 'Mangga eusian heula nami tagihanna.'],
    ['Tanggal jatuh tempo antara 1 sampai 31.', 'Due date must be between 1 and 31.', 'Tanggal jatuh tempo antawis 1 dugi ka 31.'],
    ['Gagal nyimpen tagihan di HP ini', "Couldn't save the bill on this phone", 'Teu tiasa nyimpen tagihan di HP ieu'],
    ['Yakin? Tekan sekali lagi', 'Sure? Tap once more', 'Leres? Toél sakali deui'], ['Yakin? Tekan sekali lagi buat hapus', 'Sure? Tap once more to delete', 'Leres? Toél sakali deui kanggo mupus'],
    // panel catat
    ['Tutup panel catat', 'Close the add panel', 'Tutup panel catet'], ['Jenis', 'Type', 'Jinis'], ['Keluar', 'Expense', 'Kaluar'], ['Masuk', 'Income', 'Lebet'],
    ['Scan nota', 'Scan receipt', 'Scan nota'], ['Nominal, tap buat ngetik pakai numpad', 'Amount, tap to type with the keypad', 'Nominal, toél kanggo ngetik nganggo numpad'],
    ['Tap buat ubah nominal', 'Tap to change the amount', 'Toél kanggo ngarobih nominal'], ['Kategori', 'Category', 'Kategori'],
    ['Pilih kategori dulu ya.', 'Please pick a category first.', 'Mangga pilih heula kategorina.'], ['Catatan', 'Note', 'Catetan'], ['(boleh kosong)', '(optional)', '(kénging kosong)'],
    ['Contoh: belanja sayur', 'E.g. vegetables', 'Contona: balanja sayuran'], ['Dicatat oleh', 'Recorded by', 'Dicatet ku'], ['Hapus 1 angka', 'Delete one digit', 'Pupus 1 angka'],
    ['Isi nominal dulu', 'Enter an amount first', 'Eusian heula nominalna'], ['Simpan', 'Save', 'Simpen'], ['Gaji', 'Salary', 'Gajih'], ['Bonus', 'Bonus', 'Bonus'],
    ['Kategori baru', 'New category', 'Kategori énggal'], ['kategori baru', 'new category', 'kategori énggal'], ['Contoh: Kucing, Bensin, Arisan', 'E.g. Cat, Fuel, Savings club', 'Contona: Ucing, Bénsin, Arisan'],
    ['Masuk dompet', 'Goes into wallet', 'Lebet ka dompét'], ['Budget per bulan', 'Monthly budget', 'Anggaran sasasih'], ['(boleh diisi nanti)', '(can fill in later)', '(kénging dieusian engké)'],
    ['Batal', 'Cancel', 'Teu jadi'], ['Tambah kategori', 'Add category', 'Tambih kategori'],
    // editor dompet
    ['Ubah dompet', 'Edit wallet', 'Robih dompét'], ['Tutup', 'Close', 'Tutup'], ['Nama dompet', 'Wallet name', 'Nami dompét'],
    ['Contoh: Kucing, Tabungan, Liburan', 'E.g. Cat, Savings, Holiday', 'Contona: Ucing, Tabungan, Pakansi'], ['Kategori di dompet ini', 'Categories in this wallet', 'Kategori di dompét ieu'],
    ['Nama kategori', 'Category name', 'Nami kategori'], ['Kosongin = sama kayak nama dompet', 'Leave empty = same as wallet name', 'Kosongkeun = sami sareng nami dompét'],
    ['Pindah ke dompet', 'Move to wallet', 'Ngalih ka dompét'], ['Tetap di sini', 'Keep here', 'Tetep di dieu'], ['Hapus kategori', 'Delete category', 'Pupus kategori'],
    ['Batalin', 'Undo', 'Wangsulkeun'], ['dihapus, transaksinya nanti pindah ke Lain-Lain', 'deleted, its transactions will move to Lain-Lain', 'dipupus, transaksina engké ngalih ka Lain-Lain'],
    ['Lain-Lain nggak bisa dihapus, jadi tempat pindahan transaksi.', "Lain-Lain can't be deleted, it catches moved transactions.", 'Lain-Lain teu tiasa dipupus, janten tempat pindahan transaksi.'],
    ['Lain-Lain nggak bisa diganti nama', "Lain-Lain can't be renamed", 'Lain-Lain teu tiasa digentos nami'],
    ['Warna', 'Colour', 'Warni'], ['Emoji', 'Emoji', 'Émoji'], ['(ketik dari keyboard HP, atau pilih di bawah)', '(type from your phone keyboard, or pick below)', '(ketik tina keyboard HP, atanapi pilih di handap)'],
    ['Ketik 1 emoji', 'Type 1 emoji', 'Ketik 1 émoji'], ['Saran emoji', 'Emoji ideas', 'Usulan émoji'],
    ['Itu bukan emoji. Coba buka keyboard emoji di HP (tombol 😊 atau 🌐).', "That's not an emoji. Try the emoji keyboard on your phone (the 😊 or 🌐 key).", 'Éta sanés émoji. Cobian buka keyboard émoji di HP (tombol 😊 atanapi 🌐).'],
    ['Buat dompet', 'Create wallet', 'Damel dompét'], ['Hapus dompet', 'Delete wallet', 'Pupus dompét'], ['Budget belum diisi', 'No budget yet', 'Anggaran teu acan dieusian'],
    ['Nama dompetnya diisi dulu ya.', 'Please fill in the wallet name first.', 'Mangga eusian heula nami dompétna.'],
    ['Nama kategorinya diisi dulu ya.', 'Please fill in the category name first.', 'Mangga eusian heula nami kategorina.'],
    ['Dompet minimal punya 1 kategori. Kalau udah nggak dipakai, hapus dompetnya aja.', "A wallet needs at least 1 category. If you don't use it anymore, just delete the wallet.", 'Dompét sahenteuna kedah gaduh 1 kategori. Upami parantos teu dianggo, pupus waé dompétna.'],
    ['Gagal nyimpen dompet di HP ini', "Couldn't save the wallet on this phone", 'Teu tiasa nyimpen dompét di HP ieu'],
    // grup emoji & nama warna palet
    ['Makan & dapur', 'Food & kitchen', 'Tuang & dapur'], ['Belanja & rumah', 'Shopping & home', 'Balanja & bumi'], ['Pribadi', 'Personal', 'Pribados'],
    ['Kendaraan', 'Vehicles', 'Kendaraan'], ['Hiburan', 'Fun', 'Hiburan'], ['Kesehatan', 'Health', 'Kaséhatan'], ['Anak & hewan', 'Kids & pets', 'Murangkalih & sasatoan'],
    ['Uang & kerja', 'Money & work', 'Artos & padamelan'], ['Ibadah & sosial', 'Worship & giving', 'Ibadah & sosial'], ['Liburan', 'Holiday', 'Pakansi'], ['Lainnya', 'Others', 'Sanésna'],
    ['Arang', 'Charcoal', 'Areng'], ['Abu', 'Grey', 'Kulawu'], ['Langit', 'Sky', 'Langit'], ['Persik', 'Peach', 'Persik'], ['Mawar', 'Rose', 'Mawar'], ['Pasir', 'Sand', 'Keusik'],
    ['Koral', 'Coral', 'Koral'], ['Krem', 'Cream', 'Krém'],
    // scan nota
    ['Tutup scan nota', 'Close receipt scan', 'Tutup scan nota'],
    ['Taruh nota di meja, foto dari atas. Semua tepi masuk, di tempat yang terang.', 'Put the receipt on a table and shoot from above. Keep all edges in, somewhere bright.', 'Simpen nota dina méja, poto ti luhur. Sadaya sisina kedah lebet, di tempat anu caang.'],
    ['Buka kamera', 'Open camera', 'Buka kaméra'], ['Pilih dari galeri', 'Choose from gallery', 'Pilih tina galeri'], ['Coba tanpa foto (demo):', 'Try without a photo (demo):', 'Cobian tanpa poto (démo):'],
    ['Nota contoh', 'Sample receipt', 'Nota conto'], ['Nota buram', 'Blurry receipt', 'Nota burem'], ['Lagi baca nota…', 'Reading the receipt…', 'Nuju maca nota…'],
    ['Foto nota yang lagi dibaca', 'Receipt photo being read', 'Poto nota anu nuju dibaca'], ['Nama toko dan tanggal', 'Store name and date', 'Nami toko sareng tanggal'],
    ['Daftar barang', 'Item list', 'Daptar barang'], ['Total dan diskon', 'Total and discount', 'Total sareng diskon'],
    ['Biasanya 2 sampai 5 detik. Fotonya dikirim ke Gemini lewat jembatan sheet kamu.', 'Usually 2 to 5 seconds. The photo goes to Gemini through your sheet bridge.', 'Biasana 2 dugi ka 5 detik. Potona dikintunkeun ka Gemini ngalangkungan jambatan sheet anjeun.'],
    ['Notanya belum kebaca', "Couldn't read the receipt", 'Notana teu acan kabaca'],
    ['Fotonya kemungkinan buram, gelap, atau notanya kelipat. Coba foto ulang di tempat terang, atau isi manual aja.', 'The photo may be blurry, dark, or the receipt is folded. Try again somewhere bright, or fill it in yourself.', 'Potona sigana burem, poék, atanapi notana kalipet. Cobian poto deui di tempat anu caang, atanapi eusian nyalira waé.'],
    ['Foto ulang', 'Retake photo', 'Poto deui'], ['Isi manual', 'Fill in manually', 'Eusian nyalira'], ['Cek hasil scan', 'Check the scan', 'Parios hasil scan'],
    ['Lihat foto nota lebih besar', 'See the receipt photo bigger', 'Tingali poto nota langkung ageung'], ['Toko', 'Store', 'Toko'], ['Tanggal di nota', 'Date on receipt', 'Tanggal dina nota'],
    ['Demo: isinya contoh nota Borma, bukan hasil baca fotomu. Nanti dibaca Gemini beneran.', 'Demo: this is a sample Borma receipt, not read from your photo. Gemini will read it for real later.', 'Démo: eusina conto nota Borma, sanés hasil maca poto anjeun. Engké dibaca ku Gemini saestuna.'],
    ['Total di nota', 'Receipt total', 'Total dina nota'], ['Dicatat jadi', 'Record as', 'Dicatet janten'], ['1 catatan', '1 record', '1 catetan'], ['Pisah per kategori', 'Split by category', 'Pisah per kategori'],
    ['Barang di nota', 'Items on receipt', 'Barang dina nota'], ['Tambah barang yang kelewat', 'Add a missed item', 'Tambih barang anu kaliwat'],
    ['Nggak ada barang. Total tetap bisa disimpan.', 'No items. You can still save the total.', 'Teu aya barang. Total tetep tiasa disimpen.'],
    ['Diskon dibagi sesuai porsi tiap kategori. Ganti kategori barang di daftar bawah.', 'The discount is split by each category’s share. Change item categories in the list below.', 'Diskon dibagi numutkeun porsi unggal kategori. Gentos kategori barang dina daptar di handap.'],
    ['Ganti kategori barang di daftar bawah.', 'Change item categories in the list below.', 'Gentos kategori barang dina daptar di handap.'],
    ['Isi total dulu', 'Enter the total first', 'Eusian heula totalna'], ['Foto nota', 'Receipt photo', 'Poto nota'], ['Tutup foto', 'Close photo', 'Tutup poto'],
    // tombol bahasa
    // detail transaksi
    ['Detail transaksi', 'Transaction details', 'Detil transaksi'], ['Pemasukan', 'Income', 'Panghasilan'], ['Pengeluaran', 'Expense', 'Pengeluaran'], ['Cicilan', 'Instalment', 'Cicilan'],
    ['Tanggal', 'Date', 'Tanggal'], ['Sumber', 'Source', 'Sumber'], ['Dicatat manual', 'Added manually', 'Dicatet nyalira'], ['Scan nota ·', 'Receipt scan ·', 'Scan nota ·'],
    ['Data lama sheet', 'Old sheet data', 'Data sheet lami'], ['Dari dompet', 'Wallet', 'Tina dompét'], ['Nggak ada daftar barang.', 'No item list.', 'Teu aya daptar barang.'],
    ['Belum nyambung ke sheet (demo)', 'Not connected to the sheet yet (demo)', 'Teu acan nyambung ka sheet (démo)'],
    ['Ubah', 'Edit', 'Robih'], ['Catat lagi', 'Add again', 'Catet deui'], ['Hapus catatan', 'Delete record', 'Pupus catetan'], ['Ubah catatan', 'Edit record', 'Robih catetan'],
    ['Catatan disimpan (demo, belum ke sheet)', 'Record saved (demo, not in the sheet yet)', 'Catetan parantos disimpen (démo, teu acan ka sheet)'],
    ['Tersimpan di HP, belum nyambung ke sheet', 'Saved on this phone, not connected to the sheet yet', 'Kasimpen di HP, teu acan nyambung ka sheet'],
    ['Catatan disimpan', 'Record saved', 'Catetan parantos disimpen'],
    // scan pakai Gemini (app asli)
    ['Pasang Gemini dulu', 'Set up Gemini first', 'Pasang Gemini heula'], ['Kunci Gemini', 'Gemini key', 'Konci Gemini'],
    ['Biar scan nota bisa baca foto beneran, Kas Rumah butuh kunci Gemini gratis dari akun Google kamu.', 'To read real receipt photos, Kas Rumah needs a free Gemini key from your Google account.', 'Supados scan nota tiasa maca poto saestuna, Kas Rumah peryogi konci Gemini gratis tina akun Google anjeun.'],
    ['Buka', 'Open', 'Buka'], ['pakai Gmail pribadi.', 'with your personal Gmail.', 'nganggo Gmail pribados.'], ['Tap', 'Tap', 'Toél'], [', lalu salin kuncinya.', ', then copy the key.', ', teras salin koncina.'],
    ['Tempel di bawah, lalu tap Simpan.', 'Paste it below, then tap Save.', 'Témpélkeun di handap, teras toél Simpen.'],
    ['Kunci udah tersimpan, tempel baru buat ganti', 'Key saved, paste a new one to replace it', 'Konci parantos kasimpen, témpélkeun anu énggal kanggo ngagentos'], ['Tempel kunci di sini', 'Paste the key here', 'Témpélkeun konci di dieu'],
    ['Kunci cuma disimpan di HP ini. Jalur gratis Gemini boleh dipakai Google buat ngelatih AI-nya, jadi hindari scan nota yang ada nama, alamat, atau nomor kartu.', 'The key is only stored on this phone. Gemini’s free tier may be used by Google to train its AI, so avoid scanning receipts with names, addresses, or card numbers.', 'Konci ngan disimpen di HP ieu. Jalur gratis Gemini kénging dianggo ku Google kanggo ngalatih AI-na, janten ulah scan nota anu aya nami, alamat, atanapi nomer kartu.'],
    ['Simpan kunci', 'Save key', 'Simpen konci'], ['Hapus kunci dari HP ini', 'Remove the key from this phone', 'Pupus konci tina HP ieu'], ['Lagi ngecek kunci…', 'Checking the key…', 'Nuju mariksa konci…'],
    ['Kuncinya ditempel dulu ya.', 'Please paste the key first.', 'Mangga témpélkeun heula koncina.'], ['Kunci belum bisa dipakai. Coba lagi.', "The key can't be used yet. Try again.", 'Konci teu acan tiasa dianggo. Cobian deui.'],
    ['Gemini siap dipakai', 'Gemini is ready', 'Gemini parantos siap'], ['Kunci Gemini dihapus dari HP ini', 'Gemini key removed from this phone', 'Konci Gemini dipupus tina HP ieu'], ['Dibaca pakai Gemini', 'Read with Gemini', 'Dibaca nganggo Gemini'],
    ['Biasanya 3 sampai 10 detik. Fotonya dikirim ke Gemini.', 'Usually 3 to 10 seconds. The photo is sent to Gemini.', 'Biasana 3 dugi ka 10 detik. Potona dikintunkeun ka Gemini.'],
    ['Ganti kunci Gemini', 'Change Gemini key', 'Gentos konci Gemini'],
    ['Kunci Gemini nggak dikenal', 'Gemini key not recognised', 'Konci Gemini teu dikenal'], ['Kuncinya salah atau udah dihapus. Cek lagi di AI Studio, lalu tempel ulang.', 'The key is wrong or was deleted. Check AI Studio, then paste it again.', 'Koncina lepat atanapi parantos dipupus. Parios deui di AI Studio, teras témpélkeun deui.'],
    ['Jatah gratis Gemini lagi habis', 'Gemini’s free quota is used up', 'Jatah gratis Gemini nuju séép'], ['Tunggu sebentar atau coba lagi besok. Sementara itu bisa isi manual dulu.', 'Wait a bit or try again tomorrow. Meanwhile you can fill it in manually.', 'Antosan sakedap atanapi cobian deui énjing. Samentawis tiasa dieusian nyalira heula.'],
    ['Nggak ada internet', 'No internet', 'Teu aya internét'], ['Scan nota butuh internet. Coba lagi kalau sinyal udah ada, atau isi manual dulu.', 'Receipt scan needs internet. Try again when you have signal, or fill it in manually.', 'Scan nota peryogi internét. Cobian deui upami sinyal parantos aya, atanapi eusian nyalira heula.'],
    ['Fotonya kemungkinan buram, gelap, kepotong, atau bukan nota. Coba foto ulang di tempat terang.', 'The photo may be blurry, dark, cropped, or not a receipt. Try again somewhere bright.', 'Potona sigana burem, poék, kapotong, atanapi sanés nota. Cobian poto deui di tempat anu caang.'],
    ['Gemini bingung bacanya. Coba foto ulang lebih dekat dan lurus.', 'Gemini couldn’t make sense of it. Try a closer, straighter photo.', 'Gemini bingung macana. Cobian poto deui langkung caket sareng lempeng.'],
    ['Fotonya nggak bisa dibuka', "Couldn't open the photo", 'Potona teu tiasa dibuka'], ['Coba pilih foto lain atau foto ulang.', 'Try another photo or retake it.', 'Cobian pilih poto sanés atanapi poto deui.'],
    ['Gemini lagi nggak bisa dipakai', "Gemini can't be used right now", 'Gemini nuju teu tiasa dianggo'], ['Model Gemini buat baca gambar nggak ketemu di akun ini. Coba lagi nanti.', 'No Gemini model that reads images was found on this account. Try again later.', 'Modél Gemini kanggo maca gambar teu kapendak di akun ieu. Cobian deui engké.'],
    ['Gemini lagi error', 'Gemini is having trouble', 'Gemini nuju error'], ['Coba lagi sebentar lagi, atau isi manual dulu.', 'Try again in a moment, or fill it in manually.', 'Cobian deui sakedap deui, atanapi eusian nyalira heula.'],
    // sambungan sheet + pengaturan
    ['Pengaturan', 'Settings', 'Setélan'], ['Google Sheet', 'Google Sheet', 'Google Sheet'], ['Scan nota', 'Scan receipt', 'Scan nota'],
    ['Belum nyambung ke sheet', 'Not connected to the sheet', 'Teu acan nyambung ka sheet'], ['Nyambung ke sheet', 'Connected to the sheet', 'Nyambung ka sheet'],
    ['Kode sambung udah nggak berlaku. Tempel kode baru.', 'The connect code is no longer valid. Paste a new one.', 'Kode sambung parantos teu lumaku. Témpélkeun kode énggal.'],
    ['Lagi ngirim ke sheet…', 'Sending to the sheet…', 'Nuju ngintunkeun ka sheet…'], ['Nggak ada internet, data disimpan di HP dulu', 'No internet, saved on the phone for now', 'Teu aya internét, data disimpen di HP heula'],
    ['Samain sekarang', 'Sync now', 'Samikeun ayeuna'], ['Kode buat HP lain', 'Code for another phone', 'Kode kanggo HP sanés'], ['Putuskan dari sheet', 'Disconnect from the sheet', 'Pegatkeun tina sheet'],
    ['Kode sambung', 'Connect code', 'Kode sambung'], ['Tempel kode atau link sambung di sini', 'Paste the code or link here', 'Témpélkeun kode atanapi link di dieu'], ['Sambungkan', 'Connect', 'Sambungkeun'],
    ['Lagi nyambung…', 'Connecting…', 'Nuju nyambung…'], ['Lagi nyamain…', 'Syncing…', 'Nuju nyamikeun…'], ['Udah sama dengan sheet', 'In sync with the sheet', 'Parantos sami sareng sheet'],
    ['Kode disalin. Tempel di Pengaturan HP lain.', 'Code copied. Paste it in Settings on the other phone.', 'Kode disalin. Témpélkeun di Setélan HP sanés.'],
    ['Yakin? Tekan sekali lagi buat putuskan', 'Sure? Tap once more to disconnect', 'Leres? Toél sakali deui kanggo megatkeun'],
    ['Kas Rumah diputus dari sheet. Catatan tetap ada di HP.', 'Kas Rumah is disconnected. Records stay on the phone.', 'Kas Rumah dipegatkeun tina sheet. Catetan tetep aya di HP.'],
    ['Pakai kunci Gemini yang ada di sheet. HP ini nggak perlu kunci.', 'Uses the Gemini key in the sheet. This phone needs no key.', 'Nganggo konci Gemini anu aya di sheet. HP ieu teu peryogi konci.'],
    ['Pakai kunci Gemini yang tersimpan di HP ini.', 'Uses the Gemini key saved on this phone.', 'Nganggo konci Gemini anu kasimpen di HP ieu.'], ['Belum ada kunci Gemini.', 'No Gemini key yet.', 'Teu acan aya konci Gemini.'],
    ['Pasang kunci Gemini', 'Add Gemini key', 'Pasang konci Gemini'], ['Dibaca pakai Gemini lewat sheet', 'Read with Gemini via the sheet', 'Dibaca nganggo Gemini ngalangkungan sheet'],
    ['Kodenya nggak valid. Salin ulang dari Apps Script.', 'The code is invalid. Copy it again from Apps Script.', 'Kodena teu valid. Salin deui tina Apps Script.'],
    ['Kodenya udah nggak berlaku. Jalankan linkSambung lagi.', 'The code is no longer valid. Run linkSambung again.', 'Kodena parantos teu lumaku. Jalankeun linkSambung deui.'],
    ['Nggak bisa ngehubungin sheet. Cek internet, atau pastiin Apps Script udah di-Deploy sebagai Web app (akses: Anyone).', "Can't reach the sheet. Check the internet, or make sure Apps Script is deployed as a Web app (access: Anyone).", 'Teu tiasa ngahubungan sheet. Parios internét, atanapi pastikeun Apps Script parantos di-Deploy janten Web app (aksés: Anyone).'],
    ['Tersimpan di sheet', 'Saved in the sheet', 'Kasimpen di sheet'], ['Nunggu dikirim ke sheet', 'Waiting to be sent to the sheet', 'Ngantosan dikintunkeun ka sheet'], ['Belum masuk sheet, nanti disamain lagi', 'Not in the sheet yet, will sync later', 'Teu acan lebet sheet, engké disamikeun deui'],
    ['File:', 'File:', 'File:'], ['Cukup sekali per HP, data kamu dan Hilda jadi gabung.', 'Once per phone, and your data and Hilda’s are combined.', 'Cekap sakali per HP, data anjeun sareng Hilda ngahiji.'], ['Tempel', 'Paste', 'Témpélkeun'], ['dari Apps Script (fungsi linkSambung).', 'from Apps Script (the linkSambung function).', 'tina Apps Script (fungsi linkSambung).'],
    ['Kode ini pakai alamat tes Apps Script (/dev), jadi HP nggak bisa masuk. Di Apps Script: Deploy → Manage deployments → salin URL Web app (/exec) → tempel di URL_WEB_APP → simpan → jalankan linkSambung lagi.', "This code uses the Apps Script test address (/dev), so phones can't get in. In Apps Script: Deploy → Manage deployments → copy the Web app URL (/exec) → paste it in URL_WEB_APP → save → run linkSambung again.", 'Kode ieu nganggo alamat tés Apps Script (/dev), janten HP teu tiasa lebet. Di Apps Script: Deploy → Manage deployments → salin URL Web app (/exec) → témpélkeun di URL_WEB_APP → simpen → jalankeun linkSambung deui.'],
    ['Gemini lagi rame banget', 'Gemini is very busy right now', 'Gemini nuju rame pisan'],
    ['Server Gemini gratisan lagi penuh. Ini dari Google, bukan salah kamu. Coba lagi beberapa menit lagi, atau isi manual dulu.', "Gemini’s free servers are full. That’s on Google’s side, not you. Try again in a few minutes, or fill it in manually.", 'Server Gemini gratisan nuju pinuh. Ieu ti Google, sanés lepat anjeun. Cobian deui sababaraha menit deui, atanapi eusian nyalira heula.'],
    ['Ganti bahasa', 'Change language', 'Gentos basa'], ['Bahasa', 'Language', 'Basa'],
  ].forEach(r => add(...r));

  /* ---------- pola kalimat yang ada angka / nama ---------- */
  const inner = s => tr(s) || s;
  const T = (en, su) => cur === 'en' ? en : su;
  const thisMonth = s => s === 'bulan ini' ? T('this month', 'sasih ieu') : T('in ' + mon(s), mon(s));
  const RULES = [
    [/^Sisa uang (.+)$/, m => T('Money left · ' + mon(m[1]), 'Sésa artos ' + mon(m[1]))],
    [/^(Rp[\d.\-•]+) per hari · (\d+) hari lagi$/, m => T(`${m[1]} a day · ${m[2]} days left`, `${m[1]} sadinten · kantun ${m[2]} dinten deui`)],
    [/^(\d+)% dari (.+)$/, m => T(`${m[1]}% of ${sh(m[2])}`, `${m[1]}% tina ${sh(m[2])}`)],
    [/^kepakai · sisa (.+)$/, m => T(`spent · ${sh(m[1])} left`, `kaanggo · sésa ${sh(m[1])}`)],
    [/^sisa (.+) dari (.+)$/, m => T(`${sh(m[1])} left of ${sh(m[2])}`, `sésa ${sh(m[1])} tina ${sh(m[2])}`)],
    [/^sisa (.+)$/, m => T(`${sh(m[1])} left`, `sésa ${sh(m[1])}`)],
    [/^Nyambung ke sheet · disamain (.+)$/, m => T(`Connected to the sheet · synced ${m[1]}`, `Nyambung ka sheet · disamikeun ${m[1]}`)],
    [/^(\d+) catatan nunggu internet buat dikirim ke sheet$/, m => T(`${m[1]} records waiting for internet to reach the sheet`, `${m[1]} catetan ngantosan internét kanggo dikintunkeun ka sheet`)],
    [/^Nyambung ke sheet (.+)$/, m => T(`Connected to the sheet ${m[1]}`, `Nyambung ka sheet ${m[1]}`)],
    [/^Gagal nyambung: (.+)$/, m => T(`Couldn't connect: ${m[1]}`, `Gagal nyambung: ${m[1]}`)],
    [/^lebih (.+) dari (.+)$/, m => T(`${sh(m[1])} over ${sh(m[2])}`, `langkung ${sh(m[1])} tina ${sh(m[2])}`)],
    [/^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu), (\d+) (\w+) (\d{4})$/, m => { const D = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], i = D.indexOf(m[1]);
      return `${T(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i], ['Senén', 'Salasa', 'Rebo', 'Kemis', 'Jumaah', 'Saptu', 'Minggu'][i])}, ${m[2]} ${mon(m[3])} ${m[4]}`; }],
    [/^Budget (.+) bulan ini$/, m => T(`${m[1]} budget this month`, `Anggaran ${m[1]} sasih ieu`)],
    [/^Catatan ini (\d+)% dari budget sebulan\.$/, m => T(`This is ${m[1]}% of the monthly budget.`, `Catetan ieu ${m[1]}% tina anggaran sabulan.`)],
    [/^Bulan ini (\d+)× “(.+)”$/, m => T(`${m[1]}× “${m[2]}” this month`, `Sasih ieu ${m[1]}× “${m[2]}”`)],
    [/^Bulan ini (\d+)× di (.+)$/, m => T(`${m[1]}× in ${m[2]} this month`, `Sasih ieu ${m[1]}× di ${m[2]}`)],
    [/^total (Rp[\d.]+)$/, m => `total ${m[1]}`],
    [/^(.+) dicatat lagi buat hari ini \(demo\)$/, m => T(`${m[1]} added again for today (demo)`, `${m[1]} dicatet deui kanggo dinten ieu (démo)`)],
    [/^lebih (.+)$/, m => T(`${sh(m[1])} over`, `langkung ${sh(m[1])}`)],
    [/^(-?[\d.,]+(?: rb| jt)?) \/ (-?[\d.,]+(?: rb| jt)?)$/, m => `${sh(m[1])} / ${sh(m[2])}`],
    [/^-?\d+(?:,\d+)? (rb|jt)$/, m => sh(m[0])],
    [/^(Sen|Sel|Rab|Kam|Jum|Sab|Min), (\d+) (\w+)(.*)$/, m => `${ds(m[1])}, ${m[2]} ${ms(m[3])}${m[4]}`],
    [/^(\d+) sampai (\d+)(?: (\w+))?$/, m => T(`${m[1]} to ${m[2]}`, `${m[1]} dugi ${m[2]}`) + (m[3] ? ' ' + ms(m[3]) : '')],
    [/^(\d+) (Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des)$/, m => `${m[1]} ${ms(m[2])}`],
    [/^(\d+) (\w+) belum lewat$/, m => `${m[1]} ${mon(m[2])} ` + T('not yet', 'teu acan')],
    [/^(\d+) (\w+)( Rp[\d.]+)?$/, m => MON.id.includes(m[2]) ? `${m[1]} ${mon(m[2])}${m[3] || ''}` : null],
    [/^(\w+) (\d{4})$/, m => MON.id.includes(m[1]) ? `${mon(m[1])} ${m[2]}` : null],
    [/^Belum ada catatan di (.+)\.$/, m => T(`No records in ${mon(m[1])} yet.`, `Teu acan aya catetan dina ${mon(m[1])}.`)],
    [/^Total keluar (.+)$/, m => T(`Total spent · ${mon(m[1])}`, `Total kaluar ${mon(m[1])}`)],
    [/^Budget (Rp[\d.]+) per bulan$/, m => T(`Budget ${m[1]} a month`, `Anggaran ${m[1]} sasasih`)],
    [/^Total (Rp[\d.]+)$/, m => `Total ${m[1]}`],
    [/^Budget per bulan (.+)$/, m => T(`Monthly budget for ${inner(m[1])}`, `Anggaran sasasih kanggo ${inner(m[1])}`)],
    [/^Pilihan lain buat (.+)$/, m => T(`More options for ${inner(m[1])}`, `Pilihan sanés kanggo ${inner(m[1])}`)],
    [/^Nama kategori (\d+)$/, m => T(`Category name ${m[1]}`, `Nami kategori ${m[1]}`)],
    [/^Nama barang (\d+)$/, m => T(`Item name ${m[1]}`, `Nami barang ${m[1]}`)],
    [/^Hapus (\w+) aja$/, m => MON.id.includes(m[1]) ? T(`Delete ${mon(m[1])} only`, `Pupus ${mon(m[1])} wungkul`) : null],
    [/^Hapus mulai (\w+) dan seterusnya$/, m => T(`Delete from ${mon(m[1])} onward`, `Pupus ti ${mon(m[1])} saterasna`)],
    [/^(\w+) aja$/, m => MON.id.includes(m[1]) ? T(`${mon(m[1])} only`, `${mon(m[1])} wungkul`) : null],
    [/^Mulai (\w+) dan seterusnya$/, m => T(`From ${mon(m[1])} onward`, `Ti ${mon(m[1])} saterasna`)],
    [/^Harga (.+)$/, m => T(`Price of ${m[1]}`, `Harga ${m[1]}`)],
    [/^Kategori (.+) udah ada di dompet (.+)\.$/, m => T(`Category ${m[1]} already exists in ${m[2]}.`, `Kategori ${m[1]} parantos aya di dompét ${m[2]}.`)],
    [/^Kategori (.+) udah ada\.$/, m => T(`Category ${m[1]} already exists.`, `Kategori ${m[1]} parantos aya.`)],
    [/^Kategori (.+) dobel\. Pakai nama lain\.$/, m => T(`Category ${m[1]} is listed twice. Use another name.`, `Kategori ${m[1]} kembar. Mangga anggo nami sanés.`)],
    [/^Kategori (.+) ditambah ke dompet (.+)$/, m => T(`Category ${m[1]} added to ${m[2]}`, `Kategori ${m[1]} parantos ditambihkeun ka dompét ${m[2]}`)],
    [/^(.+) dipakai buat pemasukan\. Pakai nama lain\.$/, m => T(`${m[1]} is used for income. Use another name.`, `${m[1]} dianggo kanggo panghasilan. Mangga anggo nami sanés.`)],
    [/^Kategori (.+)$/, m => T(`Category for ${m[1]}`, `Kategori ${m[1]}`)],
    [/^Catat di (.+)$/, m => T(`Add to ${m[1]}`, `Catet di ${m[1]}`)],
    [/^Transaksi (.+)$/, m => T(`${m[1]} transactions`, `Transaksi ${m[1]}`)],
    [/^Ubah dompet (.+)$/, m => T(`Edit wallet ${m[1]}`, `Robih dompét ${m[1]}`)],
    [/^(Tagihan baru|Ubah tagihan) · (.+)$/, m => (m[1] === 'Tagihan baru' ? T('New bill', 'Tagihan énggal') : T('Edit bill', 'Robih tagihan')) + ' · ' + mon(m[2])],
    [/^Ubah tagihan (.+)$/, m => T(`Edit bill ${m[1]}`, `Robih tagihan ${m[1]}`)],
    [/^Pindah ke (.+) waktu disimpan$/, m => T(`Moves to ${m[1]} when saved`, `Ngalih ka ${m[1]} nalika disimpen`)],
    [/^Pengeluaran (.+) per hari, 1 sampai (\d+) Juni\. Pakai panah kiri kanan buat pindah hari\.$/, m => T(`${m[1]} spending per day, 1 to ${m[2]} June. Use the left and right arrows to move between days.`, `Pengeluaran ${m[1]} per dinten, 1 dugi ${m[2]} Juni. Anggo panah kénca katuhu kanggo ngalih dinten.`)],
    [/^(\d+) dari (\d+) lunas$/, m => T(`${m[1]} of ${m[2]} paid`, `${m[1]} tina ${m[2]} lunas`)],
    [/^masih harus dibayar di (.+) \(yang nominalnya udah diisi\)$/, m => T(`still to pay in ${mon(m[1])} (bills with an amount)`, `kantun kedah dibayar dina ${mon(m[1])} (anu nominalna parantos dieusian)`)],
    [/^Semua tagihan (.+) udah lunas\.$/, m => T(`All bills ${thisMonth(m[1])} are paid.`, `Sadaya tagihan ${thisMonth(m[1])} parantos lunas.`)],
    [/^Belum ada tagihan di (.+)\.$/, m => T(`No bills in ${mon(m[1])} yet.`, `Teu acan aya tagihan dina ${mon(m[1])}.`)],
    [/^(Tiap bulan|Bulan ini aja)( · tgl (\d+))?( ·)?$/, m => (m[1] === 'Tiap bulan' ? T('Every month', 'Unggal sasih') : T('This month only', 'Sasih ieu wungkul')) + (m[2] ? T(' · due ' + m[3], ' · tgl ' + m[3]) : '') + (m[4] || '')],
    [/^(Rp[\d.]+) · (.+) tercatat$/, m => T(`${m[1]} · ${m[2]} saved`, `${m[1]} · ${m[2]} parantos kacatet`)],
    [/^(.+) dicatat lagi buat hari ini$/, m => T(`${m[1]} added again for today`, `${m[1]} dicatet deui kanggo dinten ieu`)],
    [/^(Rp[\d.]+) · (.+) tercatat \(demo, belum ke sheet\)$/, m => T(`${m[1]} · ${m[2]} saved (demo, not in the sheet yet)`, `${m[1]} · ${m[2]} parantos kacatet (démo, teu acan ka sheet)`)],
    [/^(\d+) catatan dari nota (.+) tersimpan \(demo, belum ke sheet\)$/, m => T(`${m[1]} records from the ${m[2]} receipt saved (demo, not in the sheet yet)`, `${m[1]} catetan tina nota ${m[2]} parantos disimpen (démo, teu acan ka sheet)`)],
    [/^(Rp[\d.]+) · (.+) dari nota (.+) tersimpan \(demo\)$/, m => T(`${m[1]} · ${m[2]} from the ${m[3]} receipt saved (demo)`, `${m[1]} · ${m[2]} tina nota ${m[3]} parantos disimpen (démo)`)],
    [/^Tema (.+) dipakai$/, m => T(`${m[1]} theme on`, `Téma ${m[1]} dianggo`)],
    [/^Ganti ke tema (.+)$/, m => T(`Switch to the ${m[1]} theme`, `Gentos ka téma ${m[1]}`)],
    [/^Tema (\w+)$/, m => T(`${m[1]} theme`, `Téma ${m[1]}`)],
    [/^Dompet (.+) dihapus(?:, (\d+) transaksi dipindah ke Lain-Lain)?$/, m => T(`Wallet ${m[1]} deleted` + (m[2] ? `, ${m[2]} transactions moved to Lain-Lain` : ''), `Dompét ${m[1]} dipupus` + (m[2] ? `, ${m[2]} transaksi dialihkeun ka Lain-Lain` : ''))],
    [/^Dompet (.+) (dibuat|disimpan)(?:, (\d+) kategori dipindah)?$/, m => T(`Wallet ${m[1]} ${m[2] === 'dibuat' ? 'created' : 'saved'}` + (m[3] ? `, ${m[3]} categories moved` : ''), `Dompét ${m[1]} parantos ${m[2] === 'dibuat' ? 'didamel' : 'disimpen'}` + (m[3] ? `, ${m[3]} kategori dialihkeun` : ''))],
    [/^Udah ada dompet bernama (.+)\.$/, m => T(`There's already a wallet called ${m[1]}.`, `Parantos aya dompét nami ${m[1]}.`)],
    [/^Udah ada tagihan (.+) di (.+)\.$/, m => T(`There's already a ${m[1]} bill in ${mon(m[2])}.`, `Parantos aya tagihan ${m[1]} dina ${mon(m[2])}.`)],
    [/^(.+) ditandai lunas$/, m => T(`${m[1]} marked as paid`, `${m[1]} parantos ditandaan lunas`)],
    [/^(.+) balik ke belum lunas$/, m => T(`${m[1]} back to unpaid`, `${m[1]} wangsul ka teu acan lunas`)],
    [/^(.+) ditambah ke tagihan tiap bulan$/, m => T(`${m[1]} added to monthly bills`, `${m[1]} parantos ditambihkeun ka tagihan unggal sasih`)],
    [/^(.+) ditambah ke (\w+ \d{4})$/, m => T(`${m[1]} added to ${mon(m[2])}`, `${m[1]} parantos ditambihkeun ka ${mon(m[2])}`)],
    [/^(.+) dihapus mulai (.+)$/, m => T(`${m[1]} deleted from ${mon(m[2])} onward`, `${m[1]} dipupus ti ${mon(m[2])} saterasna`)],
    [/^(.+) dihapus dari daftar$/, m => T(`${m[1]} removed from the list`, `${m[1]} dipupus tina daptar`)],
    [/^(.+) dihapus dari (\w+ \d{4})$/, m => T(`${m[1]} deleted from ${mon(m[2])}`, `${m[1]} dipupus tina ${mon(m[2])}`)],
    [/^(.+) dihapus$/, m => T(`${m[1]} deleted`, `${m[1]} dipupus`)],
    [/^(.+) disimpan$/, m => T(`${m[1]} saved`, `${m[1]} parantos disimpen`)],
    [/^(\d+) barang · (Rp[\d.]+)$/, m => T(`${m[1]} items · ${m[2]}`, `${m[1]} barang · ${m[2]}`)],
    [/^Cocok: barang (Rp[\d.]+)(?: dikurangi diskon (Rp[\d.]+))? = total\.$/, m => T(`Matches: items ${m[1]}${m[2] ? ' minus discount ' + m[2] : ''} = total.`, `Cocog: barang ${m[1]}${m[2] ? ' dikirangan diskon ' + m[2] : ''} = total.`)],
    [/^Jumlah barang (Rp[\d.]+)(?: − diskon (Rp[\d.]+))? beda (Rp[\d.]+) dari total\. Cek lagi harga atau totalnya ya\.$/, m => T(`Items ${m[1]}${m[2] ? ' − discount ' + m[2] : ''} are ${m[3]} off the total. Please check the prices or the total.`, `Jumlah barang ${m[1]}${m[2] ? ' − diskon ' + m[2] : ''} béda ${m[3]} tina total. Mangga parios deui harga atanapi totalna.`)],
    [/^Simpan (\d+) catatan · (Rp[\d.]+)$/, m => T(`Save ${m[1]} records · ${m[2]}`, `Simpen ${m[1]} catetan · ${m[2]}`)],
    [/^Simpan (Rp[\d.\-]+)$/, m => T(`Save ${m[1]}`, `Simpen ${m[1]}`)],
    [/^Hapus (.+)$/, m => T(`Delete ${m[1]}`, `Pupus ${m[1]}`)],
  ];
  function tr(s) {
    if (cur === 'id') return null;
    const i = cur === 'en' ? 0 : 1;
    if (E[s]) return E[s][i];
    for (const [re, fn] of RULES) { const m = s.match(re); if (m) { const out = fn(m); if (out != null) return out; } }
    return null;
  }

  /* ---------- terapin ke layar ---------- */
  const TXT = new WeakMap(); // text node → { src, out }
  const ATT = new WeakMap(); // elemen → { attr: { src, out } }
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  const ALWAYS = ['Nama dompet']; // teks contoh di tempat data (preview dompet kosong)
  const SKIP = 'script,style,input,textarea,.d-data,.d-note,.tx-m b,.bn-t,.s-cat[data-cat],.s-ncw,.k-name,.sc-name,.wal-n,.e-prev-t b,.tl,.whead small,.emo,.lang-menu';
  function doText(n) {
    const p = n.parentElement; if (!p) return;
    const st = TXT.get(n); let src = n.nodeValue;
    if (p.closest(SKIP) && !ALWAYS.includes((st && n.nodeValue === st.out ? st.src : src).trim())) return;
    if (st && n.nodeValue === st.out) src = st.src; // masih hasil terjemahan kita → pakai teks asli
    const lead = src.match(/^\s*/)[0], trail = src.match(/\s*$/)[0], core = src.trim();
    if (!core || !/[a-zA-Z]/.test(core)) return;
    const t = tr(core), out = t == null ? src : lead + t + trail;
    TXT.set(n, { src, out });
    if (n.nodeValue !== out) n.nodeValue = out;
  }
  function doAttrs(el) {
    let st = ATT.get(el); if (!st) { st = {}; ATT.set(el, st); }
    ATTRS.forEach(a => { if (!el.hasAttribute(a)) return; const v = el.getAttribute(a); let src = v;
      if (st[a] && v === st[a].out) src = st[a].src;
      const t = tr(src.trim()), out = t == null ? src : t; st[a] = { src, out }; if (v !== out) el.setAttribute(a, out); });
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    if (root.matches && root.matches('script,style')) return;
    doAttrs(root); root.querySelectorAll('*').forEach(doAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) doText(n);
  }
  let busy = false;
  const mo = new MutationObserver(list => {
    if (busy) return; busy = true;
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
    }
    mo.takeRecords(); busy = false;
  });
  function startObs() { mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); }

  /* ---------- tombol + menu pilihan ---------- */
  const L = () => LANGS.find(l => l.k === cur);
  function button() {
    return `<button class="round lang-btn" type="button" data-lang-btn aria-haspopup="true" aria-expanded="false" aria-label="Ganti bahasa"><span class="lang-code">${L().short}</span></button>`;
  }
  let menu = null;
  function openMenu(btn) {
    if (menu) return closeMenu();
    menu = document.createElement('div'); menu.className = 'lang-menu'; menu.setAttribute('role', 'menu');
    menu.innerHTML = LANGS.map(l => `<button type="button" role="menuitemradio" aria-checked="${l.k === cur}" data-lang="${l.k}" lang="${l.html}"><b>${l.short}</b><span>${l.name}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('');
    document.body.appendChild(menu);
    const r = btn.getBoundingClientRect();
    menu.style.top = (r.bottom + 8) + 'px'; menu.style.right = Math.max(12, innerWidth - r.right) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => menu && menu.classList.add('on'));
    (menu.querySelector('[aria-checked="true"]') || menu.querySelector('button')).focus();
  }
  function closeMenu(focusBtn) {
    if (!menu) return; const m = menu; menu = null; m.classList.remove('on'); setTimeout(() => m.remove(), 180);
    const b = document.querySelector('[data-lang-btn]'); if (b) { b.setAttribute('aria-expanded', 'false'); focusBtn && b.focus(); }
  }
  function setLang(k) {
    if (!LANGS.some(l => l.k === k)) return;
    cur = k; try { localStorage.setItem(KEY, k); } catch (e) {}
    document.documentElement.lang = L().html;
    busy = true;
    window.DASH && window.DASH.render(); // render ulang (bahasa Indonesia), lalu diterjemahin
    walk(document.body); mo.takeRecords(); busy = false;
    const b = document.querySelector('[data-lang-btn]'); b && b.focus();
    window.S && S.toast({ id: 'Bahasa Indonesia dipakai', en: 'English is on', su: 'Basa Sunda dianggo' }[k]);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang-btn]'); if (b) { e.stopPropagation(); return openMenu(b); }
    const it = e.target.closest('[data-lang]'); if (it) { closeMenu(); return setLang(it.dataset.lang); }
    if (menu && !e.target.closest('.lang-menu')) closeMenu();
  }, true);
  document.addEventListener('keydown', e => {
    if (!menu) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return closeMenu(true); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const f = [...menu.querySelectorAll('button')]; const i = f.indexOf(document.activeElement); f[(i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length].focus(); }
    if (e.key === 'Tab') closeMenu();
  }, true);

  document.documentElement.lang = L().html;
  window.BAHASA = { button, set: setLang, get: () => cur, tr: s => tr(s), LANGS };
  const boot = () => { busy = true; walk(document.body); mo.takeRecords(); busy = false; startObs(); };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
