/**
 * SATUSEHAT — Resolusi ID Nasional
 * Mirth Code Template. Dependensi: satusehat-client.js (satusehatGet).
 *
 * Memetakan identitas lokal → IHS ID SATUSEHAT.
 * Hasil di-cache di globalMap agar tidak query berulang.
 *
 * Sistem identifier SATUSEHAT (verifikasi ke docs resmi terbaru):
 *   NIK pasien : https://fhir.kemkes.go.id/id/nik
 *   NIK nakes  : https://fhir.kemkes.go.id/id/nakes
 *
 * CATATAN: implementasi awal — uji di sandbox dulu.
 */

var SYS_NIK = 'https://fhir.kemkes.go.id/id/nik';
var SYS_NAKES = 'https://fhir.kemkes.go.id/id/nakes';

/**
 * NIK pasien → IHS Patient ID.
 * @param {String} nik 16 digit
 * @return {String|null} IHS Patient ID, atau null bila tidak ditemukan
 */
function resolvePatientIhsId(nik) {
    return resolveIhsId('Patient', SYS_NIK, nik, 'IHS_PATIENT_');
}

/**
 * NIK nakes → IHS Practitioner ID.
 */
function resolvePractitionerIhsId(nik) {
    return resolveIhsId('Practitioner', SYS_NAKES, nik, 'IHS_PRACT_');
}

function resolveIhsId(resourceType, system, value, cachePrefix) {
    if (!value) return null;
    var cacheKey = cachePrefix + value;
    var cached = globalMap.get(cacheKey);
    if (cached) return cached;

    var query = '/' + resourceType + '?identifier='
        + encodeURIComponent(system) + '|' + encodeURIComponent(value);
    var res = satusehatGet(query);

    if (res.status !== 200 || !res.json) {
        logger.warn('SATUSEHAT: gagal resolusi ' + resourceType
            + ' utk ' + value + ' (HTTP ' + res.status + ')');
        return null;
    }

    var bundle = res.json;
    if (!bundle.entry || bundle.entry.length === 0) {
        logger.warn('SATUSEHAT: ' + resourceType + ' tidak ditemukan utk ' + value);
        return null;
    }

    var ihsId = bundle.entry[0].resource && bundle.entry[0].resource.id;
    if (ihsId) {
        globalMap.put(cacheKey, ihsId);
        logger.info('SATUSEHAT: ' + resourceType + ' ' + value + ' -> ' + ihsId);
    }
    return ihsId || null;
}
