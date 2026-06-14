/**
 * SATUSEHAT — Lookup Terminologi (ICD-10 / KFA / LOINC)
 * Mirth Code Template.
 *
 * Tabel mapping di-load dari mapping/*.csv ke globalMap saat channel deploy
 * (lihat loadMappingTables()). Lookup runtime tinggal baca dari Map.
 *
 * CATATAN: implementasi awal — uji di Mirth dulu.
 */

/**
 * Panggil sekali di Deploy Script tiap channel (atau channel deploy global).
 * Membaca CSV mapping dari path yang dikonfigurasi di Configuration Map:
 *   SATUSEHAT_MAPPING_DIR = path absolut ke folder mapping/ (mount ke container Mirth)
 */
function loadMappingTables() {
    var dir = configurationMap.get('SATUSEHAT_MAPPING_DIR');
    if (!dir) { logger.warn('SATUSEHAT_MAPPING_DIR belum diset; lookup akan kosong.'); return; }
    globalMap.put('MAP_ICD10', loadCsvMap(dir + '/diagnosis-icd10.csv', 0, 2, 3));
    globalMap.put('MAP_KFA',   loadCsvMap(dir + '/drug-kfa.csv', 0, 2, 3));
    globalMap.put('MAP_LOINC', loadCsvMap(dir + '/lab-loinc.csv', 0, 2, 3));
    logger.info('SATUSEHAT: tabel mapping dimuat.');
}

/** @return {Object|null} { code, display } atau null bila belum dipetakan */
function mapIcd10(localConceptId) { return lookupMap('MAP_ICD10', localConceptId); }
function mapKfa(localDrugId)      { return lookupMap('MAP_KFA', localDrugId); }
function mapLoinc(localTestId)    { return lookupMap('MAP_LOINC', localTestId); }

function lookupMap(mapName, key) {
    if (key === null || key === undefined) return null;
    var m = globalMap.get(mapName);
    if (!m) return null;
    return m[String(key)] || null;
}

/**
 * Parse CSV sederhana → { localKey: { code, display } }.
 * Abaikan baris kosong & baris komentar (diawali '#').
 */
function loadCsvMap(filePath, keyIdx, codeIdx, displayIdx) {
    var map = {};
    var reader;
    try {
        reader = new Packages.java.io.BufferedReader(
            new Packages.java.io.InputStreamReader(
                new Packages.java.io.FileInputStream(filePath), 'UTF-8'));
        var line; var first = true;
        while ((line = reader.readLine()) !== null) {
            line = String(line).trim();
            if (!line || line.charAt(0) === '#') continue;
            if (first) { first = false; continue; } // skip header
            var cols = line.split(',');
            var key = (cols[keyIdx] || '').trim();
            var code = (cols[codeIdx] || '').trim();
            if (!key || !code) continue;
            map[key] = { code: code, display: (cols[displayIdx] || '').trim() };
        }
    } catch (e) {
        logger.error('SATUSEHAT: gagal load ' + filePath + ': ' + e);
    } finally {
        if (reader) { try { reader.close(); } catch (e) {} }
    }
    return map;
}
