package eus.arrue.bank;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.Proxy;
import java.net.URL;
import java.nio.charset.StandardCharsets;

final class BankApi {
    private static final String BASE_URL = "http://127.0.0.1:3000/api/";

    static JSONObject send(String method, String route, JSONObject body, String token) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(BASE_URL + route).openConnection(Proxy.NO_PROXY);
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(7000);
            connection.setRequestMethod(method);
            if (token != null) connection.setRequestProperty("Authorization", "Bearer " + token);
            if (body != null) {
                byte[] content = body.toString().getBytes(StandardCharsets.UTF_8);
                connection.setDoOutput(true);
                connection.setRequestProperty("Content-Type", "application/json");
                connection.setFixedLengthStreamingMode(content.length);
                try (OutputStream output = connection.getOutputStream()) {
                    output.write(content);
                }
            }
            int status = connection.getResponseCode();
            InputStream responseStream = status < 400 ? connection.getInputStream() : connection.getErrorStream();
            if (responseStream == null) throw new IOException("Sin respuesta de la API local.");
            try (InputStream input = responseStream; ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[4096];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    if (output.size() + count > 32768) throw new IOException("Respuesta demasiado grande.");
                    output.write(buffer, 0, count);
                }
                JSONObject result = new JSONObject(new String(output.toByteArray(), StandardCharsets.UTF_8));
                if (status < 200 || status >= 300) {
                    throw new ApiError(status, result.optString("message", "No se pudo completar la operación."));
                }
                return result;
            }
        } finally {
            connection.disconnect();
        }
    }

    static final class ApiError extends IOException {
        final int status;

        ApiError(int status, String message) {
            super(message);
            this.status = status;
        }
    }
}
