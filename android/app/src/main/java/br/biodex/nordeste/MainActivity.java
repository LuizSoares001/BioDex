package br.biodex.nordeste;

import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import org.json.*;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    // Serializar gravações, inclusive se o Android recriar a Activity entre dois pedidos.
    final ExecutorService worker=Work.QUEUE;
    private static final class Work { static final ExecutorService QUEUE=Executors.newSingleThreadExecutor(); }
    private Profiles profiles;
    private PhotoPicker picker;
    private volatile Session current;
    private Uri callback;
    private boolean inBrowser;
    private LinearLayout page;
    private TextView loginStatus;
    private int dp(int value) { return Math.round(value*getResources().getDisplayMetrics().density); }
    private static String explanation(Exception e) {
        return e instanceof UserMessage ? e.getMessage() : "Não foi possível concluir a ação. Tente novamente.";
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        getWindow().setStatusBarColor(Color.rgb(23,61,53));
        profiles=new Profiles(getApplicationContext());
        picker=new PhotoPicker(this);
        receive(getIntent());
        if (BuildConfig.PERSONAL_TOKEN && callback==null) startPersonal();
        else login();
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        receive(intent);
        if (current!=null) consumeCallback(current);
    }
    private void receive(Intent intent) {
        if (intent!=null && Intent.ACTION_VIEW.equals(intent.getAction()) && Inat.isCallback(intent.getData())) {
            callback=intent.getData();
            inBrowser=false;
            setIntent(new Intent(this,MainActivity.class));
        }
    }
    @Override protected void onResume() {
        super.onResume();
        if (BuildConfig.PERSONAL_TOKEN && current!=null) current.refreshProvider();
        if (inBrowser && current!=null) {
            inBrowser=false;
            Session session=current;
            session.job(()->{session.inat.cancel(); return null;},result->message("Conexão cancelada. Você pode tentar novamente."));
        }
    }
    private void consumeCallback(Session session) {
        Uri uri=callback;
        callback=null;
        if(uri!=null) session.job(()->{session.inat.finish(uri);return null;},ignored->{
            message("Conta iNaturalist conectada a este perfil."); session.refreshProvider();
        });
    }
    private void message(String text) { Toast.makeText(this,text,Toast.LENGTH_LONG).show(); }
    private LinearLayout column() {
        LinearLayout l=new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        return l;
    }
    private TextView label(String text,int size) {
        TextView v=new TextView(this); v.setText(text); v.setTextSize(size); v.setTextColor(Color.rgb(23,61,53)); return v;
    }
    private Button button(String text,Runnable click) {
        Button b=new Button(this); b.setText(text); b.setAllCaps(false); b.setOnClickListener(v->click.run()); return b;
    }
    private void root() {
        page=column(); page.setFitsSystemWindows(true); page.setBackgroundColor(Color.rgb(239,243,237)); setContentView(page);
    }
    private SharedPreferences launchPrefs() { return getSharedPreferences("entrada", MODE_PRIVATE); }
    private void startPersonal() {
        root();
        page.addView(label("Abrindo BioDex…",20));
        worker.execute(()->{
            try {
                String owner=launchPrefs().getString("perfil",null);
                String name=profiles.profileName(owner);
                if (name!=null) openOnScreen(owner,name);
                else if (!profiles.hasProfiles()) openOnScreen(profiles.deviceProfile(),"");
                else runOnUiThread(()->{if (!isDestroyed() && !isFinishing()) login();});
            } catch (RuntimeException e) {
                runOnUiThread(()->{if (!isDestroyed() && !isFinishing()) {login(); message(explanation(e));}});
            }
        });
    }
    private void openOnScreen(String owner,String name) {
        runOnUiThread(()->{if (!isDestroyed() && !isFinishing() && current==null) open(owner,name);});
    }
    private void login() {
        root();
        ScrollView scroll=new ScrollView(this); page.addView(scroll);
        LinearLayout fields=column(); fields.setPadding(dp(24),dp(44),dp(24),dp(20)); scroll.addView(fields);
        fields.addView(label("BioDex Nordeste",32)); fields.addView(label("Perfil neste aparelho",21));
        EditText name=new EditText(this), password=new EditText(this);
        name.setSingleLine(); name.setHint("Nome do perfil BioDex"); name.setSaveEnabled(false);
        password.setSingleLine(); password.setHint("Senha local");
        password.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        password.setSaveEnabled(false);
        fields.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        fields.addView(name); fields.addView(password);
        Button enter=button("Entrar",()->{}), create=button("Criar perfil",()->{});
        fields.addView(enter); fields.addView(create);
        if (BuildConfig.PERSONAL_TOKEN && callback==null) {
            fields.addView(label("Entre uma vez para retomar sua coleção. Você também pode jogar em um perfil separado neste aparelho.",16));
            fields.addView(button("Jogar sem login",()->{
                worker.execute(()->{
                    try { openOnScreen(profiles.deviceProfile(),""); }
                    catch (RuntimeException e) { runOnUiThread(()->message(explanation(e))); }
                });
            }));
        }
        loginStatus=label(callback==null ? "" : "Entre no perfil que iniciou a conexão com o iNaturalist.",16);
        fields.addView(loginStatus);
        fields.addView(label("O progresso e as fotos ficam neste aparelho. Desinstalar o BioDex ou perder o aparelho pode apagar sua coleção definitivamente. Guarde sua senha local.",15));
        View.OnClickListener submit=v->{
            enter.setEnabled(false); create.setEnabled(false);
            String username=name.getText().toString().trim();
            char[] secret=new char[password.length()]; password.getText().getChars(0,secret.length,secret,0);
            password.setText(""); loginStatus.setText(R.string.opening_profile);
            ((android.view.inputmethod.InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(password.getWindowToken(),0);
            worker.execute(()->{
                try {
                    String owner=profiles.authenticate(username,secret,v==create);
                    openOnScreen(owner,username);
                } catch(Exception e) {
                    runOnUiThread(()->{enter.setEnabled(true); create.setEnabled(true); loginStatus.setText(explanation(e));});
                }
            });
        };
        enter.setOnClickListener(submit); create.setOnClickListener(submit);
    }
    private void open(String owner,String name) {
        if (BuildConfig.PERSONAL_TOKEN) launchPrefs().edit().putString("perfil",owner).apply();
        if (name.isEmpty()) name="Neste aparelho";
        root();
        WebView web=new WebView(this);
        Session session=new Session(owner,name,web);
        current=session;
        Button account=button("Perfil · "+name,()->account(session));
        page.addView(account,new LinearLayout.LayoutParams(-1,dp(44)));
        page.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true); settings.setAllowFileAccess(false); settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE); settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebViewClient(new LocalPage(this,profiles,owner));
        web.addJavascriptInterface(session,"BioDexAndroid");
        web.loadUrl(LocalPage.ORIGIN+"/index.html#dex");
        consumeCallback(session);
    }
    private void account(Session s) {
        s.job(()->s.inat.linked(),linked->{
            String[] actions={linked ? "Desconectar iNaturalist" : "Conectar iNaturalist","Gerenciar autorizações no iNaturalist","Sair do perfil","Excluir perfil neste aparelho"};
            if (BuildConfig.PERSONAL_TOKEN) {
                actions[0]="Token pessoal iNaturalist";
                actions[1]="Remover token deste perfil";
            }
            new AlertDialog.Builder(this).setTitle(s.name).setItems(actions,(d,i)->{
                if(i==0 && BuildConfig.PERSONAL_TOKEN) personalToken(s,linked);
                else if(i==1 && BuildConfig.PERSONAL_TOKEN) s.job(()->{s.inat.disconnect();return null;},value->{
                    s.refreshProvider(); message("Token removido deste perfil.");
                });
                else if(i==0 && linked) s.job(()->{s.inat.disconnect();return null;},value->{
                    s.refreshProvider(); message("Vínculo removido do aparelho. Para revogar no iNaturalist, abra Gerenciar autorizações.");
                });
                else if(i==0) new AlertDialog.Builder(this).setTitle("Conectar iNaturalist")
                    .setMessage("Confira a conta exibida no navegador, especialmente em aparelho compartilhado. Autorize somente a sua conta.")
                    .setNegativeButton("Cancelar",null).setPositiveButton("Abrir iNaturalist",(dialog,which)->s.job(s.inat::begin,url->{
                        inBrowser=browse(url);
                    })).show();
                else if(i==1) browse(Inat.MANAGE);
                else if(i==2) logout();
                else if(i==3) new AlertDialog.Builder(this).setTitle("Excluir "+s.name+"?")
                    .setMessage("A coleção, as fotos, o XP e o vínculo iNaturalist deste perfil serão apagados definitivamente deste aparelho.")
                    .setNegativeButton("Cancelar",null).setPositiveButton("Excluir perfil",(dialog,which)->s.job(()->{
                        s.inat.disconnect(); profiles.delete(s.owner); return null;
                    },ignored->logout())).show();
            }).show();
        });
    }
    private void personalToken(Session s, boolean linked) {
        LinearLayout form=column();
        form.setPadding(dp(20),dp(8),dp(20),dp(4));
        form.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        String status=linked ? "Este perfil já possui um token. " : "";
        form.addView(label(status+"Entre na sua conta na página oficial do iNaturalist. Se precisar criar uma conta, faça o cadastro no site. Copie o texto da página do token com o campo api_token e cole aqui.",16));
        form.addView(button("Abrir página do token",()->browse(Inat.TOKEN_PAGE)));
        EditText input=new EditText(this);
        input.setHint("Cole o JWT ou o JSON da página");
        input.setSingleLine();
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setSaveEnabled(false);
        input.setImeOptions(android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING);
        input.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(20000)});
        form.addView(input);
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Token pessoal iNaturalist").setView(form)
            .setNegativeButton("Cancelar",null)
            .setPositiveButton("Validar e salvar",(d,i)->{
                String paste=input.getText().toString();
                s.job(()->{s.inat.savePersonal(paste);return null;},ignored->{
                    message("Token confirmado pelo iNaturalist e salvo neste perfil."); s.refreshProvider();
                });
            }).create();
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        dialog.setOnDismissListener(d->input.getText().clear());
        dialog.show();
    }
    private boolean browse(String url) {
        try { startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE)); return true; }
        catch(ActivityNotFoundException e) { message("Instale ou habilite um navegador para abrir o iNaturalist."); return false; }
    }
    @Override public void onBackPressed() {
        Session session=current;
        if (session!=null) {
            String url=session.web.getUrl();
            String panel=url==null ? null : Uri.parse(url).getFragment();
            if ("quiz".equals(panel) || "entry".equals(panel) || "register".equals(panel)) {
                session.web.evaluateJavascript("document.getElementById('open-dex').click()",null);
                return;
            }
        }
        super.onBackPressed();
    }

    private void logout() {
        launchPrefs().edit().remove("perfil").apply();
        closeSession();
        callback=null; inBrowser=false;
        login();
    }
    private void closeSession() {
        Session s=current;
        current=null;
        picker.cancel();
        if(s!=null) {
            s.web.removeJavascriptInterface("BioDexAndroid");
            page.removeView(s.web); s.web.destroy();
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if(request==PhotoPicker.CAMERA || request==PhotoPicker.GALLERY) picker.result(request,result,data);
    }
    @Override protected void onDestroy() {
        closeSession();
        worker.execute(profiles::close);
        super.onDestroy();
    }

    interface Done<T> { void accept(T value); }
    public final class Session {
        final String owner,name;
        final WebView web;
        final Remote remote=new Remote();
        final Inat inat;
        Session(String owner,String name,WebView web) {
            this.owner=owner; this.name=name; this.web=web;
            inat=new Inat(new Vault(profiles,owner),remote,BuildConfig.CLIENT_ID,BuildConfig.VISION_APPROVED,BuildConfig.PERSONAL_TOKEN);
        }
        <T> void job(Callable<T> task,Done<T> done) {
            worker.execute(()->{
                if(current!=this) return;
                try {
                    T value=task.call();
                    runOnUiThread(()->{if(current==this) done.accept(value);});
                } catch(Exception e) { runOnUiThread(()->{if(current==this) {message(explanation(e)); refreshProvider();}}); }
            });
        }
        void refreshProvider() { web.evaluateJavascript("window.dispatchEvent(new Event('biodex-provider'))",null); }
        void reply(int id,boolean ok,Object value) {
            String json;
            try { json=new JSONArray().put(value==null ? JSONObject.NULL : value).toString(); }
            catch(RuntimeException e) { return; }
            String js="window.bioDexReply && window.bioDexReply("+id+","+ok+","+json+"[0])";
            runOnUiThread(()->{if(current==this) web.evaluateJavascript(js,null);});
        }
        @JavascriptInterface public void call(int id,String action,String raw) {
            if(current!=this) return;
            if ("choose".equals(action)) { runOnUiThread(()->{if(current==this) picker.choose(this,id);}); return; }
            worker.execute(()->{
                if(current!=this) return;
                try {
                    JSONObject args=new JSONObject(raw);
                    Object result;
                    switch(action) {
                        case "load": result=profiles.load(owner); break;
                        case "save": result=profiles.save(owner,args); break;
                        case "health": result=inat.health(); break;
                        case "match": result=remote.match(args.getString("name"),args.isNull("rank") ? "" : args.getString("rank")); break;
                        case "identify": result=inat.identify(Base64.decode(args.getString("jpeg"),Base64.DEFAULT)); break;
                        default: throw new UserMessage("Operação indisponível.");
                    }
                    reply(id,true,result);
                } catch(Exception e) { reply(id,false,explanation(e)); }
            });
        }
    }
}
