# SIRS Borneo

**Sistem Informasi Rumah Sakit** berbasis ekosistem open source **Bahmni + OpenMRS + OpenELIS + Mirth Connect**, dengan target lokalisasi & integrasi sistem kesehatan nasional Indonesia (SATUSEHAT, BPJS, INA-CBG).

> 📐 Pemetaan arsitektur lengkap ada di **[ARSITEKTUR-SIRS-BORNEO.md](ARSITEKTUR-SIRS-BORNEO.md)**.

---

## Komponen

| Folder | Peran | Stack |
|--------|-------|-------|
| [`bahmni-apps-frontend-main`](bahmni-apps-frontend-main) | UI generasi baru (EMR) | React 19, Nx, Carbon, FHIR |
| [`openmrs-module-bahmniapps-master`](openmrs-module-bahmniapps-master) | UI klinis lama (legacy) | AngularJS + micro-frontends |
| [`OpenELIS-Global-2-develop`](OpenELIS-Global-2-develop) | Sistem informasi laboratorium (LIS) | Java + React, FHIR R4 |
| [`connect-development`](connect-development) | Integration engine (HL7/FHIR) | Mirth Connect 4.6 |
| [`bahmni-docker-master`](bahmni-docker-master) | Orkestrasi deployment | Docker Compose + Helm |
| [`standard-config-master`](standard-config-master) | Konfigurasi Bahmni Standard + CIEL | OpenMRS Initializer |
| [`clinic-config-main`](clinic-config-main) | Konfigurasi BahmniLite | OpenMRS Initializer |

---

## Menjalankan (development)

Stack lengkap dijalankan via Docker:

```bash
cd bahmni-docker-master/bahmni-docker-master
# Bahmni Standard (lengkap: Odoo, PACS, IPD, dst.)
./run-bahmni.sh
```

Lihat `bahmni-docker-master/bahmni-docker-master/README.md` untuk detail varian **Standard** vs **Lite**.

---

## Peta Pengembangan (ringkas)

**Prioritas tinggi (lokalisasi & regulasi Indonesia):**
1. Integrasi **SATUSEHAT** (Kemenkes) via Mirth — lihat `docs/ROADMAP-SATUSEHAT.md`
2. Integrasi **BPJS Kesehatan** (VClaim, Antrean Online, i-Care JKN)
3. Penyelarasan tarif **INA-CBG / e-Klaim**
4. **i18n Bahasa Indonesia**

**Menengah:** konsolidasi UI AngularJS → React; antrean & display loket; pelaporan nasional (RS Online, SISRUTE).

Detail lengkap di [ARSITEKTUR-SIRS-BORNEO.md](ARSITEKTUR-SIRS-BORNEO.md) bagian 5.

---

## Catatan repo

- Tiap subfolder adalah snapshot dari repo upstream masing-masing.
- Lisensi mengikuti masing-masing proyek upstream (lihat `LICENSE` di tiap folder).
