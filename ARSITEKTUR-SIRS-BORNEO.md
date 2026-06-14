# Arsitektur Master — SIRS Borneo

> Dokumen pemetaan workspace. Dibuat 2026-06-14.
> SIRS Borneo dibangun di atas ekosistem **Bahmni + OpenMRS + OpenELIS + Mirth Connect**.

---

## 1. Ringkasan Workspace

| Folder | Peran | Stack utama | Versi | Ukuran | Status |
|--------|-------|-------------|-------|--------|--------|
| `openmrs-module-bahmniapps-master` | UI klinis lama (EMR) | AngularJS (legacy) + micro-frontends React | — | 10.9 MB | ⚠️ Legacy, target migrasi |
| `bahmni-apps-frontend-main` | UI generasi baru | React 19, Nx 22, Carbon DS, Zustand, TanStack Query, FHIR | 0.1.0 | 11.8 MB | ✅ Masa depan UI |
| `OpenELIS-Global-2-develop` | LIS (Laboratorium) | Java (Spring) + React, FHIR R4 | develop | 195 MB | ✅ Modern, AI-ready (`CLAUDE.md`) |
| `connect-development` | Integration engine | Mirth Connect (HL7v2/FHIR) | 4.6.0 | 267 MB | ✅ Kunci interoperabilitas |
| `bahmni-docker-master` | Orkestrasi deployment | Docker Compose + Helm | — | 43 MB | ✅ Standard & Lite |
| `clinic-config-main` | Konfigurasi BahmniLite | OpenMRS Initializer | — | 32 MB | ✅ |
| `standard-config-master` | Konfigurasi Bahmni Standard + kamus CIEL | OpenMRS Initializer | — | 48 MB | ✅ |
| ~~`database-master`~~ | **BUKAN healthcare** — `@iptv-org/database` (channel TV) | Node/CSV | — | 12.9 MB | ❌ Salah repo |
| ~~`sdk-master`~~ | **BUKAN healthcare** — `@iptv-org/sdk` (query iptv-org API) | TypeScript | — | 0.9 MB | ❌ Salah repo |

**Aksi cleanup:** `database-master` dan `sdk-master` tidak ada hubungannya dengan SIRS (proyek IPTV/TV channel). Disarankan dikeluarkan dari workspace (~13.8 MB).

---

## 2. Peta Arsitektur Runtime (dari `bahmni-docker`)

Stack **Bahmni Standard** yang sudah tersedia (service di `docker-compose.yml`):

```
                          ┌─────────────────┐
   Browser  ───────────▶  │  proxy (nginx)  │  reverse proxy / TLS
                          └────────┬────────┘
            ┌──────────────────────┼───────────────────────────┐
            ▼                      ▼                            ▼
   ┌─────────────────┐   ┌──────────────────┐        ┌──────────────────┐
   │ bahmni-apps-    │   │  bahmni-web       │        │ implementer-iface │
   │ frontend (React)│   │  (AngularJS lama) │        │ + template-service│ form builder
   └────────┬────────┘   └────────┬─────────┘        └──────────────────┘
            └───────────┬─────────┘
                        ▼
            ┌───────────────────────┐      ┌─────────────────────┐
            │ openmrs + openmrsdb   │◀────▶│ snowstorm-lite       │ SNOMED CT
            │ (EMR core, FHIR)      │      │ (terminologi)        │
            └───────┬───────────────┘      └─────────────────────┘
                    │ atomfeed (event)
   ┌────────────────┼──────────────────────────────────────────┐
   ▼                ▼                ▼              ▼            ▼
┌────────┐  ┌──────────────┐  ┌───────────┐  ┌─────────┐  ┌────────────┐
│openelis│  │ odoo (ERP):  │  │ dcm4chee  │  │ ipd     │  │ cdss       │
│  (Lab) │  │ billing,     │  │ + pacs-   │  │(rawat   │  │(clinical   │
│        │  │ farmasi,     │  │ integration│ │ inap)   │  │ decision)  │
│        │  │ inventory    │  │ (PACS/RIS)│  │         │  │            │
└────────┘  └──────────────┘  └───────────┘  └─────────┘  └────────────┘

   Analitik / Pelaporan:  mart (ETL) ──▶ metabase (BI)  +  reports
   Lainnya: appointments · patient-documents · sms-service · atomfeed-console
   Varian Lite: pakai "crater" (invoicing open source) sbg ganti Odoo
```

**Catatan penting:** Stack ini sudah sangat lengkap — billing (Odoo/Crater), PACS radiologi (dcm4chee), rawat inap (IPD), CDSS, SNOMED, BI (Metabase) **sudah ada**. Yang belum: **lokalisasi & integrasi sistem nasional Indonesia.**

---

## 3. Aliran Data Klinis (contoh: pemeriksaan lab)

```
Dokter (UI React) ─▶ OpenMRS (buat order lab, FHIR ServiceRequest)
      │ atomfeed event
      ▼
OpenELIS (terima order) ─▶ analyzer/petugas input hasil ─▶ DiagnosticReport (FHIR)
      │
      ▼
Hasil balik ke OpenMRS ─▶ tampil di rekam medis pasien
      │
      ▼  (target pengembangan)
Mirth Connect ─▶ map ke SATUSEHAT / BPJS / pelaporan nasional
```

---

## 4. Lapisan & Tanggung Jawab

| Lapisan | Komponen | Keterangan |
|---------|----------|------------|
| **Presentasi** | bahmni-apps-frontend (baru), bahmni-web (lama) | Dualisme UI → konsolidasi ke React |
| **Domain klinis** | OpenMRS + modul Bahmni | Model data pasien, encounter, obs |
| **Lab** | OpenELIS-Global-2 | LIS independen, terhubung via atomfeed/FHIR |
| **Pencitraan** | dcm4chee + pacs-integration | PACS/RIS |
| **Keuangan/Logistik** | Odoo (standard) / Crater (lite) | Billing, farmasi, inventory |
| **Terminologi** | snowstorm-lite (SNOMED), CIEL dict | Standarisasi kode |
| **Integrasi** | Mirth Connect, atomfeed | Jembatan ke sistem eksternal |
| **Analitik** | Bahmni Mart → Metabase, reports | BI & pelaporan |
| **Konfigurasi** | standard-config / clinic-config | Form, drug, lokasi, dsb |
| **Deployment** | bahmni-docker (Compose + Helm) | Standard & Lite |

---

## 5. Gap & Peluang Pengembangan (untuk "SIRS Borneo")

### Prioritas tinggi (nilai jual & regulasi)
1. **Integrasi SATUSEHAT (Kemenkes)** via Mirth — wajib, map FHIR OpenMRS/OpenELIS → SATUSEHAT Platform.
2. **Integrasi BPJS Kesehatan** — VClaim, Antrean Online, i-Care JKN, Aplicares.
3. **Lokalisasi tarif** — billing Odoo/Crater diselaraskan dengan **INA-CBG / e-Klaim**.
4. **i18n Bahasa Indonesia** penuh (didukung frontend baru).

### Prioritas menengah
5. **Konsolidasi UI** AngularJS → React (strangler pattern; mulai dari registration, clinical, appointments, home).
6. **Modul antrean & display loket** (kiosk).
7. **Pelaporan nasional** — SIRS Online (RS Online Kemenkes), SISRUTE (rujukan).

### Inovasi / "power-up"
8. **AI coding ICD-10/ICD-9-CM** otomatis dari catatan klinis (Claude).
9. **Telemedicine + offline-first (PWA)** — relevan untuk daerah remote Kalimantan/Borneo.
10. **SDK SIRS Borneo** (TypeScript di atas FHIR) untuk integrasi pihak ketiga.

---

## 6. Konvensi Repo

- Tiap folder adalah repo terpisah (fork/snapshot dari upstream Bahmni/OpenMRS/OpenELIS/Mirth).
- Root workspace **bukan** git repo (folder kumpulan).
- Penamaan upstream dipertahankan dengan suffix `-main` / `-master` / `-develop`.

---

## 7. Daftar Tindakan Cleanup

- [x] Keluarkan `database-master` (iptv-org, salah repo) — **dihapus 2026-06-14**
- [x] Keluarkan `sdk-master` (iptv-org, salah repo) — **dihapus 2026-06-14**
- [x] Tambahkan `README.md` root yang merujuk dokumen ini — **selesai 2026-06-14**
- [x] Roadmap teknis SATUSEHAT — **`docs/ROADMAP-SATUSEHAT.md` (2026-06-14)**
- [x] Tentukan strategi git — **mono-repo, `git init` di root, branch `main` (2026-06-14)**
- [ ] Pertimbangkan SDK/Database SIRS yang sebenarnya (FHIR-based) bila perlu

### Rekomendasi strategi git
Karena tiap folder adalah snapshot upstream yang akan Anda modifikasi (bukan dependency murni), opsi terbaik:
- **Mono-repo tunggal** (satu `git init` di root) — paling sederhana untuk tim kecil; mudah lacak perubahan lintas komponen. Trade-off: kehilangan riwayat upstream & sulit tarik update upstream.
- **Git submodule per komponen** — pertahankan koneksi ke upstream, bisa `pull` update. Trade-off: lebih rumit untuk tim.
- **Rekomendasi:** untuk SIRS Borneo yang akan banyak custom (integrasi nasional), **mono-repo tunggal** + folder baru `integrations/` untuk channel Mirth & kode custom. Tarik update upstream secara manual/selektif saat perlu.
