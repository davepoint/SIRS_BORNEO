# SATUSEHAT Integration (Mirth Connect)

Channel & artefak integrasi OpenMRS/Bahmni & OpenELIS → **SATUSEHAT Platform** (Kemenkes), berbasis FHIR R4.

> Roadmap & desain lengkap: [`../../docs/ROADMAP-SATUSEHAT.md`](../../docs/ROADMAP-SATUSEHAT.md)

## Struktur folder

```
satusehat/
├── README.md              # dokumen ini
├── .env.example           # template konfigurasi (SALIN ke .env, JANGAN commit .env)
├── channels/              # ekspor XML channel Mirth (versioned)
├── code-templates/        # fungsi reusable Mirth (auth, lookup, builder Bundle)
└── mapping/               # tabel pemetaan terminologi (CSV)
    ├── diagnosis-icd10.csv
    ├── drug-kfa.csv
    └── lab-loinc.csv
```

## Alur kerja (workflow)

### 1. Konfigurasi
```bash
cp integrations/satusehat/.env.example integrations/satusehat/.env
# isi client_id, client_secret, base URL, organization/location ID
```
Muat nilai `.env` ke Mirth (mis. via environment variable / configuration map).

### 2. Mengembangkan channel
Channel dibuat lewat **Mirth Administrator** (runtime, tersimpan di DB Mirth):
1. Buka Mirth Administrator → buat/edit channel.
2. Gunakan Code Templates dari `code-templates/` untuk fungsi reusable.
3. Uji ke **sandbox** SATUSEHAT dulu.

### 3. Versioning ke git
Setelah channel jad/diubah, **ekspor** dan simpan ke `channels/`:
- Mirth Administrator → kanan-klik channel → **Export Channel** → simpan XML di `channels/`.
- Code Templates → **Export** ke `code-templates/`.
- Commit perubahan ke git.

### 4. Deploy ke lingkungan lain
- Mirth Administrator → **Import Channel** dari `channels/*.xml`.
- Import Code Templates.
- Set `.env` sesuai lingkungan (sandbox/produksi).

## Channel yang direncanakan (lihat roadmap §5)

| Channel | Fase | Fungsi |
|---------|------|--------|
| `oauth-token` | 1 | Ambil & cache access_token OAuth2 |
| `patient-sync` | 1 | Resolusi NIK → IHS Patient ID |
| `encounter-bundle` | 2 | Encounter + Condition (ICD-10) + Observation |
| `lab-result` | 3 | OpenELIS DiagnosticReport (LOINC) |
| `medication-request` | 3 | MedicationRequest (KFA) |

## ⚠️ Keamanan
- `.env` dan file `*-credentials*` **sudah di-ignore** git — jangan paksa commit.
- Jangan menaruh `client_secret` atau token di dalam XML channel yang di-commit.
