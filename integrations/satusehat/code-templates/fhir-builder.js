/**
 * SATUSEHAT — FHIR R4 Resource & Bundle Builder
 * Mirth Code Template (Rhino ES6).
 *
 * Membangun resource sesuai profil SATUSEHAT lalu membungkusnya ke Bundle
 * type "transaction". Resource yang dibuat di bundle ini saling mereferensi
 * via urn:uuid (fullUrl), sedangkan entitas yang sudah ada di SATUSEHAT
 * (Patient/Practitioner/Organization/Location) direferensi via "Tipe/{id}".
 *
 * Sistem kode (verifikasi ke docs SATUSEHAT terbaru):
 *   ICD-10 : http://hl7.org/fhir/sid/icd-10
 *   LOINC  : http://loinc.org
 *   Encounter class (v3 ActCode): http://terminology.hl7.org/CodeSystem/v3-ActCode
 *
 * CATATAN: draft — wajib uji di Mirth sandbox.
 */

/** UUID untuk fullUrl intra-bundle. */
function newUuid() {
    return 'urn:uuid:' + Packages.java.util.UUID.randomUUID().toString();
}

/**
 * Encounter rawat jalan (ambulatory).
 * @param {Object} p {
 *   patientIhsId, patientName,
 *   practitionerIhsId, practitionerName,
 *   organizationId, locationId, locationName,
 *   start (ISO8601), end (ISO8601, opsional),
 *   status (default "finished")
 * }
 * @return {Object} resource Encounter
 */
function buildEncounter(p) {
    var enc = {
        resourceType: 'Encounter',
        status: p.status || 'finished',
        'class': {
            system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
            code: 'AMB',
            display: 'ambulatory'
        },
        subject: {
            reference: 'Patient/' + p.patientIhsId,
            display: p.patientName || undefined
        },
        participant: [{
            type: [{
                coding: [{
                    system: 'http://terminology.hl7.org/CodeSystem/v3-ParticipationType',
                    code: 'ATND',
                    display: 'attender'
                }]
            }],
            individual: {
                reference: 'Practitioner/' + p.practitionerIhsId,
                display: p.practitionerName || undefined
            }
        }],
        period: { start: p.start, end: p.end || undefined },
        serviceProvider: { reference: 'Organization/' + p.organizationId }
    };
    if (p.locationId) {
        enc.location = [{
            location: {
                reference: 'Location/' + p.locationId,
                display: p.locationName || undefined
            }
        }];
    }
    return enc;
}

/**
 * Condition (diagnosis) terkait Encounter.
 * @param {Object} p {
 *   patientIhsId, patientName, encounterUuid (urn:uuid),
 *   icd10Code, icd10Display, recordedDate (ISO8601, opsional)
 * }
 */
function buildCondition(p) {
    return {
        resourceType: 'Condition',
        clinicalStatus: {
            coding: [{
                system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                code: 'active', display: 'Active'
            }]
        },
        category: [{
            coding: [{
                system: 'http://terminology.hl7.org/CodeSystem/condition-category',
                code: 'encounter-diagnosis', display: 'Encounter Diagnosis'
            }]
        }],
        code: {
            coding: [{
                system: 'http://hl7.org/fhir/sid/icd-10',
                code: p.icd10Code, display: p.icd10Display
            }]
        },
        subject: { reference: 'Patient/' + p.patientIhsId, display: p.patientName || undefined },
        encounter: { reference: p.encounterUuid },
        recordedDate: p.recordedDate || undefined
    };
}

/**
 * Observation vital-sign sederhana (numeric) terkait Encounter.
 * @param {Object} p {
 *   patientIhsId, patientName, encounterUuid,
 *   loincCode, loincDisplay, value (number), unit,
 *   effective (ISO8601)
 * }
 */
function buildObservation(p) {
    return {
        resourceType: 'Observation',
        status: 'final',
        category: [{
            coding: [{
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: 'vital-signs', display: 'Vital Signs'
            }]
        }],
        code: {
            coding: [{ system: 'http://loinc.org', code: p.loincCode, display: p.loincDisplay }]
        },
        subject: { reference: 'Patient/' + p.patientIhsId, display: p.patientName || undefined },
        encounter: { reference: p.encounterUuid },
        effectiveDateTime: p.effective || undefined,
        valueQuantity: {
            value: p.value,
            unit: p.unit,
            system: 'http://unitsofmeasure.org',
            code: p.unit
        }
    };
}

/**
 * Bungkus daftar resource menjadi Bundle transaction.
 * @param {Array} items  [{ fullUrl, resource }]
 * @return {Object} Bundle
 */
function buildBundle(items) {
    var entries = [];
    for (var i = 0; i < items.length; i++) {
        entries.push({
            fullUrl: items[i].fullUrl,
            resource: items[i].resource,
            request: { method: 'POST', url: items[i].resource.resourceType }
        });
    }
    return { resourceType: 'Bundle', type: 'transaction', entry: entries };
}
