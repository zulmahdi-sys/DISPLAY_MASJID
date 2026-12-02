/**
 * ============================================================================
 * BACKEND SISTEM INFORMASI MASJID FATHUN QARIB - UIN AR-RANIRY BANDA ACEH
 * ============================================================================
 * File: code.gs
 * Deskripsi: Menangani integrasi Google Spreadsheet sebagai database,
 * Google Drive sebagai penyimpanan gambar, dan API JSON untuk tampilan TV & Admin.
 */

// Konfigurasi resource Google untuk CMS.
const SPREADSHEET_ID = "1XJYqDJW9D11MnTv9q0F7K1ugE-eOrDsH27OVHeTCT6M";
const MEDIA_FOLDER_ID = "1N4hQY8oAXzTFOh4q0dYCZK9fJFAAF2BJ";
const ADMIN_PIN_PROPERTY = "ADMIN_PIN";
const ADMIN_SESSION_PREFIX = "masjid-admin-session:";
const ADMIN_SESSION_TTL_SECONDS = 21600;

// Nama-nama Sheet dalam Spreadsheet
const SHEETS = {
  CONFIG: "Pengaturan",
  KEUANGAN: "Keuangan",
  JUMAT: "Petugas_Jumat",
  KAJIAN: "Agenda_Kajian",
  GALERI: "Galeri_Slide",
  RUNNING_TEXT: "Running_Text"
};

/**
 * Fungsi inisialisasi awal: Jalankan fungsi ini SEKALI dari editor Apps Script
 * untuk membuat struktur tabel (Sheet) dan data contoh secara otomatis.
 */
function setupDatabase() {
  const ss = getDatabaseSpreadsheet();
  
  // 1. Setup Sheet Pengaturan
  let sConfig = getOrCreateSheet(ss, SHEETS.CONFIG, ["Kunci", "Nilai", "Keterangan"]);
  if (sConfig.getLastRow() <= 1) {
    sConfig.appendRow(["nama_masjid", "MASJID FATHUN QARIB", "Nama Utama Masjid"]);
    sConfig.appendRow(["sub_judul", "UIN AR-RANIRY BANDA ACEH", "Sub Judul / Institusi"]);
    sConfig.appendRow(["alamat", "Jl. Syeikh Abdul Rauf, Kopelma Darussalam, Banda Aceh", "Alamat Lengkap"]);
    sConfig.appendRow(["iqamah_subuh", "12", "Jeda Iqamah Subuh (Menit)"]);
    sConfig.appendRow(["iqamah_dzuhur", "10", "Jeda Iqamah Dzuhur (Menit)"]);
    sConfig.appendRow(["iqamah_ashar", "10", "Jeda Iqamah Ashar (Menit)"]);
    sConfig.appendRow(["iqamah_maghrib", "7", "Jeda Iqamah Maghrib (Menit)"]);
    sConfig.appendRow(["iqamah_isya", "10", "Jeda Iqamah Isya (Menit)"]);
    sConfig.appendRow(["koreksi_hijriah", "0", "Koreksi Tanggal Hijriah (-1, 0, +1)"]);
    sConfig.appendRow(["infaq_bank", "", "Nama bank rekening infak"]);
    sConfig.appendRow(["infaq_rekening", "", "Nomor rekening infak"]);
    sConfig.appendRow(["infaq_atas_nama", "", "Nama pemilik rekening infak"]);
    sConfig.appendRow(["infaq_pesan", "", "Pesan infak dan sedekah"]);
    sConfig.appendRow(["infaq_qr_url", "", "URL QR infak dan sedekah"]);
  }

  // 2. Setup Sheet Keuangan
  let sKeuangan = getOrCreateSheet(ss, SHEETS.KEUANGAN, ["ID", "Tanggal", "Jenis", "Kategori", "Uraian", "Nominal"]);
  if (sKeuangan.getLastRow() <= 1) {
    sKeuangan.appendRow(["TRX-001", "2026-11-27", "Pemasukan", "Infak Jumat", "Kotak Amal Shalat Jumat Pekan Lalu", 8450000]);
    sKeuangan.appendRow(["TRX-002", "2026-11-28", "Pemasukan", "Infak Harian", "Infak Kotak Kaca Utama", 1250000]);
    sKeuangan.appendRow(["TRX-003", "2026-11-29", "Pengeluaran", "Operasional", "Honor Khatib & Imam Jumat", 1000000]);
    sKeuangan.appendRow(["TRX-004", "2026-11-30", "Pengeluaran", "Pemeliharaan", "Perawatan AC & Kebersihan Karpet", 750000]);
  }

  // 3. Setup Sheet Petugas Jumat
  let sJumat = getOrCreateSheet(ss, SHEETS.JUMAT, ["ID", "Tanggal", "Khatib", "Imam", "Muadzin", "Tema_Khutbah"]);
  if (sJumat.getLastRow() <= 1) {
    sJumat.appendRow(["JMT-01", "2026-12-04", "Prof. Dr. H. Mujiburrahman, M.Ag.", "Ust. H. Ivan Aulia, Lc., M.A.", "Tgk. Muhammad Al-Farisi", "Membangun Peradaban Kampus Berbasis Nilai Qur'ani"]);
  }

  // 4. Setup Sheet Agenda Kajian
  let sKajian = getOrCreateSheet(ss, SHEETS.KAJIAN, ["ID", "Hari_Tanggal", "Waktu", "Judul_Kajian", "Pemateri", "Tempat"]);
  if (sKajian.getLastRow() <= 1) {
    sKajian.appendRow(["KJN-01", "Setiap Senin", "Ba'da Maghrib", "Kajian Tafsir Al-Misbah", "Dr. Tgk. H. Ajidar Matsyah, Lc., M.A.", "Ruang Utama Masjid"]);
    sKajian.appendRow(["KJN-02", "Setiap Rabu", "Ba'da Maghrib", "Fiqih Muamalah Kontemporer", "Dr. Hafas Furqani, M.Ec.", "Ruang Utama Masjid"]);
    sKajian.appendRow(["KJN-03", "Setiap Sabtu", "Ba'da Subuh", "Tazkiyatun Nafs & Tasawuf", "Prof. Dr. Syamsul Rijal, M.Ag.", "Ruang Utama Masjid"]);
  }

  // 5. Setup Sheet Galeri / Slide Display
  let sGaleri = getOrCreateSheet(ss, SHEETS.GALERI, ["ID", "Judul", "Subjudul", "URL_Gambar", "Status"]);
  if (sGaleri.getLastRow() <= 1) {
    sGaleri.appendRow(["SLD-01", "Selamat Datang di Masjid Fathun Qarib", "Pusat Ibadah & Pengembangan Karakter Islami Civitas Akademika UIN Ar-Raniry", "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1600&q=80", "Aktif"]);
    sGaleri.appendRow(["SLD-02", "Luruskan dan Rapatkan Shaf Shalat", "Sesungguhnya lurus dan rapatnya shaf termasuk kesempurnaan shalat berjamaah", "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1600&q=80", "Aktif"]);
  }

  // 6. Setup Sheet Running Text
  let sText = getOrCreateSheet(ss, SHEETS.RUNNING_TEXT, ["ID", "Teks", "Status"]);
  if (sText.getLastRow() <= 1) {
    sText.appendRow(["TXT-01", "Harap menonaktifkan atau mengheningkan nada dering handphone selama berada di dalam area Masjid Fathun Qarib.", "Aktif"]);
    sText.appendRow(["TXT-02", "Mari salurkan infak dan sedekah terbaik Anda untuk kemakmuran Masjid Fathun Qarib UIN Ar-Raniry Banda Aceh.", "Aktif"]);
    sText.appendRow(["TXT-03", "Jadwal Kajian Rutin Civitas Akademika dilaksanakan setiap Senin & Rabu Ba'da Maghrib serta Sabtu Ba'da Subuh.", "Aktif"]);
  }

  // Pastikan folder Google Drive tersedia
  getOrCreateMediaFolder();
  return "Setup Database & Folder Drive Berhasil!";
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#065f46").setFontColor("#ffffff");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getDatabaseSpreadsheet() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getOrCreateMediaFolder() {
  const folder = DriveApp.getFolderById(MEDIA_FOLDER_ID);
  // Set agar file di dalamnya bisa diakses publik untuk ditampilkan di TV
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return folder;
}

/**
 * Endpoint GET: Mengambil seluruh data masjid dalam satu paket JSON
 * untuk mempercepat loading di layar TV Android.
 */
function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : "getAll";
    
    if (action === "getAll") {
      const data = getAllMasjidData();
      return createJsonResponse({ status: "success", timestamp: new Date().getTime(), data: data });
    }
    
    return createJsonResponse({ status: "error", message: "Action tidak dikenali" });
  } catch (err) {
    return createJsonResponse({ status: "error", message: err.toString() });
  }
}

/**
 * Endpoint POST: Menangani Login, Input Data, Hapus Data, dan Upload Gambar ke Google Drive
 */
function doPost(e) {
  let lock;
  try {
    const payload = JSON.parse(e && e.postData ? e.postData.contents || "{}" : "{}");
    const action = payload.action;

    if (action === "verifyPin") {
      return createJsonResponse(verifyAdminPin(payload.pin));
    }

    if (!isValidAdminSession(payload.token)) {
      return createJsonResponse({ status: "error", message: "Sesi admin berakhir. Silakan masuk kembali." });
    }

    lock = LockService.getScriptLock();
    lock.waitLock(10000);

    switch (action) {
      case "updateConfig":
        return updateConfiguration(payload.config);

      case "addKeuangan":
        const transaction = payload.data || {};
        const transactionType = validateChoice(transaction.jenis, ["Pemasukan", "Pengeluaran"], "Jenis transaksi");
        const amount = Number(transaction.nominal);
        if (!Number.isFinite(amount) || amount <= 0) throw new Error("Nominal harus lebih besar dari nol.");
        return addRowData(SHEETS.KEUANGAN, [
          createRecordId("TRX"),
          validateDate(transaction.tanggal),
          transactionType,
          safeSheetText(validateText(transaction.kategori, "Kategori", 100)),
          safeSheetText(validateText(transaction.uraian, "Uraian", 500)),
          amount
        ]);

      case "addJumat":
        const friday = payload.data || {};
        return addRowData(SHEETS.JUMAT, [
          createRecordId("JMT"),
          validateDate(friday.tanggal),
          safeSheetText(validateText(friday.khatib, "Nama khatib", 160)),
          safeSheetText(validateText(friday.imam, "Nama imam", 160)),
          safeSheetText(validateText(friday.muadzin, "Nama muadzin", 160)),
          safeSheetText(validateText(friday.tema, "Tema khutbah", 500))
        ]);

      case "addKajian":
        const study = payload.data || {};
        return addRowData(SHEETS.KAJIAN, [
          createRecordId("KJN"),
          safeSheetText(validateText(study.hari, "Hari atau tanggal", 100)),
          safeSheetText(validateText(study.waktu, "Waktu", 100)),
          safeSheetText(validateText(study.judul, "Judul kajian", 200)),
          safeSheetText(validateText(study.pemateri, "Pemateri", 160)),
          safeSheetText(validateText(study.tempat, "Tempat", 160))
        ]);

      case "addRunningText":
        const runningText = payload.data || {};
        return addRowData(SHEETS.RUNNING_TEXT, [
          createRecordId("TXT"),
          safeSheetText(validateText(runningText.teks, "Teks informasi", 1000)),
          "Aktif"
        ]);

      case "uploadSlide":
        return handleUploadSlide(payload.data);

      case "uploadDonationQr":
        return handleUploadDonationQr(payload.data);

      case "deleteRow":
        return deleteRowById(payload.sheetName, payload.id);

      default:
        return createJsonResponse({ status: "error", message: "Aksi POST tidak dikenal" });
    }
  } catch (err) {
    console.error(err);
    return createJsonResponse({ status: "error", message: err.toString() });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function verifyAdminPin(pin) {
  const configuredPin = PropertiesService.getScriptProperties().getProperty(ADMIN_PIN_PROPERTY);
  if (!configuredPin) {
    return { status: "error", message: "PIN admin belum dikonfigurasi pada Script Properties." };
  }

  const cache = CacheService.getScriptCache();
  const activeUserKey = Session.getTemporaryActiveUserKey() || "anonymous";
  const attemptKey = "masjid-admin-login-" + Utilities.base64EncodeWebSafe(activeUserKey).slice(0, 80);
  const attempts = Number(cache.get(attemptKey) || 0);
  if (attempts >= 5) {
    return { status: "error", message: "Terlalu banyak percobaan. Coba kembali dalam 15 menit." };
  }

  if (String(pin || "") !== configuredPin) {
    cache.put(attemptKey, String(attempts + 1), 900);
    return { status: "error", message: "PIN salah. Silakan coba lagi." };
  }

  cache.remove(attemptKey);
  const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  cache.put(ADMIN_SESSION_PREFIX + token, activeUserKey, ADMIN_SESSION_TTL_SECONDS);
  return { status: "success", message: "Login berhasil", token: token };
}

function isValidAdminSession(token) {
  if (!token || typeof token !== "string") return false;
  return Boolean(CacheService.getScriptCache().get(ADMIN_SESSION_PREFIX + token));
}

/**
 * Mengambil dan menyusun seluruh data dari semua sheet
 */
function getAllMasjidData() {
  const ss = getDatabaseSpreadsheet();
  
  // Pastikan sheet sudah ada
  if (!ss.getSheetByName(SHEETS.CONFIG)) {
    setupDatabase();
  }

  // 1. Config Object
  const configRows = sheetToObjects(ss.getSheetByName(SHEETS.CONFIG));
  const config = {};
  configRows.forEach(r => { config[r.Kunci] = r.Nilai; });

  // 2. Keuangan & Hitung Saldo Otomatis
  const keuangan = sheetToObjects(ss.getSheetByName(SHEETS.KEUANGAN));
  let totalMasuk = 0;
  let totalKeluar = 0;
  keuangan.forEach(item => {
    const nom = Number(item.Nominal) || 0;
    if (item.Jenis === "Pemasukan") totalMasuk += nom;
    if (item.Jenis === "Pengeluaran") totalKeluar += nom;
  });

  // 3. Petugas Jumat
  const jumat = sheetToObjects(ss.getSheetByName(SHEETS.JUMAT));

  // 4. Agenda Kajian
  const kajian = sheetToObjects(ss.getSheetByName(SHEETS.KAJIAN));

  // 5. Galeri Slide
  const galeri = sheetToObjects(ss.getSheetByName(SHEETS.GALERI));

  // 6. Running Text
  const runningText = sheetToObjects(ss.getSheetByName(SHEETS.RUNNING_TEXT));

  return {
    config: config,
    keuangan: {
      transaksi: keuangan.reverse(), // Terbaru di atas
      totalMasuk: totalMasuk,
      totalKeluar: totalKeluar,
      saldoAkhir: totalMasuk - totalKeluar
    },
    jumat: jumat.reverse(),
    kajian: kajian,
    galeri: galeri,
    runningText: runningText
  };
}

function sheetToObjects(sheet) {
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const result = [];
  for (let i = 1; i < data.length; i++) {
    let obj = {};
    for (let j = 0; j < headers.length; j++) {
      let val = data[i][j];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM-dd");
      }
      obj[headers[j]] = val;
    }
    result.push(obj);
  }
  return result;
}

function addRowData(sheetName, rowArray) {
  const ss = getDatabaseSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  sheet.appendRow(rowArray);
  return createJsonResponse({ status: "success", message: "Data berhasil disimpan", data: getAllMasjidData() });
}

function updateConfiguration(newConfig) {
  const ss = getDatabaseSpreadsheet();
  const sheet = ss.getSheetByName(SHEETS.CONFIG);
  if (!sheet) throw new Error("Sheet pengaturan belum tersedia. Jalankan setupDatabase().");
  const config = newConfig || {};
  const allowedKeys = {
    nama_masjid: { description: "Nama Utama Masjid", maxLength: 300 },
    sub_judul: { description: "Sub Judul / Institusi", maxLength: 300 },
    alamat: { description: "Alamat Lengkap", maxLength: 300 },
    iqamah_subuh: { description: "Jeda Iqamah Subuh (Menit)", maxLength: 300 },
    iqamah_dzuhur: { description: "Jeda Iqamah Dzuhur (Menit)", maxLength: 300 },
    iqamah_ashar: { description: "Jeda Iqamah Ashar (Menit)", maxLength: 300 },
    iqamah_maghrib: { description: "Jeda Iqamah Maghrib (Menit)", maxLength: 300 },
    iqamah_isya: { description: "Jeda Iqamah Isya (Menit)", maxLength: 300 },
    infaq_bank: { description: "Nama bank rekening infak", maxLength: 100, optional: true },
    infaq_rekening: { description: "Nomor rekening infak", maxLength: 100, optional: true },
    infaq_atas_nama: { description: "Nama pemilik rekening infak", maxLength: 100, optional: true },
    infaq_pesan: { description: "Pesan infak dan sedekah", maxLength: 200, optional: true }
  };

  Object.keys(allowedKeys).forEach(key => {
    if (!Object.prototype.hasOwnProperty.call(config, key)) return;
    const setting = allowedKeys[key];
    const value = setting.optional
      ? validateOptionalText(config[key], key, setting.maxLength)
      : validateText(config[key], key, setting.maxLength);
    setConfigurationValue(sheet, key, safeSheetText(value), setting.description);
  });
  return createJsonResponse({ status: "success", message: "Pengaturan diperbarui", data: getAllMasjidData() });
}

function setConfigurationValue(sheet, key, value, description) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sheet.appendRow([key, value, description]);
}

/**
 * Upload gambar Base64 dari Admin ke Google Drive dan simpan URL langsung ke Spreadsheet
 */
function handleUploadSlide(slideData) {
  const data = slideData || {};
  const folder = getOrCreateMediaFolder();
  const title = validateText(data.judul, "Judul poster", 200);
  const subtitle = validateText(data.subjudul, "Subjudul poster", 500);
  let imageUrl = "";

  if (data.base64Data) {
    const mimeType = validateChoice(data.mimeType, ["image/jpeg", "image/png", "image/webp"], "Format gambar");
    if (String(data.base64Data).length > 5000000) throw new Error("Ukuran gambar terlalu besar.");
    const decoded = Utilities.base64Decode(data.base64Data);
    const filename = title.replace(/[^\w.-]+/g, "_").slice(0, 80) || "poster";
    const blob = Utilities.newBlob(decoded, mimeType, filename);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    const fileId = file.getId();
    imageUrl = "https://lh3.googleusercontent.com/d/" + fileId + "=w1600";
  } else {
    imageUrl = validateHttpsUrl(data.imageUrl);
  }

  return addRowData(SHEETS.GALERI, [
    createRecordId("SLD"),
    safeSheetText(title),
    safeSheetText(subtitle),
    imageUrl,
    "Aktif"
  ]);
}

function handleUploadDonationQr(qrData) {
  const data = qrData || {};
  const mimeType = validateChoice(data.mimeType, ["image/jpeg", "image/png", "image/webp"], "Format QR");
  const base64Data = String(data.base64Data || "");
  if (!base64Data || base64Data.length > 1400000) {
    throw new Error("Ukuran file QR harus maksimal 1 MB.");
  }

  const decoded = Utilities.base64Decode(base64Data);
  if (decoded.length > 1000000) throw new Error("Ukuran file QR harus maksimal 1 MB.");
  const sheet = getDatabaseSpreadsheet().getSheetByName(SHEETS.CONFIG);
  if (!sheet) throw new Error("Sheet pengaturan belum tersedia. Jalankan setupDatabase().");
  const folder = getOrCreateMediaFolder();
  const blob = Utilities.newBlob(decoded, mimeType, "QR_Infaq_Sedekah." + mimeType.split("/")[1]);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const imageUrl = "https://lh3.googleusercontent.com/d/" + file.getId() + "=w600";
  setConfigurationValue(sheet, "infaq_qr_url", imageUrl, "URL QR infak dan sedekah");
  return createJsonResponse({
    status: "success",
    message: "QR infak dan sedekah berhasil disimpan.",
    data: getAllMasjidData()
  });
}

function deleteRowById(sheetName, id) {
  const allowedSheets = [SHEETS.KEUANGAN, SHEETS.JUMAT, SHEETS.KAJIAN, SHEETS.GALERI, SHEETS.RUNNING_TEXT];
  if (allowedSheets.indexOf(sheetName) === -1) {
    return createJsonResponse({ status: "error", message: "Daftar data tidak valid." });
  }
  if (!id || String(id).length > 100) {
    return createJsonResponse({ status: "error", message: "ID data tidak valid." });
  }
  const ss = getDatabaseSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return createJsonResponse({ status: "error", message: "Sheet tidak ditemukan" });
  
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      sheet.deleteRow(i + 1);
      return createJsonResponse({ status: "success", message: "Data berhasil dihapus", data: getAllMasjidData() });
    }
  }
  return createJsonResponse({ status: "error", message: "ID tidak ditemukan" });
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function validateText(value, label, maxLength) {
  const text = String(value === undefined || value === null ? "" : value).trim();
  if (!text) throw new Error(label + " wajib diisi.");
  if (text.length > maxLength) throw new Error(label + " melebihi batas karakter.");
  return text;
}

function validateOptionalText(value, label, maxLength) {
  const text = String(value === undefined || value === null ? "" : value).trim();
  if (text.length > maxLength) throw new Error(label + " melebihi batas karakter.");
  return text;
}

function validateChoice(value, choices, label) {
  const text = String(value || "");
  if (choices.indexOf(text) === -1) throw new Error(label + " tidak valid.");
  return text;
}

function validateDate(value) {
  const text = String(value || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || isNaN(new Date(text + "T00:00:00").getTime())) {
    throw new Error("Tanggal tidak valid.");
  }
  return text;
}

function validateHttpsUrl(value) {
  const url = validateText(value, "URL gambar", 2000);
  if (!/^https:\/\/[^ ]+$/i.test(url)) throw new Error("URL gambar harus menggunakan HTTPS.");
  return url;
}

function safeSheetText(value) {
  const text = String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function createRecordId(prefix) {
  return prefix + "-" + Utilities.getUuid();
}