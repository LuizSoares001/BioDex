package br.biodex.nordeste;

import android.net.Uri;
import android.util.Base64;
import java.security.*;
import java.nio.charset.StandardCharsets;
import org.json.*;

final class Inat {
    static final String REDIRECT = "br.biodex.nordeste://oauth/callback";
    static final String MANAGE = Remote.SITE + "/oauth/authorized_applications";
    static final String TOKEN_PAGE = Remote.SITE + "/users/api_token";
    static final String ME = "https://api.inaturalist.org/v1/users/me";
    static final String RENEW = "Atualize o token em Perfil → Token pessoal iNaturalist.";
    interface Secrets {
        JSONObject read() throws Exception;
        void write(JSONObject value) throws Exception;
        void clear() throws Exception;
    }
    private final Secrets vault;
    private final Remote remote;
    private final String clientId;
    private final boolean vision;
    private final boolean personal;
    Inat(Secrets vault, Remote remote, String clientId, boolean vision, boolean personal) {
        this.vault = vault; this.remote = remote; this.clientId = clientId; this.vision = vision;
        this.personal = personal;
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
    boolean linked() throws Exception {
        JSONObject data = vault.read();
        return personal ? data.has("personalJwt") && data.optLong("until") > System.currentTimeMillis() : data.has("access");
    }

    void savePersonal(String paste) throws Exception {
        if (!personal) throw new UserMessage("Entrada manual disponível no protótipo pessoal.");
        String token = paste.trim();
        if (token.regionMatches(true,0,"https://",0,8) || token.regionMatches(true,0,"http://",0,7))
            throw new UserMessage("Você colou o endereço da página. Copie o texto exibido dentro dela, incluindo o campo api_token.");
        long now = System.currentTimeMillis();
        long until = now + 24 * 60 * 60_000L;
        try {
            if (token.startsWith("{")) token = new JSONObject(token).getString("api_token").trim();
            if (token.length() > 16384 || !token.matches("[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+"))
                throw new IllegalArgumentException();
            String payload = token.split("\\.")[1];
            JSONObject claims = new JSONObject(new String(Base64.decode(payload,Base64.URL_SAFE),StandardCharsets.UTF_8));
            if (claims.has("exp")) until = Math.min(until,Math.multiplyExact(claims.getLong("exp"),1000L));
        } catch (IllegalArgumentException | ArithmeticException | JSONException e) {
            throw new UserMessage("Cole o JWT ou o JSON da página de token do iNaturalist.");
        }
        if (until <= now) throw new UserMessage("Este token já expirou. "+RENEW);
        // A assinatura e a aceitação da credencial são verificadas pelo provedor.
        try {
            JSONObject me = remote.json(ME,token,null,null);
            if (me.getJSONArray("results").getJSONObject(0).getLong("id") <= 0)
                throw new UserMessage("O iNaturalist não confirmou a conta deste token.");
        } catch (Remote.Status e) {
            if (e.status == 401 || e.status == 403) throw new UserMessage("O iNaturalist recusou o token. "+RENEW);
            throw e;
        }
        vault.write(new JSONObject().put("personalJwt",token).put("until",until));
    }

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
        if (personal) throw new UserMessage("Use Perfil → Token pessoal iNaturalist neste protótipo.");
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
        if (personal) {
            if (!data.has("personalJwt") || data.optLong("until") <= System.currentTimeMillis())
                throw new UserMessage(RENEW);
            try { return remote.suggest(data.getString("personalJwt"),jpeg); }
            catch (Remote.Status e) {
                if (e.status != 401) throw e;
                vault.clear();
                throw new UserMessage("O iNaturalist recusou o token salvo. "+RENEW);
            }
        }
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
        if (personal) {
            String message;
            if (vision) {
                message = linked ? "Token pessoal validado. A consulta por foto requer internet." : RENEW;
            } else {
                message = "O reconhecimento por foto está desativado neste APK enquanto a BioDex aguarda autorização do iNaturalist. "
                    + (linked ? "Token pessoal validado para este perfil." : "Token pessoal opcional para testar o vínculo da conta.");
            }
            return new JSONObject().put("identification",linked && vision ? "configured" : "not_configured").put("message",message);
        }
        String message = clientId.isEmpty() ? "Este APK aguarda o cadastro iNaturalist da BioDex." :
            !vision ? (linked ? "Conta conectada. " : "")+"O reconhecimento visual aguarda autorização para uso pela BioDex." :
            linked ? "Conta iNaturalist conectada. Identificação por foto requer internet." :
            "Abra Perfil e toque em Conectar iNaturalist para identificar fotos.";
        return new JSONObject().put("identification",linked && vision ? "configured" : "not_configured").put("message",message);
    }
}
