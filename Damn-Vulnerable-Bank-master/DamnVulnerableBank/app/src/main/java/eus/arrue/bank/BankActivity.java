package eus.arrue.bank;

import android.app.Activity;
import android.os.Bundle;
import android.text.InputType;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.NumberFormat;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class BankActivity extends Activity {
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final NumberFormat currency = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("es-ES"));
    private LinearLayout content;
    private String token;
    private boolean busy;
    private String pendingRecipient;
    private int pendingCents;
    private String pendingReference;

    @Override
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        showLogin();
    }

    private void resetScreen(String title) {
        ScrollView scroll = new ScrollView(this);
        scroll.setFitsSystemWindows(true);
        content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        int margin = Math.round(24 * getResources().getDisplayMetrics().density);
        content.setPadding(margin, margin, margin, margin);
        scroll.addView(content);
        setContentView(scroll);
        addText(title, 24);
    }

    private TextView addText(String value, int size) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        content.addView(view);
        return view;
    }

    private EditText input(String label, int type) {
        EditText field = new EditText(this);
        field.setHint(label);
        field.setContentDescription(label);
        field.setInputType(type);
        field.setSingleLine(true);
        field.setSaveEnabled(false);
        content.addView(field);
        return field;
    }

    private void action(String label, Runnable task) {
        Button button = new Button(this);
        button.setText(label);
        button.setOnClickListener(view -> {
            if (!busy) task.run();
        });
        content.addView(button);
    }

    private void showLogin() {
        resetScreen("Arrue Bank Lab");
        addText("Cuentas y saldo ficticios para pruebas locales.", 16);
        EditText username = input("Usuario", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        EditText password = input("Contraseña (mínimo 12 caracteres)", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        action("Iniciar sesión", () -> {
            JSONObject credentials = credentials(username, password);
            call("POST", "login", credentials, result -> {
                token = result.getString("token");
                showAccount();
            });
        });
        action("Crear cuenta", () -> call("POST", "register", credentials(username, password),
                result -> message(result.getString("message"))));
    }

    private JSONObject credentials(EditText username, EditText password) {
        JSONObject data = json("username", username.getText().toString().trim().toLowerCase(Locale.ROOT),
                "password", password.getText().toString());
        password.setText("");
        return data;
    }

    private void showAccount() {
        resetScreen("Tu cuenta");
        TextView balance = addText("Cargando saldo…", 20);
        Runnable refresh = () -> call("GET", "account", null, result -> balance.setText(
                result.getString("username") + " · " + formatCents(result.getInt("balance"))));
        action("Actualizar saldo", refresh);
        EditText recipient = input("Usuario del destinatario", InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        action("Añadir beneficiario", () -> call("POST", "beneficiaries", json("recipient", recipientName(recipient)),
                result -> message(result.getString("message"))));
        action("Ver beneficiarios", () -> call("GET", "beneficiaries", null, result -> {
            JSONArray entries = result.getJSONArray("beneficiaries");
            StringBuilder details = new StringBuilder();
            for (int index = 0; index < entries.length(); index++) {
                details.append(entries.getJSONObject(index).getString("username")).append('\n');
            }
            showDetails("Beneficiarios", details);
        }));
        EditText cents = input("Importe en céntimos", InputType.TYPE_CLASS_NUMBER);
        action("Transferir saldo ficticio", () -> {
            int amount;
            try {
                amount = Integer.parseInt(cents.getText().toString());
                if (amount <= 0) throw new NumberFormatException();
            } catch (NumberFormatException error) {
                message("Introduce un importe positivo en céntimos.");
                return;
            }
            String target = recipientName(recipient);
            if (!target.equals(pendingRecipient) || amount != pendingCents || pendingReference == null) {
                pendingRecipient = target;
                pendingCents = amount;
                pendingReference = UUID.randomUUID().toString();
            }
            call("POST", "transfers", json("recipient", target, "cents", amount, "requestId", pendingReference), result -> {
                pendingReference = null;
                cents.setText("");
                message(result.getString("message"));
                refresh.run();
            });
        });
        action("Ver movimientos", () -> call("GET", "transfers", null, result -> {
            JSONArray entries = result.getJSONArray("transfers");
            StringBuilder details = new StringBuilder();
            for (int index = 0; index < entries.length(); index++) {
                JSONObject entry = entries.getJSONObject(index);
                details.append(entry.getString("sender")).append(" → ").append(entry.getString("recipient"))
                        .append(" · ").append(formatCents(entry.getInt("cents"))).append('\n');
            }
            showDetails("Movimientos", details);
        }));
        action("Cerrar sesión", () -> call("POST", "logout", null, result -> clearSession()));
        refresh.run();
    }

    private String recipientName(EditText recipient) {
        return recipient.getText().toString().trim().toLowerCase(Locale.ROOT);
    }

    private String formatCents(int cents) {
        return currency.format(java.math.BigDecimal.valueOf(cents, 2));
    }

    private void showDetails(String title, StringBuilder details) {
        resetScreen(title);
        addText(details.length() == 0 ? "Todavía no hay registros." : details.toString(), 16);
        action("Volver a la cuenta", this::showAccount);
    }

    private void clearSession() {
        token = null;
        pendingReference = null;
        pendingRecipient = null;
        showLogin();
    }

    private void message(String text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    private static JSONObject json(Object... fields) {
        JSONObject object = new JSONObject();
        try {
            for (int index = 0; index < fields.length; index += 2) object.put((String) fields[index], fields[index + 1]);
        } catch (JSONException error) {
            throw new IllegalArgumentException(error);
        }
        return object;
    }

    private void call(String method, String route, JSONObject data, ResultHandler onSuccess) {
        busy = true;
        String currentToken = token;
        worker.execute(() -> {
            try {
                JSONObject result = BankApi.send(method, route, data, currentToken);
                runOnUiThread(() -> {
                    busy = false;
                    if (isFinishing() || isDestroyed()) return;
                    try {
                        onSuccess.accept(result);
                    } catch (JSONException error) {
                        message("Respuesta inesperada de la API local.");
                    }
                });
            } catch (Exception error) {
                runOnUiThread(() -> {
                    busy = false;
                    if (isFinishing() || isDestroyed()) return;
                    if (error instanceof BankApi.ApiError) {
                        if (((BankApi.ApiError) error).status == 401 && currentToken != null) clearSession();
                        message(error.getMessage());
                    } else {
                        if (route.equals("logout")) clearSession();
                        message("Comprueba la API local y la conexión ADB.");
                    }
                });
            }
        });
    }

    @Override
    protected void onDestroy() {
        token = null;
        worker.shutdownNow();
        super.onDestroy();
    }

    private interface ResultHandler {
        void accept(JSONObject result) throws JSONException;
    }
}
