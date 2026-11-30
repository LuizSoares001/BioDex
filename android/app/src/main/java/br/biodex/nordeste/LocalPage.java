package br.biodex.nordeste;

import android.content.Context;
import android.net.Uri;
import android.webkit.*;
import java.io.*;
import java.util.*;

final class LocalPage extends WebViewClient {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    private final Context context;
    private final Profiles profiles;
    private final String owner;
    LocalPage(Context context, Profiles profiles, String owner) {
        this.context=context; this.profiles=profiles; this.owner=owner;
    }
    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        // Nunca navegar o documento com a ponte nativa para conteúdo da internet.
        Uri uri=request.getUrl();
        if (request.hasGesture() && "https".equals(uri.getScheme()) && !ORIGIN.equals("https://"+uri.getAuthority())) {
            try { context.startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,uri)); }
            catch (android.content.ActivityNotFoundException ignored) {}
        }
        return true;
    }
    private WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri uri=request.getUrl();
        if (!"https".equals(uri.getScheme()) || !"appassets.androidplatform.net".equals(uri.getEncodedAuthority()) ||
                !"GET".equals(request.getMethod())) return missing();
        String path=uri.getPath();
        if (path==null || path.contains("..") || path.indexOf('\\')>=0 || !path.startsWith("/")) return missing();
        try {
            InputStream input;
            String mime;
            if (path.matches("/api/biodex/photos/[0-9a-f-]{36}")) {
                byte[] photo=profiles.photo(owner,uri.getLastPathSegment());
                if (photo==null) return missing();
                input=new ByteArrayInputStream(photo); mime="image/jpeg";
            } else {
                mime=path.endsWith(".webp") ? "image/webp" : path.endsWith(".html") ? "text/html" : path.endsWith(".css") ? "text/css" :
                        path.endsWith(".js") || path.endsWith(".mjs") ? "application/javascript" : null;
                if (mime==null) return missing();
                input=context.getAssets().open(path.substring(1));
            }
            Map<String,String> headers=new HashMap<>();
            headers.put("Cache-Control","no-store");
            headers.put("X-Content-Type-Options","nosniff");
            headers.put("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'");
            return new WebResourceResponse(mime,mime.startsWith("image/") ? null : "UTF-8",200,"OK",headers,input);
        } catch (IOException | RuntimeException e) { return missing(); }
    }
}
