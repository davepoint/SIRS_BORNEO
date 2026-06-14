# Mirth Code Templates

Fungsi JavaScript reusable untuk dipakai lintas channel SATUSEHAT (diekspor dari Mirth Administrator → **Code Templates**).

## Code template yang direncanakan

| Template | Fungsi |
|----------|--------|
| `getAccessToken()` | Ambil/refresh OAuth2 token, cache di global map (cek kedaluwarsa ~1 jam) |
| `resolvePatientIhsId(nik)` | NIK → IHS Patient ID (cache → query SATUSEHAT bila kosong) |
| `resolvePractitionerIhsId(nik)` | NIK nakes → IHS Practitioner ID |
| `mapIcd10(localConceptId)` | Lookup `mapping/diagnosis-icd10.csv` |
| `mapKfa(localDrugId)` | Lookup `mapping/drug-kfa.csv` |
| `mapLoinc(localTestId)` | Lookup `mapping/lab-loinc.csv` |
| `buildBundle(resources)` | Susun FHIR Bundle transaction sesuai profil SATUSEHAT |
| `postToSatusehat(bundle)` | POST + handle response/error/retry |

## Cara ekspor/import
- Mirth Administrator → **Code Templates** → pilih library → **Export** ke folder ini.
- Import sebaliknya saat setup lingkungan baru.

> Implementasi mengikuti alur di [`../../../docs/ROADMAP-SATUSEHAT.md`](../../../docs/ROADMAP-SATUSEHAT.md) §4.
