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
    private static List<View> views(View root) {
        List<View> result=new ArrayList<>(); result.add(root);
        if(root instanceof ViewGroup) {
            ViewGroup group=(ViewGroup)root;
            for(int i=0;i<group.getChildCount();i++) result.addAll(views(group.getChildAt(i)));
        }
        return result;
    }
    private void enter(ActivityScenario<MainActivity> screen,String name,boolean create) {
        screen.onActivity(app->{
            Button submit=null;
            for(View v:views(app.getWindow().getDecorView())) {
                if(v instanceof EditText) {
                    EditText f=(EditText)v;
                    f.setText(f.getHint().toString().startsWith("Nome") ? name : QA_PASSWORD);
                }
                if(v instanceof Button && ((Button)v).getText().equals(create ? "Criar perfil" : "Entrar")) submit=(Button)v;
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
        CompletableFuture<String> destination=new CompletableFuture<>();
        android.app.Instrumentation.ActivityMonitor browser=new android.app.Instrumentation.ActivityMonitor() {
            @Override public android.app.Instrumentation.ActivityResult onStartActivity(Intent intent) {
                if (!Intent.ACTION_VIEW.equals(intent.getAction())) return null;
                destination.complete(intent.getDataString());
                return new android.app.Instrumentation.ActivityResult(android.app.Activity.RESULT_CANCELED,null);
            }
        };
        try(ActivityScenario<MainActivity> screen=ActivityScenario.launch(MainActivity.class)) {
            enter(screen,name,true);
            until(screen,"document.querySelectorAll('.dex-row').length===104");
            // O mesmo pacote de testes também pode ser executado sobre a variante OAuth.
            org.junit.Assume.assumeTrue(js(screen,"document.getElementById('provider').textContent").contains("Token pessoal"));
            runner.addMonitor(browser);
            tapNative("Perfil · "+name);
            tapNative("Token pessoal iNaturalist");
            tapNative("Abrir página do token");
            assertEquals(Inat.TOKEN_PAGE,destination.get(5,TimeUnit.SECONDS));
            tapNative("Cancelar");
        } finally {
            runner.removeMonitor(browser);
            try(Profiles db=new Profiles(ctx)) { db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false)); }
        }
    }
    @Test public void offlineQuizThroughRealScreenAndColdStart() throws Exception {
        android.os.Bundle args=InstrumentationRegistry.getArguments();
        String phase=args.getString("updatePhase","");
        String name="Tela-"+(phase.isEmpty() ? UUID.randomUUID() : UUID.fromString(args.getString("fixture")));
        Context ctx=InstrumentationRegistry.getInstrumentation().getTargetContext();
        try {
            if (!phase.equals("verify")) try(ActivityScenario<MainActivity> screen=ActivityScenario.launch(MainActivity.class)) {
                enter(screen,name,true);
                until(screen,"document.querySelectorAll('.dex-row').length===104");
                js(screen,"document.getElementById('tab-quiz').click()");
                until(screen,"document.querySelectorAll('#quiz-options button').length===4");
                for(int i=0;i<4;i++) {
                    js(screen,"document.querySelector('#quiz-options button')?.click()");
                    SystemClock.sleep(600);
                    if("true".equals(js(screen,"+document.getElementById('count-seen').textContent===1"))) break;
                }
                until(screen,"+document.getElementById('count-seen').textContent===1");
            }
            try(ActivityScenario<MainActivity> reopened=ActivityScenario.launch(MainActivity.class)) {
                enter(reopened,name,false);
                until(reopened,"document.querySelectorAll('.dex-row').length===104 && +document.getElementById('count-seen').textContent===1");
                assertEquals("true",js(reopened,"parseInt(document.getElementById('xp').textContent)>0"));
            }
        } finally {
            if (!phase.equals("seed")) try(Profiles db=new Profiles(ctx)) {
                db.delete(db.authenticate(name,QA_PASSWORD.toCharArray(),false));
            }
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
                    returns.incrementAndGet();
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
            try(ActivityScenario<MainActivity> screen=ActivityScenario.launch(MainActivity.class)) {
                enter(screen,name,true);
                until(screen,"document.querySelectorAll('.dex-row').length===104");
                js(screen,"document.getElementById('tab-register').click()");
                for (String option:new String[]{"Tirar foto","Abrir galeria"}) {
                    js(screen,"document.getElementById('capture-status').textContent='';document.getElementById('photo').click()");
                    boolean tapped=false;
                    for(int i=0;i<30 && !tapped;i++) {
                        android.view.accessibility.AccessibilityNodeInfo root=runner.getUiAutomation().getRootInActiveWindow();
                        if(root!=null && ctx.getPackageName().contentEquals(String.valueOf(root.getPackageName())))
                            for(android.view.accessibility.AccessibilityNodeInfo node:root.findAccessibilityNodeInfosByText(option)) {
                                while(node!=null && !node.isClickable()) node=node.getParent();
                                if(node!=null) tapped=node.performAction(android.view.accessibility.AccessibilityNodeInfo.ACTION_CLICK);
                            }
                        if (!tapped) SystemClock.sleep(150);
                    }
                    assertTrue("Escolha da origem: "+option,tapped);
                    until(screen,"document.getElementById('capture-status').textContent.includes('Foto pronta')");
                    assertEquals("true",js(screen,"document.getElementById('identify').disabled && document.getElementById('identify').textContent==='Identificação indisponível'"));
                    assertEquals("true",js(screen,"document.getElementById('photo-preview').src.startsWith('blob:')"));
                }
                assertEquals(2,returns.get());
                // Reproduzir um perfil cujo token já estava salvo na versão anterior.
                if (js(screen,"document.getElementById('provider').textContent").contains("Token pessoal")) {
                    try (Profiles db=new Profiles(ctx)) {
                        String owner=db.authenticate(name,QA_PASSWORD.toCharArray(),false);
                        Vault testVault=new Vault(db,owner);
                        try {
                            testVault.write(new org.json.JSONObject().put("personalJwt","credencial-sintetica")
                                .put("until",System.currentTimeMillis()+60000));
                            js(screen,"window.dispatchEvent(new Event('biodex-provider'))");
                            until(screen,"document.getElementById('identify').disabled===false");
                            assertEquals("\"Identificar\"",js(screen,"document.getElementById('identify').textContent"));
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
