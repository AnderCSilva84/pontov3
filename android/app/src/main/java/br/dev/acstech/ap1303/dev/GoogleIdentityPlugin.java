package br.dev.acstech.ap1303.dev;

import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.CustomCredential;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.core.content.ContextCompat;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.security.SecureRandom;
import android.util.Base64;

// Somente credencial transitória. Firebase JS mantém a única sessão do aplicativo.
@CapacitorPlugin(name = "GoogleIdentity")
public class GoogleIdentityPlugin extends Plugin {
    private CancellationSignal cancellation;
    private PluginCall pending;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable timeout;

    @PluginMethod public void signIn(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (pending != null) { call.reject("Confirmação em andamento.", "google/ocupado"); return; }
            int resource = getContext().getResources().getIdentifier("default_web_client_id", "string", getContext().getPackageName());
            if (resource == 0) { call.reject("Configuração Google ausente.", "google/configuracao"); return; }
            String clientId = getContext().getString(resource);
            if (!clientId.endsWith(".apps.googleusercontent.com")) { call.reject("Configuração Google inválida.", "google/configuracao"); return; }
            pending = call;
            cancellation = new CancellationSignal();
            byte[] nonceBytes = new byte[32]; new SecureRandom().nextBytes(nonceBytes);
            String nonce = Base64.encodeToString(nonceBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(clientId).setNonce(nonce).build();
            GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
            timeout = () -> { if (pending == call) { cancellation.cancel(); finish(call, null, "google/timeout"); } };
            handler.postDelayed(timeout, 120000);
            try {
                CredentialManager.create(getContext()).getCredentialAsync(getActivity(), request, cancellation,
                    ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                        @Override public void onResult(GetCredentialResponse response) {
                            if (pending != call) return;
                            try {
                                if (!(response.getCredential() instanceof CustomCredential)) { finish(call,null,"google/credencial"); return; }
                                CustomCredential c = (CustomCredential) response.getCredential();
                                if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) { finish(call,null,"google/credencial"); return; }
                                String token = GoogleIdTokenCredential.createFrom(c.getData()).getIdToken();
                                String[] parts = token.split("\\.");
                                if (parts.length != 3) { finish(call,null,"google/credencial"); return; }
                                org.json.JSONObject payload = new org.json.JSONObject(new String(Base64.decode(parts[1], Base64.URL_SAFE), java.nio.charset.StandardCharsets.UTF_8));
                                if (!nonce.equals(payload.optString("nonce"))) { finish(call,null,"google/credencial"); return; }
                                finish(call,token,null);
                            } catch (Exception ignored) { finish(call,null,"google/credencial"); }
                        }
                        @Override public void onError(GetCredentialException error) {
                            finish(call,null,error instanceof GetCredentialCancellationException ? "google/cancelado" : "google/indisponivel");
                        }
                    });
            } catch (Exception ignored) { finish(call,null,"google/indisponivel"); }
        });
    }
    private void finish(PluginCall call, String token, String code) {
        if (pending != call) return;
        handler.removeCallbacks(timeout); pending = null; cancellation = null;
        if (code != null) { call.reject("Não foi possível concluir a confirmação Google.",code); return; }
        JSObject data = new JSObject(); data.put("idToken",token); call.resolve(data);
    }
    @PluginMethod public void clear(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), null,
            ContextCompat.getMainExecutor(getContext()),new CredentialManagerCallback<Void,ClearCredentialException>() {
                @Override public void onResult(Void result) { call.resolve(); }
                @Override public void onError(ClearCredentialException ignored) { call.reject("Seleção não disponível.","google/indisponivel"); }
            });
    }
    @Override protected void handleOnDestroy() {
        if (cancellation != null) cancellation.cancel();
        if (pending != null) finish(pending,null,"google/cancelado");
        super.handleOnDestroy();
    }
}
