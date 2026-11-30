package br.biodex.nordeste;

import android.content.*;
import android.net.Uri;
import android.os.SystemClock;
import android.view.*;
import android.webkit.WebView;
import android.widget.*;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;
import java.util.*;
import java.util.concurrent.*;

// Exercita a mesma Activity, recursos empacotados, ponte e banco usados no APK.
@RunWith(AndroidJUnit4.class)
public class ScreenTest {
    private static final String QA_PASSWORD="senha-sintetica";
    private ActivityScenario<MainActivity> launch() {
        ActivityScenario<MainActivity> screen=ActivityScenario.launch(MainActivity.class);
        screen.onActivity(app->{
            app.setTurnScreenOn(true);
            app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        return screen;
    }
    private static List<View> views(View root) {
        List<View> result=new ArrayList<>(); result.add(root);
        if(root instanceof ViewGroup) {
            ViewGroup group=(ViewGroup)root;
            for(int i=0;i<group.getChildCount();i++) result.addAll(views(group.getChildAt(i)));
        }
        return result;
    }
    private void enter(ActivityScenario<MainActivity> screen,String name,boolean create) throws Exception {
        boolean[] hasWeb={false};
        boolean[] ready={false};
        long end=SystemClock.elapsedRealtime()+10000;
        while (!ready[0] && !hasWeb[0] && SystemClock.elapsedRealtime()<end) {
            screen.onActivity(app->{
                for (View v:views(app.getWindow().getDecorView())) {
                    if (v instanceof EditText) ready[0]=true;
                    if (v instanceof WebView) hasWeb[0]=true;
                }
            });
            if (!ready[0] && !hasWeb[0]) SystemClock.sleep(100);
        }
        if (hasWeb[0]) {
            until(screen,"document.querySelectorAll('.dex-row').length===104");
            js(screen,"document.getElementById('profile').click()");
            tapNative(create ? "Criar conta" : "Entrar");
        }
        screen.onActivity(app->{
            Button submit=null;
            for(View v:views(app.getWindow().getDecorView())) {
                if(v instanceof EditText) {
                    EditText f=(EditText)v;
                    f.setText(f.getHint().toString().startsWith("Nome") ? name : QA_PASSWORD);
                }
                if(v instanceof Button && ((Button)v).getText().equals(create ? "Criar conta" : "Entrar")) submit=(Button)v;
            }
            assertNotNull(submit); submit.performClick();
        });
    }
    private String js(ActivityScenario<MainActivity> screen,String script) throws Exception {
        CompletableFuture<String> value=new CompletableFuture<>();
        screen.onActivity(app->{
            for(View v:views(app.getWindow().getDecorView())) if(v instanceof WebView) {
                ((WebView)v).evaluateJavascript(script,value::complete); return;
            }
            value.complete("");
        });
        return value.get(5,TimeUnit.SECONDS);
    }
    private void until(ActivityScenario<MainActivity> screen,String expr) throws Exception {
        long end=SystemClock.elapsedRealtime()+25000;
        while(SystemClock.elapsedRealtime()<end) {
            if("true".equals(js(screen,expr))) return;
            SystemClock.sleep(200);
        }
        fail("Tela não atingiu a condição: "+expr+"; aviso "+js(screen,"document.getElementById('toast')?.textContent"));
    }
    private void tapNative(String label) {
        android.app.Instrumentation runner=InstrumentationRegistry.getInstrumentation();
        String pkg=runner.getTargetContext().getPackageName();
        long end=SystemClock.elapsedRealtime()+5000;
        while (SystemClock.elapsedRealtime()<end) {
            if (android.os.Build.VERSION.SDK_INT>=29) {
                boolean[] tapped={false};
                runner.runOnMainSync(()->{
                    // Somente janelas do processo instrumentado, inclusive a lista do AlertDialog.
                    List<View> roots=android.view.inspector.WindowInspector.getGlobalWindowViews();
                    for (int i=roots.size()-1;i>=0;i--) for (View v:views(roots.get(i))) {
                        if (!v.isShown()) continue;
                        if (v instanceof Button && label.equalsIgnoreCase(((Button)v).getText().toString())) {
                            tapped[0]=v.performClick(); return;
                        }
                        if (v instanceof ListView) {
                            ListView list=(ListView)v;
                            for (int j=0;j<list.getCount();j++) if (label.equals(list.getItemAtPosition(j))) {
                                tapped[0]=list.performItemClick(list.getChildAt(j-list.getFirstVisiblePosition()),j,list.getItemIdAtPosition(j));
                                return;
                            }
                        }
                    }
                });
                if (tapped[0]) { runner.waitForIdleSync(); return; }
            }
            android.view.accessibility.AccessibilityNodeInfo root=runner.getUiAutomation().getRootInActiveWindow();
            if (root!=null && pkg.contentEquals(String.valueOf(root.getPackageName()))) {
                for (android.view.accessibility.AccessibilityNodeInfo item:root.findAccessibilityNodeInfosByText(label)) {
                    if (!label.equalsIgnoreCase(String.valueOf(item.getText()))) continue;
                    while (item!=null && !item.isClickable()) item=item.getParent();
                    if (item!=null && item.performAction(android.view.accessibility.AccessibilityNodeInfo.ACTION_CLICK)) return;
                }
            }
            SystemClock.sleep(100);
        }
        fail("Botão indisponível: "+label);
    }
    @Test public void personalTokenOpensOfficialPage() throws Exception {
        android.app.Instrumentation runner=InstrumentationRegistry.getInstrumentation();
        Context ctx=runner.getTargetContext();
        String name="Token-"+UUID.randomUUID();
        boolean monitoring=false;
        CompletableFuture<String> destination=new CompletableFuture<>();
        android.app.Instrumentation.ActivityMonitor browser=new android.app.Instrumentation.ActivityMonitor() {
            @Override public android.app.Instrumentation.ActivityResult onStartActivity(Intent intent) {
                if (!Intent.ACTION_VIEW.equals(intent.getAction())) return null;
                destination.complete(intent.getDataString());
                return new android.app.Instrumentation.ActivityResult(android.app.Activity.RESULT_CANCELED,null);
            }
        };
        try(ActivityScenario<MainActivity> screen=launch()) {
            enter(screen,name,true);
            until(screen,"document.querySelectorAll('.dex-row').length===104");
            // O mesmo pacote de testes também pode ser executado sobre a variante OAuth.
            org.junit.Assume.assumeTrue(js(screen,"document.getElementById('provider').textContent").toLowerCase(java.util.Locale.ROOT).contains("token"));
            runner.addMonitor(browser);
            monitoring=true;
            js(screen,"document.getElementById('open-register').click()");
            js(screen,"document.getElementById('photo-connection').click()");
            tapNative("Abrir página do token");
            assertEquals(Inat.TOKEN_PAGE,destination.get(5,TimeUnit.SECONDS));
            tapNative("Cancelar");
        } finally {
            if(monitoring) runner.removeMonitor(browser);
            try(Profiles db=new Profiles(ctx)) { db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false)); }
        }
    }
    private void openFromCollection(ActivityScenario<MainActivity> screen,String number) throws Exception {
        until(screen,"location.hash==='#dex' && !document.getElementById('panel-dex').hidden && document.querySelectorAll('.dex-row').length===104");
        js(screen,"document.querySelector(\".dex-row[aria-label^='Nº "+number+":']\").click()");
    }

    @Test public void tutorialReturnsFromExternalTokenPage() throws Exception {
        android.app.Instrumentation runner=InstrumentationRegistry.getInstrumentation();
        Context ctx=runner.getTargetContext();
        org.junit.Assume.assumeTrue(ctx.getPackageName().endsWith(".qa"));
        String name="Navegador-"+UUID.randomUUID();
        try(Profiles db=new Profiles(ctx)) {
            String owner=db.authenticate(name,QA_PASSWORD.toCharArray(),true);
            try {
                ctx.getSharedPreferences("entrada",Context.MODE_PRIVATE).edit().putString("perfil",owner).commit();
                try(ActivityScenario<MainActivity> screen=launch()) {
                    until(screen,"document.querySelector('#tutorial').dataset.step==='welcome'");
                }
                org.json.JSONObject record=db.load(owner);
                record.getJSONArray("state").getJSONArray(0).getJSONObject(1)
                    .put("tutorial",new org.json.JSONObject().put("step","token"));
                db.save(owner,record);
                try(ActivityScenario<MainActivity> screen=launch()) {
                    guidedTap(screen,"token","#tutorial-action");
                    tapNative("Abrir página do token");
                    long end=SystemClock.elapsedRealtime()+10000;
                    while(screen.getState()==androidx.lifecycle.Lifecycle.State.RESUMED && SystemClock.elapsedRealtime()<end)
                        SystemClock.sleep(100);
                    assertNotEquals(androidx.lifecycle.Lifecycle.State.RESUMED,screen.getState());
                    // Volta à tarefa QA sem inspecionar, copiar ou fotografar a página externa.
                    String component=new ComponentName(ctx,MainActivity.class).flattenToShortString();
                    try(java.io.InputStream in=new android.os.ParcelFileDescriptor.AutoCloseInputStream(
                        runner.getUiAutomation().executeShellCommand("am start -W -n "+component))) {
                        byte[] buffer=new byte[512]; while(in.read(buffer)!=-1) { /* esperar retorno */ }
                    }
                    tapNative("Cancelar");
                    until(screen,"location.hash==='#register' && document.querySelector('#tutorial').dataset.step==='token'");
                    guidedTap(screen,"token","#tutorial-skip");
                    guidedTap(screen,"finish","#tutorial-action");
                }
            } finally { db.delete(owner); }
        }
    }

    @Test public void offlineQuizThroughRealScreenAndColdStart() throws Exception {
        android.os.Bundle args=InstrumentationRegistry.getArguments();
        String phase=args.getString("updatePhase","");
        String name="Tela-"+(phase.isEmpty() ? UUID.randomUUID() : UUID.fromString(args.getString("fixture")));
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        try {
            if (!phase.equals("verify")) try(ActivityScenario<MainActivity> screen=launch()) {
                enter(screen,name,true);
                until(screen,"document.querySelectorAll('.dex-row').length===104");
                openFromCollection(screen,"001");
                until(screen,"document.querySelectorAll('#quiz-options button').length===4");
                for(int i=0;i<4;i++) {
                    js(screen,"document.querySelector('#quiz-options button')?.click()");
                    SystemClock.sleep(600);
                    if("true".equals(js(screen,"document.querySelectorAll('.dex-row.seen').length===1"))) break;
                }
                until(screen,"document.querySelectorAll('.dex-row.seen').length===1");
            }
            try(ActivityScenario<MainActivity> reopened=launch()) {
                if (!BuildConfig.PERSONAL_TOKEN || phase.equals("verify")) enter(reopened,name,false);
                until(reopened,"document.querySelectorAll('.dex-row').length===104 && document.querySelectorAll('.dex-row.seen').length===1");
                assertEquals("true",js(reopened,"parseInt(document.getElementById('xp').textContent)>0"));
            }
        } finally {
            if (!phase.equals("seed")) try(Profiles db=new Profiles(ctx)) {
                db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false));
            }
        }
    }

    @Test public void quizSelectsAnimalAndResumesWithoutLoginOrToken() throws Exception {
        org.junit.Assume.assumeTrue(BuildConfig.PERSONAL_TOKEN);
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        String name="Escolha-"+UUID.randomUUID();
        try {
            try(ActivityScenario<MainActivity> screen=launch()) {
                enter(screen,name,true);
                openFromCollection(screen,"037");
                until(screen,"location.hash==='#quiz' && document.getElementById('quiz-number').textContent==='Nº 037'");
                assertEquals("true",js(screen,"document.querySelector(\".dex-row[aria-label^='Nº 037:'] .silhouette\").outerHTML===document.querySelector('#quiz-art svg').outerHTML"));
                until(screen,"document.getElementById('quiz-clues').textContent.includes('colete') && [...document.querySelectorAll('#quiz-options button')].some(b=>b.textContent==='Tamanduá-mirim')");
                js(screen,"document.getElementById('quiz-clue').click()");
                until(screen,"document.querySelectorAll('#quiz-clues li').length===2");
            }
            try(ActivityScenario<MainActivity> screen=launch()) {
                openFromCollection(screen,"037");
                until(screen,"document.querySelectorAll('#quiz-clues li').length===2 && location.hash==='#quiz'");
                js(screen,"[...document.querySelectorAll('#quiz-options button')].find(b=>b.textContent==='Tamanduá-mirim').click()");
                until(screen,"document.querySelectorAll('.dex-row.seen').length===1");
                until(screen,"location.hash==='#entry' && document.getElementById('viewer-name').textContent==='Tamanduá-mirim'");
                js(screen,"document.getElementById('open-dex').click()");
                openFromCollection(screen,"037");
                until(screen,"location.hash==='#entry' && document.getElementById('viewer-name').textContent==='Tamanduá-mirim'");
                screen.onActivity(MainActivity::onBackPressed);
                openFromCollection(screen,"001");
                until(screen,"document.getElementById('quiz-number').textContent==='Nº 001' && document.getElementById('quiz-clues').textContent.includes('andada')");
            }
        } finally {
            try(Profiles db=new Profiles(ctx)) { db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false)); }
        }
    }

    @Test public void freshPersonalInstallPlaysOfflineAndRemembersDeviceProfile() throws Exception {
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        org.junit.Assume.assumeTrue(ctx.getPackageName().endsWith(".qa"));
        try (Profiles db=new Profiles(ctx)) {
            db.delete(db.deviceProfile());
            assertFalse(db.hasProfiles());
            try(ActivityScenario<MainActivity> screen=launch()) {
                openFromCollection(screen,"015");
                until(screen,"document.getElementById('quiz-clues').textContent.includes('peito amarelo')");
                js(screen,"[...document.querySelectorAll('#quiz-options button')].find(b=>b.textContent==='Bem-te-vi').click()");
                until(screen,"document.querySelectorAll('.dex-row.seen').length===1");
            }
            try(ActivityScenario<MainActivity> screen=launch()) {
                until(screen,"location.hash==='#dex' && document.querySelectorAll('.dex-row.seen').length===1");
                assertTrue(js(screen,"document.getElementById('xp').textContent").contains("10 XP"));
                assertTrue(js(screen,"document.getElementById('provider').textContent").toLowerCase(java.util.Locale.ROOT).contains("token"));
            } finally { db.delete(db.deviceProfile()); }
        }
    }

    @Test public void guestCanCreateAccountAndReturnToGuestCollection() throws Exception {
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        org.junit.Assume.assumeTrue(ctx.getPackageName().endsWith(".qa"));
        String name="Colecao-"+UUID.randomUUID();
        try(Profiles db=new Profiles(ctx)) {
            String guest=db.deviceProfile();
            ctx.getSharedPreferences("entrada",Context.MODE_PRIVATE).edit().putString("perfil",guest).commit();
            try(ActivityScenario<MainActivity> screen=launch()) {
                openFromCollection(screen,"037");
                until(screen,"location.hash==='#quiz'");
                js(screen,"[...document.querySelectorAll('#quiz-options button')].find(b=>b.textContent==='Tamanduá-mirim').click()");
                until(screen,"location.hash==='#entry'");press(screen,"#return-entry");
                press(screen,"#profile");tapNative("Continuar sem conta");
                press(screen,"#profile");tapNative("Entrar");tapNative("Voltar à coleção");
                until(screen,"location.hash==='#dex' && document.querySelectorAll('.dex-row.seen').length===1");
                enter(screen,name,true);
                until(screen,"location.hash==='#dex' && document.querySelectorAll('.dex-row.seen').length===1");
                assertEquals(guest,db.authenticate(name,QA_PASSWORD.toCharArray(),false));
                press(screen,"#profile");tapNative("Sair do perfil");
                until(screen,"location.hash==='#dex' && document.querySelectorAll('.dex-row').length===104 && document.querySelectorAll('.dex-row.seen').length===0");
                enter(screen,name,false);
                until(screen,"document.querySelectorAll('.dex-row.seen').length===1");
            } finally {db.delete(guest);}
        }
    }

    @Test public void restoresLegacyCollectionRoundAndTokenAfterFirstLogin() throws Exception {
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        org.junit.Assume.assumeTrue(ctx.getPackageName().endsWith(".qa"));
        String name="Anterior-"+UUID.randomUUID();
        try (Profiles db=new Profiles(ctx)) {
            String owner=db.authenticate(name,QA_PASSWORD.toCharArray(),true);
            String photoId=UUID.randomUUID().toString();
            Vault vault=new Vault(db,owner);
            try {
                org.json.JSONArray state=new org.json.JSONArray("[['sessao',{'xp':42,'entries':[['pitangus-sulphuratus',{'photoId':'"+photoId+"','registeredAt':'2026-11-27'}]],'seen':[],'extras':[],'captures':[],'quiz':{'id':'antiga','speciesId':'ucides-cordatus','options':['Aratu','Siri','Sururu','Caranguejo-uçá'],'wrongOptions':['Aratu'],'clues':2}}]]");
                db.save(owner,new org.json.JSONObject().put("state",state).put("revision",0)
                    .put("photo",new org.json.JSONObject().put("id",photoId).put("jpeg","AQID")));
                vault.write(new org.json.JSONObject().put("personalJwt","sintetico").put("until",System.currentTimeMillis()+600000));
                ctx.getSharedPreferences("entrada",Context.MODE_PRIVATE).edit().clear().commit();
                try(ActivityScenario<MainActivity> screen=launch()) {
                    enter(screen,name,false);
                    openFromCollection(screen,"001");
                    until(screen,"location.hash==='#quiz' && document.querySelectorAll('#quiz-options button').length===3 && document.querySelectorAll('#quiz-clues li').length===2");
                    assertTrue(js(screen,"document.getElementById('quiz-clues').textContent").contains("Onde vive"));
                }
                try(ActivityScenario<MainActivity> screen=launch()) {
                    until(screen,"document.getElementById('provider').textContent.includes('Token pessoal validado') && document.getElementById('xp').textContent.startsWith('42 XP') && document.querySelectorAll('.dex-row.registered').length===1");
                    openFromCollection(screen,"015");
                    until(screen,"location.hash==='#entry' && document.getElementById('viewer-state').textContent==='REGISTRADA' && document.getElementById('viewer-name').textContent==='Bem-te-vi'");
                    assertArrayEquals(new byte[]{1,2,3},db.photo(owner,photoId));
                }
            } finally { vault.clear(); db.delete(owner); }
        }
    }

    @Test public void redirectResolvesToAppAndRequiresLocalLogin() {
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        Intent intent=new Intent(Intent.ACTION_VIEW,Uri.parse(Inat.REDIRECT+"?error=access_denied&state=teste"))
            .setPackage(ctx.getPackageName()).addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        assertEquals(MainActivity.class.getName(),intent.resolveActivity(ctx.getPackageManager()).getClassName());
        android.app.Instrumentation runner=InstrumentationRegistry.getInstrumentation();
        android.app.Activity app=runner.startActivitySync(intent);
        try {
            runner.runOnMainSync(()->assertTrue(views(app.getWindow().getDecorView()).stream().anyMatch(v->v instanceof TextView &&
                ((TextView)v).getText().toString().contains("perfil que iniciou"))));
        } finally { runner.runOnMainSync(app::finish); runner.waitForIdleSync(); }
    }

    private void press(ActivityScenario<MainActivity> screen,String selector) throws Exception {
        String target="document.querySelector("+org.json.JSONObject.quote(selector)+")";
        until(screen,target+" && "+target+".getClientRects().length>0 && !"+target+".disabled");
        js(screen,target+".click()");
    }
    // Injeta DOWN/UP na WebView do pacote QA. O hit-test detecta alvos cobertos pelo guia.
    private void touch(ActivityScenario<MainActivity> screen,String selector) throws Exception {
        String target="document.querySelector("+org.json.JSONObject.quote(selector)+")";
        until(screen,target+" && "+target+".getClientRects().length>0");
        String coords="(()=>{const b="+target+"; const r=b.getBoundingClientRect();"+
            "const x=r.left+r.width/2,y=r.top+r.height/2;"+
            "return b.contains(document.elementFromPoint(x,y)) ? [x/innerWidth,y/innerWidth] : null})()";
        if ("null".equals(js(screen,coords))) js(screen,target+".scrollIntoView({block:'center'})");
        until(screen,coords+"!==null");
        org.json.JSONArray point=new org.json.JSONArray(js(screen,coords));
        float u=(float)point.getDouble(0),v=(float)point.getDouble(1);
        screen.onActivity(app->{
            for(View view:views(app.getWindow().getDecorView())) if(view instanceof WebView) {
                long start=SystemClock.uptimeMillis();
                for(int action:new int[]{MotionEvent.ACTION_DOWN,MotionEvent.ACTION_UP}) {
                    MotionEvent event=MotionEvent.obtain(start,SystemClock.uptimeMillis(),action,u*view.getWidth(),v*view.getWidth(),0);
                    event.setSource(InputDevice.SOURCE_TOUCHSCREEN);
                    view.dispatchTouchEvent(event); event.recycle();
                }
                return;
            }
            fail("WebView indisponível");
        });
    }
    private void guidedTap(ActivityScenario<MainActivity> screen,String step,String target) throws Exception {
        until(screen,"document.querySelector('#tutorial').dataset.step==='"+step+"'");
        touch(screen,target);
    }
    @Test public void tutorialTouchAndResume() throws Exception {
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        org.junit.Assume.assumeTrue(ctx.getPackageName().endsWith(".qa"));
        android.os.Bundle args=InstrumentationRegistry.getArguments();
        String phase=args.getString("tutorialPhase","");
        String name="Guia-"+(phase.isEmpty() ? UUID.randomUUID() : UUID.fromString(args.getString("fixture")));
        boolean keepFixture=false;
        try {
            if(!phase.equals("verify")) try(ActivityScenario<MainActivity> screen=launch()) {
                enter(screen,name,true);
                guidedTap(screen,"welcome","#tutorial-action");
                guidedTap(screen,"profile","#profile");
                tapNative("Rever tutorial");
                guidedTap(screen,"welcome","#tutorial-action");
                guidedTap(screen,"profile","#tutorial-skip");
                guidedTap(screen,"filters","#filters");
                guidedTap(screen,"unknown","[data-choice=unknown]");
                guidedTap(screen,"animals","[data-choice=Animais]");
                guidedTap(screen,"mammals","[data-choice=mamiferos]");
                guidedTap(screen,"sort","#sort");
                guidedTap(screen,"card","[data-card='37']");
                guidedTap(screen,"clue","#quiz-clue");
                until(screen,"document.querySelector('#tutorial').dataset.step==='answer'");
            }
            if(phase.equals("seed")) {keepFixture=true;return;}
            try(ActivityScenario<MainActivity> screen=launch()) {
                until(screen,"document.querySelector('#tutorial').dataset.step==='answer' && document.querySelectorAll('#quiz-clues li').length===2");
                for(String step:new String[]{"answer","trailAnswer"}) {
                    js(screen,"[...document.querySelectorAll('#quiz-options button')].find(b=>b.textContent==='Tamanduá-mirim').dataset.qa='correct'");
                    guidedTap(screen,step,"[data-qa=correct]");
                    if(step.equals("answer")) {
                        guidedTap(screen,"collection","#return-entry");
                        guidedTap(screen,"exp","[data-tab=exp]");
                        guidedTap(screen,"caatinga","[data-trail=caatinga]");
                        guidedTap(screen,"play","#play-trail");
                        until(screen,"document.querySelector('#quiz-xp').textContent==='Vale 0 XP'");
                    }
                }
                guidedTap(screen,"trailBack","#viewer-detail .gold");
                guidedTap(screen,"mangrove","[data-trail=manguezal]");
                guidedTap(screen,"coast","[data-trail=litoral]");
                guidedTap(screen,"team","[data-tab=team]");
                guidedTap(screen,"contribute","#contribute");
                guidedTap(screen,"paste","[data-sticker='37']");
                guidedTap(screen,"members","#members");
                guidedTap(screen,"copy","#copy-code");
                guidedTap(screen,"received","#tutorial-action");
                guidedTap(screen,"species","[data-tab=dex]");
                guidedTap(screen,"register","#open-register");
                guidedTap(screen,"connection","#tutorial-action");
                tapNative("Cancelar");
                guidedTap(screen,"token","#tutorial-skip");
                guidedTap(screen,"finish","#tutorial-action");
                until(screen,"location.hash==='#dex' && document.querySelector('#tutorial').hidden && document.querySelector('#xp').textContent==='8 XP'");
            }
        } finally {
            if(!keepFixture) try(Profiles db=new Profiles(ctx)){db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false));}
        }
    }
    @Test public void threeTabsAndAlbum() throws Exception {
        String name="Trilha-"+UUID.randomUUID();
        Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        try(ActivityScenario<MainActivity> screen=launch()) {
            enter(screen,name,true);
            until(screen,"document.querySelectorAll('.dex-row').length===104");
            for (String label:new String[]{"Animais","Plantas"}) {
                String[] keys=label.equals("Animais") ? new String[]{"all-group","aquatica","aves","mamiferos","insetos","repteis","anfibios"} :
                    new String[]{"all-group","briofitas","pteridofitas","angiospermas"};
                for (String key:keys) {
                    press(screen,"#filters"); press(screen,"[data-choice="+label+"]");
                    press(screen,"[data-choice="+key+"]"); until(screen,"document.querySelectorAll('.dex-row').length>0 && document.querySelectorAll('.dex-row').length<104");
                }
            }
            press(screen,"#filters");press(screen,".clear");press(screen,"[data-choice=seen]");
            until(screen,"document.querySelector('.empty-list')!==null");press(screen,"[data-choice=seen]");
            press(screen,"[data-choice=registered]");press(screen,"[data-choice=registered]");
            press(screen,"[data-choice=unknown]");press(screen,".clear");press(screen,"#filters");
            press(screen,"#sort");until(screen,"document.querySelector('.rarity-heading').textContent==='Comuns'");
            press(screen,"#sort");until(screen,"document.querySelector('.rarity-heading').textContent==='Lendárias'");
            press(screen,"[data-tab=team]");press(screen,"#contribute");press(screen,"#dialog-content .gold");
            until(screen,"location.hash==='#dex' && document.querySelectorAll('.dex-row .art:not(.mamiferos)').length===0");
            press(screen,"[data-tab=exp]");
            String[][] answers={{"Tamanduá-mirim","Mandacaru","Tatu-peba"},{"Caranguejo-uçá","Ostra-do-mangue","Garça-branca-grande"},{"Cavalo-marinho","Polvo","Tubarão-lixa"}};
            int i=0;
            for(String trail:new String[]{"caatinga","manguezal","litoral"}) {
                press(screen,"[data-trail="+trail+"]");
                for(String correct:answers[i++]) {
                    press(screen,"#play-trail");until(screen,"location.hash==='#quiz'");
                    js(screen,"[...document.querySelectorAll('#quiz-options button')].find(b=>b.textContent==="+org.json.JSONObject.quote(correct)+").click()");
                    until(screen,"location.hash==='#entry' && document.querySelector('#viewer-detail .gold')!==null");
                    press(screen,"#viewer-detail .gold");
                }
                until(screen,"document.getElementById('mission').textContent.includes('Trilha concluída')");
                press(screen,"#play-trail");until(screen,"location.hash==='#dex'");press(screen,"[data-tab=exp]");
            }
            press(screen,"[data-tab=team]");press(screen,"#contribute");press(screen,".pick-card");
            until(screen,"document.querySelectorAll('.slot.filled').length===1");press(screen,"#members");
            press(screen,"#dialog-content .outline");press(screen,"#dialog-content .gold");
            until(screen,"document.getElementById('dialog-content').textContent.includes('Código da turma inválido')");
            js(screen,"document.querySelector('#dialog-content textarea:not([readonly])').value=document.querySelector('#dialog-content textarea[readonly]').value");
            press(screen,"#dialog-content .gold");until(screen,"document.getElementById('toast').textContent.includes('Álbum atualizado')");
            press(screen,"#dismiss");
            screen.onActivity(MainActivity::onBackPressed);until(screen,"location.hash==='#dex'");
        } finally {try(Profiles db=new Profiles(context)){db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false));}}
    }
    @Test public void twoPlayersExchangeAlbumOnDevice() throws Exception {
        String first="AlbumA-"+UUID.randomUUID(), second="AlbumB-"+UUID.randomUUID();
        Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        try(ActivityScenario<MainActivity> screen=launch()) {
            enter(screen,first,true);openFromCollection(screen,"037");
            until(screen,"location.hash==='#quiz' && document.querySelectorAll('#quiz-options button').length===4");
            js(screen,"[...document.querySelectorAll('#quiz-options button')].find(b=>b.textContent==='Tamanduá-mirim').click()");
            until(screen,"location.hash==='#entry'");press(screen,"[data-tab=team]");press(screen,"#contribute");press(screen,".pick-card");
            until(screen,"document.querySelector('.slot.filled')!==null");press(screen,"#members");
            String invite=js(screen,"document.querySelector('#dialog-content textarea').value");
            press(screen,"#dismiss");enter(screen,second,true);
            until(screen,"document.querySelectorAll('.dex-row').length===104");press(screen,"[data-tab=team]");press(screen,"#members");
            js(screen,"document.querySelector('#dialog-content textarea:not([readonly])').value="+invite);
            press(screen,"#dialog-content .gold");until(screen,"document.getElementById('dialog-title').textContent==='Entrar nessa turma?'");
            press(screen,"#dialog-content .outline");
            js(screen,"document.querySelector('#dialog-content textarea:not([readonly])').value="+invite);
            press(screen,"#dialog-content .gold");until(screen,"document.getElementById('dialog-title').textContent==='Entrar nessa turma?'");
            press(screen,"#dialog-content .gold");until(screen,"document.querySelectorAll('.members li').length===2");
            press(screen,"#dismiss");until(screen,"document.querySelectorAll('.slot.filled').length===1");
            assertTrue(js(screen,"document.getElementById('album-book').textContent").contains("Tamanduá-mirim"));
            assertEquals("true",js(screen,"document.querySelectorAll('.dex-row.seen').length===0"));
        } finally {try(Profiles db=new Profiles(context)){
            for(String n:new String[]{first,second}) {
                try { db.delete(db.authenticate(n,QA_PASSWORD.toCharArray(),false)); } catch(UserMessage missing) { /* Perfil ainda não criado. */ }
            }
        }}
    }
    @Test public void systemPhotoResultsReachPreview() throws Exception {
        org.junit.Assume.assumeTrue(android.os.Build.VERSION.SDK_INT >= 29);
        android.app.Instrumentation runner=InstrumentationRegistry.getInstrumentation();
        Context ctx=runner.getTargetContext();
        String name="Foto-"+UUID.randomUUID();
        android.content.ContentValues values=new android.content.ContentValues();
        values.put("_display_name",name+".jpg"); values.put("mime_type","image/jpeg");
        values.put("is_pending",1);
        Uri fixture=ctx.getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);
        assertNotNull(fixture);
        // O seletor e a câmera recebem resultados sintéticos. A galeria pessoal não é enumerada.
        java.util.concurrent.atomic.AtomicInteger returns=new java.util.concurrent.atomic.AtomicInteger();
        android.app.Instrumentation.ActivityMonitor monitor=new android.app.Instrumentation.ActivityMonitor() {
            @Override public android.app.Instrumentation.ActivityResult onStartActivity(Intent intent) {
                if (Intent.ACTION_OPEN_DOCUMENT.equals(intent.getAction())) {
                    if(returns.getAndIncrement()==0)
                        return new android.app.Instrumentation.ActivityResult(android.app.Activity.RESULT_CANCELED,null);
                    return new android.app.Instrumentation.ActivityResult(android.app.Activity.RESULT_OK,new Intent().setData(fixture));
                }
                if (android.provider.MediaStore.ACTION_IMAGE_CAPTURE.equals(intent.getAction())) {
                    Uri output=intent.getParcelableExtra(android.provider.MediaStore.EXTRA_OUTPUT);
                    try(java.io.InputStream in=ctx.getContentResolver().openInputStream(fixture);
                        java.io.OutputStream out=ctx.getContentResolver().openOutputStream(output)) {
                        byte[] block=new byte[8192]; int n;
                        while((n=in.read(block))!=-1) out.write(block,0,n);
                    } catch(Exception e) { throw new AssertionError(e); }
                    returns.incrementAndGet();
                    return new android.app.Instrumentation.ActivityResult(android.app.Activity.RESULT_OK,null);
                }
                return null;
            }
        };
        try {
            android.graphics.Bitmap image=android.graphics.Bitmap.createBitmap(64,48,android.graphics.Bitmap.Config.ARGB_8888);
            try(java.io.OutputStream out=ctx.getContentResolver().openOutputStream(fixture)) {
                assertTrue(image.compress(android.graphics.Bitmap.CompressFormat.JPEG,80,out));
            } finally { image.recycle(); }
            runner.addMonitor(monitor);
            try(ActivityScenario<MainActivity> screen=launch()) {
                enter(screen,name,true);
                until(screen,"document.querySelectorAll('.dex-row').length===104");
                js(screen,"document.getElementById('open-register').click()");
                press(screen,"label.drop");
                tapNative("Abrir galeria");
                until(screen,"document.getElementById('capture-status').textContent.includes('cancelada') && document.getElementById('photo-preview').hidden");
                for (String option:new String[]{"Tirar foto","Abrir galeria"}) {
                    js(screen,"document.getElementById('capture-status').textContent='';document.getElementById('photo').click()");
                    tapNative(option);
                    until(screen,"document.getElementById('capture-status').textContent.includes('Foto pronta')");
                    assertEquals("true",js(screen,"document.getElementById('identify').disabled && document.getElementById('identify').textContent==='Identificação indisponível'"));
                    assertEquals("true",js(screen,"document.getElementById('photo-preview').src.startsWith('blob:')"));
                }
                assertEquals(3,returns.get());
                // Reproduzir um perfil cujo token já estava salvo na versão anterior.
                if (js(screen,"document.getElementById('provider').textContent").toLowerCase(java.util.Locale.ROOT).contains("token")) {
                    try (Profiles db=new Profiles(ctx)) {
                        String owner=db.authenticate(name,QA_PASSWORD.toCharArray(),false);
                        Vault testVault=new Vault(db,owner);
                        try {
                            testVault.write(new org.json.JSONObject().put("personalJwt","credencial-sintetica")
                                .put("until",System.currentTimeMillis()+60000));
                            js(screen,"window.dispatchEvent(new Event('biodex-provider'))");
                            until(screen,"document.getElementById('identify').disabled===false");
                            assertEquals("\"Identificar\"",js(screen,"document.getElementById('identify').textContent"));
                            // Fornece apenas respostas sintéticas, antes de qualquer envio da imagem.
                            assertEquals("true",js(screen,"var bridge=window.BioDexAndroid; var fixtureBridge={call(id,action,args){"+
                                "if(action==='identify') return window.bioDexReply(id,true,{source:'simulated',candidates:["+
                                "{scientificName:'Pitangus sulphuratus',rank:'species',score:90},"+
                                "{scientificName:'Felis',rank:'genus',iconicTaxon:'Mammalia',score:40}]});"+
                                "if(action==='match') return window.bioDexReply(id,false,'indisponível');bridge.call(id,action,args)}};"+
                                "window.BioDexAndroid=fixtureBridge;window.BioDexAndroid===fixtureBridge"));
                            js(screen,"document.getElementById('identify').click()");
                            until(screen,"document.querySelectorAll('.candidate-description').length===2");
                            assertEquals("true",js(screen,"!document.getElementById('simulated-result').hidden"));
                            assertEquals("true",js(screen,"document.querySelector('.candidate').textContent.includes('Habitat da ficha') && document.querySelector('.candidate').textContent.includes('Na BioDex')"));
                            assertEquals("true",js(screen,"document.querySelectorAll('.candidate')[1].textContent.includes('Gênero · Mamíferos') && document.querySelectorAll('.candidate')[1].textContent.includes('Fora da BioDex')"));
                            js(screen,"document.querySelector('#discard').click()");
                            until(screen,"document.getElementById('candidates-panel').hidden");
                            press(screen,"#identify");until(screen,"!document.getElementById('candidates-panel').hidden");
                            press(screen,".candidate input");press(screen,"#confirm");
                            until(screen,"document.getElementById('reveal').textContent.includes('Bem-te-vi')");
                            press(screen,"#reveal button");until(screen,"location.hash==='#entry'");
                        } finally { testVault.clear(); }
                    }
                }
            }
        } finally {
            runner.removeMonitor(monitor);
            ctx.getContentResolver().delete(fixture,null,null);
            try(Profiles db=new Profiles(ctx)) { db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false)); }
        }
    }
}
