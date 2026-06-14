/**
 * SATUSEHAT — OAuth2 Token Manager
 * Mirth Code Template (JavaScript / Rhino ES6).
 *
 * Cara pakai di Mirth:
 *   - Import file ini sebagai Code Template (library "SATUSEHAT").
 *   - Konfigurasi diambil dari Configuration Map (Settings → Configuration Map),
 *     yang nilainya diisi dari .env saat deploy. Lihat .env.example.
 *
 * CATATAN: implementasi awal — WAJIB diuji di Mirth sandbox sebelum produksi.
 * client_secret TIDAK boleh ditulis di sini; ambil dari configurationMap.
 */

/**
 * Mengembalikan access_token yang valid. Cache di globalMap, refresh bila kedaluwarsa.
 * @return {String} access token (tanpa prefix "Bearer ")
 */
function getAccessToken() {
    var now = Date.now();
    var cachedToken = globalMap.get('SATUSEHAT_ACCESS_TOKEN');
    var cachedExp = globalMap.get('SATUSEHAT_TOKEN_EXP');

    // Pakai cache bila masih valid (sisihkan buffer 60 detik).
    if (cachedToken && cachedExp && now < (cachedExp - 60000)) {
        return cachedToken;
    }
    return refreshAccessToken();
}

/**
 * Memaksa ambil token baru dari endpoint OAuth2 SATUSEHAT.
 */
function refreshAccessToken() {
    var authUrl = configurationMap.get('SATUSEHAT_AUTH_URL');
    var clientId = configurationMap.get('SATUSEHAT_CLIENT_ID');
    var clientSecret = configurationMap.get('SATUSEHAT_CLIENT_SECRET');

    if (!authUrl || !clientId || !clientSecret) {
        throw 'SATUSEHAT auth config tidak lengkap (cek Configuration Map).';
    }

    var body = 'grant_type=client_credentials'
        + '&client_id=' + encodeURIComponent(clientId)
        + '&client_secret=' + encodeURIComponent(clientSecret);

    var conn;
    try {
        var url = new Packages.java.net.URL(authUrl);
        conn = url.openConnection();
        conn.setRequestMethod('POST');
        conn.setRequestProperty('Content-Type', 'application/x-www-form-urlencoded');
        conn.setDoOutput(true);
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(15000);

        var os = conn.getOutputStream();
        os.write(new Packages.java.lang.String(body).getBytes('UTF-8'));
        os.flush();
        os.close();

        var status = conn.getResponseCode();
        var stream = (status >= 200 && status < 300)
            ? conn.getInputStream() : conn.getErrorStream();
        var responseText = readStream(stream);

        if (status < 200 || status >= 300) {
            throw 'Gagal ambil token SATUSEHAT (HTTP ' + status + '): ' + responseText;
        }

        var json = JSON.parse(responseText);
        var token = json.access_token;
        // expires_in dalam detik (umumnya 3599). Default 3600 bila tidak ada.
        var expiresInMs = (json.expires_in ? parseInt(json.expires_in, 10) : 3600) * 1000;

        globalMap.put('SATUSEHAT_ACCESS_TOKEN', token);
        globalMap.put('SATUSEHAT_TOKEN_EXP', Date.now() + expiresInMs);

        logger.info('SATUSEHAT: access_token diperbarui, berlaku ' + (expiresInMs / 1000) + ' detik.');
        return token;
    } finally {
        if (conn) { try { conn.disconnect(); } catch (e) {} }
    }
}

/**
 * Helper baca InputStream → String UTF-8.
 */
function readStream(inputStream) {
    if (!inputStream) return '';
    var reader = new Packages.java.io.BufferedReader(
        new Packages.java.io.InputStreamReader(inputStream, 'UTF-8'));
    var sb = new Packages.java.lang.StringBuilder();
    var line;
    while ((line = reader.readLine()) !== null) {
        sb.append(line);
    }
    reader.close();
    return sb.toString();
}
