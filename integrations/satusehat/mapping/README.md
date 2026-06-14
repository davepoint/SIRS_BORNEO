# Tabel Pemetaan Terminologi

Memetakan konsep lokal (OpenMRS/OpenELIS) → kode standar nasional yang diwajibkan SATUSEHAT.
Inilah pekerjaan terbesar integrasi — isi bertahap, mulai dari yang tersering dipakai.

| File | Dari | Ke | Standar |
|------|------|----|---------|
| `diagnosis-icd10.csv` | konsep diagnosis (CIEL/lokal) | ICD-10 | Diagnosis |
| `drug-kfa.csv` | obat lokal | KFA (Kamus Farmasi & Alkes) | Obat |
| `lab-loinc.csv` | pemeriksaan lab OpenELIS | LOINC | Lab |

## Cara pakai
- Kolom `local_*` = nilai dari sistem internal; kolom standar = target SATUSEHAT.
- Channel Mirth membaca tabel ini (mis. dimuat ke channel map / DB) untuk lookup saat transform.
- Baris diawali `#` = komentar/contoh, abaikan saat parsing.

## Strategi pengisian
1. Mulai dari poliklinik tersering → ambil daftar diagnosis/obat/lab teratas.
2. Petakan ke kode resmi (ICD-10, KFA dari portal KFA Kemenkes, LOINC).
3. Konsep yang belum terpetakan → masuk antrian "butuh mapping", jangan kirim ke SATUSEHAT.
