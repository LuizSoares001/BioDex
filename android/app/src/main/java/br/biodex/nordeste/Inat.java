package br.biodex.nordeste;

import android.net.Uri;
import android.util.Base64;
import java.security.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

final class Inat {
    static final String REDIRECT = "br.biodex.nordeste://oauth/callback";
    static final String MANAGE = Remote.SITE + "/oauth/authorized_applications";
    interface Secrets {
        JSONObject read() throws Exception;
        void write(JSONObject value) throws Exception;
        void clear() throws Exception;
    }
    private final Secrets vault;
    private final Remote remote;
    private final String clientId;
    private final boolean vision;
    Inat(Secrets vault, Remote remote, String clientId, boolean vision) {
        this.vault = vault; this.remote = remote; this.clientId = clientId; this.vision = vision;
    }
    private static String b64(byte[] bytes) {
        return Base64.encodeToString(bytes,Base64.NO_PADDING | Base64.NO_WRAP | Base64.URL_SAFE);
    }
    private static String random() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        return b64(bytes);
    }
    private static byte[] ascii(String s) { return s.getBytes(StandardCharsets.US_ASCII); }
    static String challenge(String verifier) throws Exception {
        return b64(MessageDigest.getInstance("SHA-256").digest(ascii(verifier)));
    }
    boolean linked() throws Exception { return vault.read().has("access"); }

    String begin() throws Exception {
        if (clientId.isEmpty()) throw new UserMessage("Esta versão precisa do cadastro público do BioDex no iNaturalist.");
        String state = random(), verifier = random();
        JSONObject data = vault.read();
        data.put("pending",new JSONObject().put("state",state).put("verifier",verifier).put("time",System.currentTimeMillis()));
        vault.write(data);
        return Uri.parse(Remote.SITE+"/oauth/authorize").buildUpon()
            .appendQueryParameter("response_type","code").appendQueryParameter("client_id",clientId)
            .appendQueryParameter("redirect_uri",REDIRECT).appendQueryParameter("state",state)
            .appendQueryParameter("code_challenge",challenge(verifier)).appendQueryParameter("code_challenge_method","S256").build().toString();
    }

    static boolean isCallback(Uri uri) {
        return uri != null && uri.isHierarchical() && "br.biodex.nordeste".equals(uri.getScheme()) &&
                "oauth".equals(uri.getEncodedAuthority()) && "/callback".equals(uri.getEncodedPath()) && uri.getFragment() == null;
    }
    void finish(Uri uri) throws Exception {
        JSONObject data = vault.read(), pending = data.optJSONObject("pending");
        if (!isCallback(uri) || pending == null || uri.getQueryParameters("state").size()!=1 ||
            !MessageDigest.isEqual(ascii(pending.getString("state")),ascii(uri.getQueryParameter("state"))))
            throw new UserMessage("Retorno de autorização inválido para este perfil.");
        data.remove("pending");
        vault.write(data);
        long age = System.currentTimeMillis()-pending.getLong("time");
        if (age<0 || age>10*60_000) throw new UserMessage("O pedido expirou. Conecte novamente.");
        if (uri.getQueryParameter("error") != null) throw new UserMessage("Autorização cancelada ou recusada. Seu progresso está salvo.");
        String code = uri.getQueryParameter("code");
        if (uri.getQueryParameters("code").size()!=1 || code == null || code.isEmpty()) throw new UserMessage("O retorno veio sem um código válido.");
        String form = new Uri.Builder().appendQueryParameter("grant_type","authorization_code").appendQueryParameter("client_id",clientId)
            .appendQueryParameter("redirect_uri",REDIRECT).appendQueryParameter("code",code)
            .appendQueryParameter("code_verifier",pending.getString("verifier")).build().getEncodedQuery();
        JSONObject access = remote.json(Remote.SITE+"/oauth/token",null,"application/x-www-form-urlencoded",ascii(form));
        JSONObject linked = new JSONObject().put("access",required(access,"access_token"));
        vault.write(linked);
        jwt(linked,false);
    }
    private static String required(JSONObject response, String key) throws Exception {
        String token = response.optString(key,"");
        if (token.isEmpty() || response.isNull(key)) throw new UserMessage("O iNaturalist retornou uma credencial inválida.");
        return token;
    }

    private String jwt(JSONObject data, boolean force) throws Exception {
        if (!data.has("access")) throw new UserMessage("Conecte sua conta iNaturalist neste perfil.");
        long now = System.currentTimeMillis();
        if (!force && data.has("jwt") && data.optLong("until") > now+60_000) return data.getString("jwt");
        try {
            String token = required(remote.json(Remote.SITE+"/users/api_token",data.getString("access"),null,null),"api_token");
            long until = now + 24*60*60_000L;
            String[] parts = token.split("\\.");
            if (parts.length == 3) {
                JSONObject claims = new JSONObject(new String(Base64.decode(parts[1],Base64.URL_SAFE),StandardCharsets.UTF_8));
                if (claims.has("exp")) until = Math.min(until,claims.getLong("exp")*1000);
            }
            vault.write(data.put("jwt",token).put("until",until));
            return token;
        } catch (Remote.Status e) {
            if (e.status != 401 && e.status != 403) throw e;
            vault.clear();
            throw new UserMessage("A autorização iNaturalist perdeu a validade. Conecte novamente.");
        }
    }
    JSONObject identify(byte[] jpeg) throws Exception {
        if (!vision) throw new UserMessage("Uso do reconhecimento visual pela BioDex aguarda autorização.");
        JSONObject data = vault.read();
        String token = jwt(data,false);
        try { return remote.suggest(token,jpeg); }
        catch (Remote.Status e) {
            if (e.status != 401) throw e;
            String renewed = jwt(data,true);
            try { return remote.suggest(renewed,jpeg); }
            catch (Remote.Status retry) {
                if (retry.status != 401) throw retry;
                throw new UserMessage("O serviço visual recusou o novo JWT. Reconecte sua conta e confira o acesso da BioDex.");
            }
        }
    }
    void cancel() throws Exception {
        JSONObject data = vault.read();
        if (data.remove("pending") != null) vault.write(data);
    }
    void disconnect() throws Exception { vault.clear(); }

    JSONObject health() throws Exception {
        boolean linked = linked();
        String message = clientId.isEmpty() ? "Este APK aguarda o cadastro iNaturalist da BioDex." :
            !vision ? (linked ? "Conta conectada. " : "")+"O reconhecimento visual aguarda autorização para uso pela BioDex." :
            linked ? "Conta iNaturalist conectada. Identificação por foto requer internet." :
            "Abra Perfil e toque em Conectar iNaturalist para identificar fotos.";
        return new JSONObject().put("identification",linked && vision ? "configured" : "not_configured").put("message",message);
    }
}
