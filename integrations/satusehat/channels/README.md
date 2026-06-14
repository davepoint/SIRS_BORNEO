# Mirth Channels (ekspor XML)

Folder ini menyimpan **ekspor XML** channel Mirth Connect untuk integrasi SATUSEHAT.

> Channel dibuat/diedit di **Mirth Administrator** (runtime), lalu diekspor ke sini agar masuk version control.

## Cara ekspor (dari Mirth Administrator)
1. Pilih channel → kanan-klik → **Export Channel**.
2. Simpan sebagai `<nama-channel>.xml` di folder ini.
3. Commit ke git.

## Cara import (ke Mirth lain)
1. Mirth Administrator → **Channels** → **Import Channel**.
2. Pilih file `.xml` dari folder ini.
3. Sesuaikan `.env`/configuration map untuk lingkungan tujuan, lalu **Deploy**.

## Channel yang direncanakan
- `oauth-token.xml` — OAuth2 token manager
- `patient-sync.xml` — resolusi NIK → IHS Patient ID
- `encounter-bundle.xml` — kunjungan rawat jalan (Encounter+Condition+Observation)
- `lab-result.xml` — hasil lab OpenELIS (DiagnosticReport)
- `medication-request.xml` — resep (MedicationRequest/KFA)

## Logika channel (sebelum diekspor ke XML)
Logika transformer ditulis dulu sebagai `.js` agar bisa direview di git, lalu
dipindah ke transformer channel di Mirth dan diekspor sebagai `.xml`:

| File | Untuk channel | Status |
|------|---------------|--------|
| `encounter-bundle.transformer.js` | `encounter-bundle` | ✅ Draft — `openmrsGetEncounterBundle()` masih TODO (spesifik skema OpenMRS) |

⚠️ **Jangan** menaruh `client_secret`/token di dalam XML yang di-commit. Gunakan referensi ke configuration map / environment.
