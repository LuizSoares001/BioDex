package br.biodex.nordeste;

import android.net.Uri;
import org.json.*;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import javax.net.ssl.HttpsURLConnection;

class Remote {
    static final String SITE = "https://www.inaturalist.org";
    static final String SUGGEST = "https://api.inaturalist.org/v2/taxa/suggest";
    static final String GBIF = "https://api.gbif.org/v2/species/match";
    static final String CHECKLIST = "7ddf754f-d193-4cc9-b351-99906754a03b";

    static class Status extends UserMessage {
        final int status;
        Status(int status) {
            super(status == 403 ? "O provedor recusou o acesso a esta função." :
                status == 429 ? "Limite de consultas atingido. Tente mais tarde." :
                "O provedor não concluiu a consulta. Tente novamente.");
            this.status = status;
        }
    }
    JSONObject json(String url, String auth, String type, byte[] body) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection)new URL(url).openConnection();
        try {
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false); c.setConnectTimeout(12000); c.setReadTimeout(18000);
            c.setRequestProperty("Accept","application/json");
            c.setRequestProperty("User-Agent","BioDex-Nordeste/0.1 (Android)");
            if (auth != null) c.setRequestProperty("Authorization","Bearer " + auth);
            if (body != null) {
                c.setRequestMethod("POST"); c.setDoOutput(true);
                c.setRequestProperty("Content-Type",type); c.setFixedLengthStreamingMode(body.length);
                try (OutputStream out = c.getOutputStream()) { out.write(body); }
            }
            int status = c.getResponseCode();
            if (status < 200 || status >= 300) throw new Status(status);
            try (InputStream in = c.getInputStream()) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                byte[] chunk = new byte[8192]; int n;
                while ((n = in.read(chunk)) != -1) {
                    if (bytes.size()+n > 2*1024*1024) throw new UserMessage("Resposta do provedor muito grande.");
                    bytes.write(chunk,0,n);
                }
                return new JSONObject(bytes.toString("UTF-8"));
            }
        } catch (IOException e) { throw new UserMessage("Falha de conexão. Verifique a internet e tente novamente."); }
        finally { c.disconnect(); }
    }

    JSONObject match(String name, String rank) throws Exception {
        if (name.isEmpty() || name.length() > 200) throw new UserMessage("Nome científico inválido.");
        Uri.Builder uri = Uri.parse(GBIF).buildUpon().appendQueryParameter("scientificName",name).appendQueryParameter("checklistKey",CHECKLIST);
        if (!rank.isEmpty()) uri.appendQueryParameter("taxonRank",rank);
        return json(uri.toString(),null,null,null);
    }
    JSONObject suggest(String jwt, byte[] jpeg) throws Exception {
        String boundary = UUID.randomUUID().toString();
        ByteArrayOutputStream body = new ByteArrayOutputStream();
        for (String[] field : new String[][]{{"source","visual"},{"locale","pt-BR"},{"limit","5"},{"fields","all"}}) {
            body.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\""+field[0]+"\"\r\n\r\n"+field[1]+"\r\n").getBytes(StandardCharsets.UTF_8));
        }
        body.write(("--"+boundary+"\r\nContent-Disposition: form-data; name=\"image\"; filename=\"observacao.jpg\"\r\nContent-Type: image/jpeg\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        body.write(jpeg);
        body.write(("\r\n--"+boundary+"--\r\n").getBytes(StandardCharsets.US_ASCII));
        JSONArray results = json(SUGGEST,jwt,"multipart/form-data; boundary="+boundary,body.toByteArray()).getJSONArray("results");
        JSONArray candidates = new JSONArray();
        for (int i=0; i<Math.min(5,results.length()); i++) {
            JSONObject item = results.getJSONObject(i), taxon = item.getJSONObject("taxon");
            candidates.put(new JSONObject().put("externalId",taxon.getString("id")).put("scientificName",taxon.getString("name"))
                    .put("commonName",taxon.opt("preferred_common_name")).put("rank",taxon.opt("rank"))
                    .put("iconicTaxon",taxon.opt("iconic_taxon_name")).put("score",item.getDouble("score")));
        }
        return new JSONObject().put("source","inaturalist").put("candidates",candidates);
    }
}
