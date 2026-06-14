/**
 * Channel: encounter-bundle  —  Transformer Script (Mirth)
 * ============================================================
 * Mengirim 1 kunjungan rawat jalan OpenMRS → SATUSEHAT sebagai Bundle transaction
 * (Encounter + Condition[ICD-10] + Observation[LOINC]).
 *
 * Dependensi Code Template: auth.js, satusehat-client.js, id-resolution.js,
 *                           terminology.js, fhir-builder.js
 *
 * Source channel (saran): atomfeed OpenMRS → payload berisi encounter UUID,
 * ATAU polling OpenMRS FHIR Encounter?_lastUpdated. Variabel `encounterUuid`
 * di bawah diasumsikan sudah tersedia dari source.
 *
 * ALUR: lihat docs/ROADMAP-SATUSEHAT.md §4.
 * STATUS: draft — wajib uji di Mirth sandbox.
 */

try {
    // --- 0. Ambil encounter UUID dari source (sesuaikan dgn source channel) ---
    var encounterUuid = $('encounterUuid') || msg; // contoh; sesuaikan

    // --- 1. Tarik data kunjungan dari OpenMRS FHIR ---
    var omrsBase = configurationMap.get('OPENMRS_FHIR_BASE_URL');
    var omrs = openmrsGetEncounterBundle(omrsBase, encounterUuid); // {encounter, patient, practitioner, conditions[], observations[]}

    // --- 2. Resolusi ID nasional (NIK → IHS ID) ---
    var patientIhsId = resolvePatientIhsId(omrs.patient.nik);
    if (!patientIhsId) {
        throw 'Pasien belum ter-resolusi di SATUSEHAT (NIK ' + omrs.patient.nik + '). Tunda kirim.';
    }
    var practitionerIhsId = resolvePractitionerIhsId(omrs.practitioner.nik);

    var orgId = configurationMap.get('SATUSEHAT_ORGANIZATION_ID');
    var locId = configurationMap.get('SATUSEHAT_LOCATION_ID');

    // --- 3. Bangun resource ---
    var items = [];
    var encUuid = newUuid();

    items.push({
        fullUrl: encUuid,
        resource: buildEncounter({
            patientIhsId: patientIhsId, patientName: omrs.patient.name,
            practitionerIhsId: practitionerIhsId, practitionerName: omrs.practitioner.name,
            organizationId: orgId, locationId: locId,
            start: omrs.encounter.start, end: omrs.encounter.end
        })
    });

    // Diagnosis → Condition (skip yg belum termapping ICD-10)
    for (var i = 0; i < omrs.conditions.length; i++) {
        var dx = omrs.conditions[i];
        var icd = mapIcd10(dx.localConceptId);
        if (!icd) { logger.warn('Diagnosis belum dipetakan ICD-10: ' + dx.localConceptId); continue; }
        items.push({
            fullUrl: newUuid(),
            resource: buildCondition({
                patientIhsId: patientIhsId, patientName: omrs.patient.name,
                encounterUuid: encUuid,
                icd10Code: icd.code, icd10Display: icd.display,
                recordedDate: omrs.encounter.start
            })
        });
    }

    // Observasi vital → Observation (skip yg belum termapping LOINC)
    for (var j = 0; j < omrs.observations.length; j++) {
        var ob = omrs.observations[j];
        var loinc = mapLoinc(ob.localTestId);
        if (!loinc) { logger.warn('Observasi belum dipetakan LOINC: ' + ob.localTestId); continue; }
        items.push({
            fullUrl: newUuid(),
            resource: buildObservation({
                patientIhsId: patientIhsId, patientName: omrs.patient.name,
                encounterUuid: encUuid,
                loincCode: loinc.code, loincDisplay: loinc.display,
                value: ob.value, unit: ob.unit,
                effective: ob.effective || omrs.encounter.start
            })
        });
    }

    // --- 4. Bundle & kirim ---
    var bundle = buildBundle(items);
    var res = satusehatPost('', bundle); // POST ke root FHIR base

    if (res.status >= 200 && res.status < 300) {
        logger.info('SATUSEHAT: encounter ' + encounterUuid + ' terkirim (HTTP ' + res.status + ').');
        // TODO: simpan mapping encounterUuid ↔ id resource SATUSEHAT (dari res.json)
    } else {
        // Lempar error → Mirth queue/retry sesuai konfigurasi destination
        throw 'SATUSEHAT POST gagal (HTTP ' + res.status + '): ' + res.body;
    }

} catch (e) {
    logger.error('encounter-bundle gagal: ' + e);
    throw e; // biarkan Mirth menangani retry/error store
}

/**
 * TODO (implementasi spesifik OpenMRS): tarik Encounter + sumber daya terkait
 * dari OpenMRS FHIR, normalisasi ke struktur yang dipakai builder.
 * Sesuaikan path identifier NIK (Patient.identifier) & konsep lokal di instalasi Anda.
 */
function openmrsGetEncounterBundle(base, encUuid) {
    // Contoh: GET base + '/Encounter/' + encUuid + '?_include=...'
    // Parse hasil → kembalikan objek terstruktur. Placeholder di bawah:
    throw 'openmrsGetEncounterBundle() belum diimplementasikan — sesuaikan dgn skema OpenMRS Anda.';
    /* return {
        patient: { nik: '', name: '' },
        practitioner: { nik: '', name: '' },
        encounter: { start: '', end: '' },
        conditions: [{ localConceptId: '' }],
        observations: [{ localTestId: '', value: 0, unit: '', effective: '' }]
    }; */
}
