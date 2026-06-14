/**
 * SATUSEHAT — HTTP Client (FHIR R4)
 * Mirth Code Template. Dependensi: auth.js (getAccessToken), readStream.
 *
 * CATATAN: implementasi awal — uji di sandbox dulu.
 */

/**
 * GET ke FHIR base SATUSEHAT.
 * @param {String} path  contoh: "/Patient?identifier=..."
 * @return {Object} { status, body, json }
 */
function satusehatGet(path) {
    return satusehatRequest('GET', path, null);
}

/**
 * POST ke FHIR base SATUSEHAT (mis. Bundle transaction).
 * @param {String} path  contoh: "" untuk root, atau "/Patient"
 * @param {Object|String} payload  objek (akan di-stringify) atau string JSON
 * @return {Object} { status, body, json }
 */
function satusehatPost(path, payload) {
    var bodyStr = (typeof payload === 'string') ? payload : JSON.stringify(payload);
    return satusehatRequest('POST', path, bodyStr);
}

function satusehatRequest(method, path, body) {
    var base = configurationMap.get('SATUSEHAT_FHIR_BASE_URL');
    if (!base) throw 'SATUSEHAT_FHIR_BASE_URL belum dikonfigurasi.';
    var token = getAccessToken();

    var conn;
    try {
        var url = new Packages.java.net.URL(base + path);
        conn = url.openConnection();
        conn.setRequestMethod(method);
        conn.setRequestProperty('Authorization', 'Bearer ' + token);
        conn.setRequestProperty('Accept', 'application/json');
        conn.setConnectTimeout(20000);
        conn.setReadTimeout(30000);

        if (body !== null && method !== 'GET') {
            conn.setRequestProperty('Content-Type', 'application/json');
            conn.setDoOutput(true);
            var os = conn.getOutputStream();
            os.write(new Packages.java.lang.String(body).getBytes('UTF-8'));
            os.flush();
            os.close();
        }

        var status = conn.getResponseCode();
        var stream = (status >= 200 && status < 300)
            ? conn.getInputStream() : conn.getErrorStream();
        var responseText = readStream(stream);

        var json = null;
        try { json = responseText ? JSON.parse(responseText) : null; } catch (e) { /* non-JSON */ }

        return { status: status, body: responseText, json: json };
    } finally {
        if (conn) { try { conn.disconnect(); } catch (e) {} }
    }
}
