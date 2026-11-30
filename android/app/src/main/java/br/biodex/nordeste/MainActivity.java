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
    private boolean accountForm, submitting;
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
        if (callback==null) startCollection();
        else accountForm(false,null);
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
    private void startCollection() {
        accountForm=false;
        root();
        page.addView(label("Abrindo BioDex…",20));
        worker.execute(()->{
            try {
                String owner=launchPrefs().getString("perfil",null);
                String name=profiles.profileName(owner);
                if (name!=null) openOnScreen(owner,name);
                else openOnScreen(profiles.deviceProfile(),"");
            } catch (RuntimeException e) {
                runOnUiThread(()->{if (!isDestroyed() && !isFinishing()) {message(explanation(e)); page.addView(button("Tentar novamente",this::startCollection));}});
            }
        });
    }
    private void openOnScreen(String owner,String name) {
        runOnUiThread(()->{if (!isDestroyed() && !isFinishing() && current==null) open(owner,name);});
    }
    private void accountForm(boolean create,String guestOwner) {
        closeSession();
        accountForm=true;
        root();
        ScrollView scroll=new ScrollView(this); page.addView(scroll);
        LinearLayout fields=column(); fields.setPadding(dp(24),dp(44),dp(24),dp(20)); scroll.addView(fields);
        fields.addView(label("BioDex Nordeste",32)); fields.addView(label(create ? "Criar conta neste aparelho" : "Entrar na conta",21));
        EditText name=new EditText(this), password=new EditText(this);
        name.setSingleLine(); name.setHint("Nome do perfil BioDex"); name.setSaveEnabled(false);
        password.setSingleLine(); password.setHint("Senha local");
        password.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        password.setSaveEnabled(false);
        fields.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        fields.addView(name); fields.addView(password);
        Button submit=button(create ? "Criar conta" : "Entrar",()->{});
        fields.addView(submit);
        if (guestOwner!=null && create) fields.addView(label("Sua coleção atual ficará nesta conta.",16));
        Button cancel=button("Voltar à coleção",()->{callback=null;startCollection();});
        fields.addView(cancel);
        loginStatus=label(callback==null ? "" : "Entre no perfil que iniciou a conexão com o iNaturalist.",16);
        fields.addView(loginStatus);
        fields.addView(label("O progresso e as fotos ficam neste aparelho. Desinstalar o BioDex ou perder o aparelho pode apagar sua coleção definitivamente. Guarde sua senha local.",15));
        submit.setOnClickListener(v->{
            submitting=true; submit.setEnabled(false); cancel.setEnabled(false);
            String username=name.getText().toString().trim();
            char[] secret=new char[password.length()]; password.getText().getChars(0,secret.length,secret,0);
            password.setText(""); loginStatus.setText(R.string.opening_profile);
            ((android.view.inputmethod.InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(password.getWindowToken(),0);
            worker.execute(()->{
                try {
                    String owner=profiles.authenticate(username,secret,create,guestOwner);
                    openOnScreen(owner,username);
                } catch(Exception e) {
                    runOnUiThread(()->{submitting=false; submit.setEnabled(true); cancel.setEnabled(true); loginStatus.setText(explanation(e));});
                }
            });
        });
    }
    private void open(String owner,String name) {
        launchPrefs().edit().putString("perfil",owner).apply();
        accountForm=false; submitting=false;
        root();
        WebView web=new WebView(this);
        Session session=new Session(owner,name,web);
        current=session;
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
            String[] actions={linked ? "Desconectar iNaturalist" : "Conectar iNaturalist","Gerenciar autorizações no iNaturalist",s.guest ? "Continuar sem conta" : "Sair do perfil","Excluir perfil neste aparelho","Entrar","Criar conta","Rever tutorial"};
            if (BuildConfig.PERSONAL_TOKEN) {
                actions[0]="Token pessoal iNaturalist";
                actions[1]="Remover token deste perfil";
            }
            int[] order=s.guest ? new int[]{5,4,2,0,1,3} : new int[]{4,5,2,0,1,3};
            final int[] menu=BuildConfig.PERSONAL_TOKEN ? new int[]{order[0],order[1],2,6,0,1,3} : order;
            String[] labels=new String[menu.length];
            for(int index=0;index<menu.length;index++) labels[index]=actions[menu[index]];
            new AlertDialog.Builder(this).setTitle(s.name).setItems(labels,(d,index)->{
                int i=menu[index];
                if(i==6) {s.web.evaluateJavascript("window.dispatchEvent(new Event('biodex-replay'))",null); return;}
                if(i==4 || i==5) {accountForm(i==5,s.guest ? s.owner : null); return;}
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
                else if(i==2 && !s.guest) logout();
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
        form.addView(label(status+"Entre no iNaturalist pelo botão abaixo. Copie o JWT ou o JSON com api_token. Volte ao BioDex, cole no campo e toque em Validar e salvar. Quando expirar, repita estes passos.",16));
        form.addView(button("Abrir página do token",()->browse(Inat.TOKEN_PAGE)));
        EditText input=new EditText(this);
        input.setHint("Cole o JWT ou o JSON da página");
        input.setSingleLine();
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        input.setSaveEnabled(false);
        input.setImeOptions(android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING);
        input.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(20000)});
        form.addView(input);
        ScrollView scroll=new ScrollView(this); scroll.addView(form);
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Token pessoal iNaturalist").setView(scroll)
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
        if (accountForm) {if (!submitting) {callback=null;startCollection();} return;}
        Session session=current;
        if (session!=null) {
            session.web.evaluateJavascript("window.bioDexBack ? window.bioDexBack() : false",value->{
                if(current==session && !"true".equals(value)) super.onBackPressed();
            });
            return;
        }
        super.onBackPressed();
    }

    private void logout() {
        launchPrefs().edit().remove("perfil").apply();
        closeSession();
        callback=null; inBrowser=false;
        startCollection();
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
        final boolean guest;
        final WebView web;
        final Remote remote=new Remote();
        final Inat inat;
        Session(String owner,String name,WebView web) {
            this.owner=owner; this.guest=name.isEmpty(); this.name=guest ? "Neste aparelho" : name; this.web=web;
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
            if ("profile".equals(action) || "connection".equals(action)) {
                runOnUiThread(()->{
                    if(current!=this) return;
                    if ("connection".equals(action) && BuildConfig.PERSONAL_TOKEN)
                        job(()->inat.linked(),linked->personalToken(this,linked));
                    else account(this);
                    reply(id,true,null);
                });
                return;
            }
            if ("choose".equals(action)) { runOnUiThread(()->{if(current==this) picker.choose(this,id);}); return; }
            worker.execute(()->{
                if(current!=this) return;
                try {
                    JSONObject args=new JSONObject(raw);
                    Object result;
                    switch(action) {
                        case "copyCode":
                            String code=args.getString("code");
                            if (!code.matches("BDX1-[0-9a-f]{8}(-[0-9a-f]{9}){1,128}")) throw new UserMessage("Código inválido.");
                            ((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Turma BioDex",code));
                            result=true; break;
                        case "load": result=profiles.load(owner).put("personal",BuildConfig.PERSONAL_TOKEN); break;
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
