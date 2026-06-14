# Roadmap Teknis — Integrasi SATUSEHAT via Mirth Connect

> Status: **Perencanaan** · Dibuat 2026-06-14
> Tujuan: mengirim data pelayanan dari OpenMRS/Bahmni & OpenELIS ke **SATUSEHAT Platform** (Kemenkes) sesuai standar FHIR R4.
> ⚠️ Detail endpoint/profil SATUSEHAT berubah dari waktu ke waktu — selalu verifikasi ke dokumentasi resmi terbaru (satusehat.kemkes.go.id/platform/docs) sebelum implementasi.

---

## 1. Kenapa Mirth Connect sebagai jembatan?

| Alasan | Penjelasan |
|--------|-----------|
| Sudah ada di stack | `connect-development` = Mirth Connect 4.6 |
| FHIR-native | Bisa terima/kirim FHIR, transform JSON, panggil REST |
| Decoupling | OpenMRS/OpenELIS tidak perlu tahu detail SATUSEHAT; semua logika map terpusat di Mirth |
| Tahan gangguan | Built-in queue, retry, error store — penting karena jaringan RS daerah tidak stabil |

**Prinsip:** OpenMRS & OpenELIS tetap "bersih" (FHIR standar internal). Semua penyesuaian ke profil SATUSEHAT, resolusi ID nasional, dan mapping terminologi terjadi **di dalam channel Mirth**.

---

## 2. Hal yang perlu dipahami soal SATUSEHAT

- **Berbasis FHIR R4.** Resource utama: `Patient`, `Encounter`, `Condition`, `Observation`, `Procedure`, `Medication`, `MedicationRequest`, `DiagnosticReport`, `ServiceRequest`, `Composition`.
- **Autentikasi OAuth2** (client credentials): tukar `client_id`+`client_secret` → `access_token` (berlaku ~1 jam), sertakan di header tiap request.
- **Master data nasional wajib dipakai** (tidak boleh karang ID sendiri):
  - **Patient** → diresolusi dari **NIK** menjadi *IHS Patient ID*.
  - **Practitioner** → *IHS Practitioner ID* (dari NIK nakes).
  - **Organization & Location** → ID organisasi/lokasi terdaftar (per RS/kode RS).
  - **Obat** → **KFA** (Kamus Farmasi & Alkes).
  - **Diagnosis** → **ICD-10**; **Tindakan** → ICD-9-CM; **Lab** → **LOINC**; klinis → **SNOMED CT**.
- **Pengiriman pakai `Bundle` (transaction)** untuk satu episode pelayanan (mis. 1 kunjungan rawat jalan = Encounter + Condition + Observation + ...).

---

## 3. Pemetaan sumber → SATUSEHAT

| Data klinis | Sumber | FHIR internal | Target SATUSEHAT | Terminologi |
|-------------|--------|---------------|------------------|-------------|
| Identitas pasien | OpenMRS | `Patient` | `Patient` (by NIK→IHS ID) | NIK |
| Kunjungan | OpenMRS encounter | `Encounter` | `Encounter` | — |
| Diagnosis | OpenMRS dx | `Condition` | `Condition` | ICD-10 |
| Tanda vital | OpenMRS obs | `Observation` | `Observation` | LOINC |
| Hasil lab | OpenELIS | `DiagnosticReport`+`Observation` | `DiagnosticReport` | LOINC |
| Order lab | OpenMRS | `ServiceRequest` | `ServiceRequest` | LOINC |
| Resep/obat | OpenMRS/Odoo | `MedicationRequest` | `MedicationRequest` | KFA |
| Tindakan | OpenMRS | `Procedure` | `Procedure` | ICD-9-CM |

**Gap terminologi = pekerjaan terbesar.** Perlu tabel pemetaan:
- konsep obat lokal → kode KFA
- konsep diagnosis lokal/CIEL → ICD-10
- konsep lab lokal → LOINC

Simpan tabel mapping di DB Mirth (Code Template / channel map) atau tabel referensi terpisah.

---

## 4. Alur teknis dalam Mirth (per channel)

```
[Source] Trigger kunjungan selesai
   │  - Opsi A: poll OpenMRS atomfeed (event encounter)
   │  - Opsi B: OpenMRS FHIR Subscription → webhook ke Mirth
   │  - Opsi C: scheduled poll FHIR _lastUpdated
   ▼
[Transform 1] Ambil resource FHIR dari OpenMRS/OpenELIS (GET fhir2)
   ▼
[Transform 2] Resolusi ID nasional
   │  - NIK pasien → IHS Patient ID (cek cache → kalau kosong, query SATUSEHAT)
   │  - NIK nakes → IHS Practitioner ID
   │  - kode RS → Organization/Location ID
   ▼
[Transform 3] Mapping terminologi (ICD-10 / KFA / LOINC) via lookup table
   ▼
[Transform 4] Bangun Bundle transaction sesuai profil SATUSEHAT
   ▼
[Auth] Pastikan access_token valid (refresh bila perlu) — simpan di global map
   ▼
[Destination] POST Bundle ke FHIR base SATUSEHAT
   ▼
[Response] Simpan mapping resource-id lokal ↔ SATUSEHAT
   │  Sukses → tandai terkirim
   │  Gagal  → queue + retry; >N gagal → error store + alert
```

---

## 5. Tahapan implementasi (milestone)

### Fase 0 — Persiapan (1–2 minggu)
- [ ] Registrasi akun **SATUSEHAT sandbox**, dapatkan `client_id`/`client_secret`.
- [ ] Daftarkan Organization & Location RS, catat ID-nya.
- [ ] Pasang Mirth Connect dari `connect-development` (atau image siap pakai) ke stack docker.
- [ ] Pastikan OpenMRS `fhir2` & OpenELIS HAPI FHIR aktif dan bisa diakses Mirth.

### Fase 1 — Pondasi autentikasi & pasien (2–3 minggu)
- [ ] Channel **OAuth token manager** (ambil & cache access_token).
- [ ] Channel **Patient sync**: NIK → IHS Patient ID (resolusi + cache di DB).
- [ ] Uji kirim 1 `Patient` ke sandbox.

### Fase 2 — Kunjungan rawat jalan (3–4 minggu)
- [ ] Channel **Encounter bundle**: Encounter + Condition (ICD-10) + Observation (vital).
- [ ] Tabel mapping diagnosis CIEL → ICD-10.
- [ ] Uji end-to-end 1 kunjungan lengkap ke sandbox.

### Fase 3 — Lab & obat (3–4 minggu)
- [ ] Channel **Lab result** dari OpenELIS → `DiagnosticReport` (LOINC).
- [ ] Channel **MedicationRequest** → KFA.
- [ ] Tabel mapping obat lokal → KFA, lab lokal → LOINC.

### Fase 4 — Robustness & produksi (2–3 minggu)
- [ ] Queue, retry, dan dashboard error (Mirth + alert).
- [ ] Audit log pengiriman (apa, kapan, sukses/gagal).
- [ ] Switch dari sandbox → endpoint **produksi**.
- [ ] Ekspor semua channel sebagai XML, masukkan ke version control (lihat §6).

---

## 6. Versioning channel Mirth

Channel dibuat lewat Mirth Administrator (runtime, tersimpan di DB). Agar masuk git:

```
SIRS_BORNEO/
  integrations/
    satusehat/
      channels/            # ekspor XML tiap channel
        oauth-token.xml
        patient-sync.xml
        encounter-bundle.xml
        lab-result.xml
      code-templates/      # fungsi map reusable (ICD-10/KFA/LOINC)
      mapping/             # CSV/JSON tabel terminologi
      README.md            # cara import ke Mirth
```

> Ekspor: Mirth Administrator → kanan-klik channel → *Export Channel*. Import sebaliknya.

---

## 7. Risiko & mitigasi

| Risiko | Mitigasi |
|--------|----------|
| Mapping terminologi tidak lengkap (KFA/ICD-10/LOINC) | Mulai dari subset poliklinik tersering; lengkapi bertahap |
| Profil/endpoint SATUSEHAT berubah | Isolasi di channel Mirth; verifikasi berkala ke docs resmi |
| Data NIK pasien kotor/kosong | Validasi NIK di registrasi (UI); antrian "butuh perbaikan" |
| Jaringan RS daerah putus | Andalkan queue+retry Mirth; pengiriman asinkron |
| Token bocor | Simpan secret di env/secret manager, bukan di XML channel |

---

## 8. Definisi selesai (MVP)

Sebuah kunjungan rawat jalan yang dibuat di Bahmni — lengkap dengan diagnosis (ICD-10) dan minimal satu observasi — **otomatis terkirim ke SATUSEHAT sandbox sebagai Bundle yang diterima (HTTP 200/201)**, dengan mapping ID tersimpan dan kegagalan masuk antrian retry.

---

## Lampiran: referensi
- Dokumentasi resmi: SATUSEHAT Platform (Kemenkes) — *verifikasi versi terbaru*.
- FHIR R4: hl7.org/fhir/R4
- OpenMRS FHIR module (`fhir2`), OpenELIS HAPI FHIR (`fhir/hapi_application.yaml`)
- Mirth Connect User Guide (lihat `connect-development`)
