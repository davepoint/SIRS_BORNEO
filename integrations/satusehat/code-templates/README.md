# Mirth Code Templates

Fungsi JavaScript reusable (Rhino ES6) untuk channel SATUSEHAT.

> ⚠️ **Implementasi awal — belum diuji di Mirth.** Wajib uji di sandbox sebelum produksi.
> File `.js` ini ditulis untuk di-paste/import sebagai Mirth Code Template (library "SATUSEHAT").
> Setelah diuji & disesuaikan di Mirth, ekspor kembali (XML) untuk versioning resmi.

## File & fungsi tersedia

| File | Fungsi | Status |
|------|--------|--------|
| `auth.js` | `getAccessToken()`, `refreshAccessToken()`, `readStream()` | ✅ Draft |
| `satusehat-client.js` | `satusehatGet(path)`, `satusehatPost(path, payload)` | ✅ Draft |
| `id-resolution.js` | `resolvePatientIhsId(nik)`, `resolvePractitionerIhsId(nik)` | ✅ Draft |
| `terminology.js` | `loadMappingTables()`, `mapIcd10()`, `mapKfa()`, `mapLoinc()` | ✅ Draft |
| `fhir-builder.js` | `newUuid()`, `buildEncounter()`, `buildCondition()`, `buildObservation()`, `buildBundle()` | ✅ Draft |

**Urutan dependensi:** `auth.js` → `satusehat-client.js` → `id-resolution.js`; `terminology.js` & `fhir-builder.js` independen. Import semuanya ke library yang sama.

## Konfigurasi (Configuration Map / .env)
Nilai dibaca via `configurationMap.get(...)`. Isi dari `.env` saat deploy:
`SATUSEHAT_AUTH_URL`, `SATUSEHAT_CLIENT_ID`, `SATUSEHAT_CLIENT_SECRET`,
`SATUSEHAT_FHIR_BASE_URL`, `SATUSEHAT_MAPPING_DIR`.

`loadMappingTables()` dipanggil di **Deploy Script** channel agar tabel terminologi termuat ke `globalMap`.

## Cara ekspor/import
- Mirth Administrator → **Code Templates** → **Import**/**Export**.

> Implementasi mengikuti alur di [`../../../docs/ROADMAP-SATUSEHAT.md`](../../../docs/ROADMAP-SATUSEHAT.md) §4.
