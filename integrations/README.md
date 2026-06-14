# Integrations — SIRS Borneo

Kode & konfigurasi integrasi SIRS Borneo dengan sistem eksternal/nasional.
Semua logika penyesuaian (mapping terminologi, resolusi ID nasional, transformasi FHIR) terpusat di sini, sehingga OpenMRS/OpenELIS tetap "bersih" dengan FHIR standar internal.

## Daftar integrasi

| Folder | Tujuan | Engine | Status |
|--------|--------|--------|--------|
| [`satusehat/`](satusehat) | Kirim data pelayanan ke SATUSEHAT (Kemenkes) | Mirth Connect | 🚧 Scaffolding |
| `bpjs/` _(belum)_ | VClaim, Antrean Online, i-Care JKN | Mirth Connect | ⬜ Rencana |

## Prinsip
- **Decoupling**: sistem inti tidak tahu detail eksternal; Mirth jadi jembatan.
- **Tahan gangguan**: andalkan queue + retry Mirth (jaringan RS daerah tidak stabil).
- **Rahasia di luar repo**: kredensial via `.env`/secret manager, JANGAN commit (lihat `.gitignore`).

Roadmap detail: [`../docs/ROADMAP-SATUSEHAT.md`](../docs/ROADMAP-SATUSEHAT.md)
