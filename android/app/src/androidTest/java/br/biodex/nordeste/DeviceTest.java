package br.biodex.nordeste;

import android.content.Context;
import android.net.Uri;
import android.util.Base64;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.json.*;
import org.junit.*;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@RunWith(AndroidJUnit4.class)
public class DeviceTest {
    Profiles profiles;
    String alice,bob;
    Context context;
    Vault vault;
    FakeProvider provider;
    Inat inat;
    private static char[] password() { return "senha-sintetica".toCharArray(); }

    @Before public void setup() throws Exception {
        context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        profiles=new Profiles(context);
        alice=profiles.authenticate("Teste "+UUID.randomUUID(),password(),true);
        bob=profiles.authenticate("Teste "+UUID.randomUUID(),password(),true);
        vault=new Vault(profiles,alice);
        provider=new FakeProvider();
        inat=new Inat(vault,provider,"cadastro-de-teste",true,false);
    }
    @After public void clean() throws Exception {
        vault.clear(); profiles.delete(alice); profiles.delete(bob); profiles.close();
    }
    static final class FakeProvider extends Remote {
        int jwtCalls,photoCalls;
        boolean rejectJwt,offline,invalidAuth;
        int photoStatus;
        byte[] lastMultipart;
        String photoJwt;
        String tokenForm;
        String personalSent;
        @Override JSONObject json(String url,String auth,String type,byte[] body) throws Exception {
            if (offline) throw new UserMessage("Falha de conexão.");
            if (Remote.SUGGEST.equals(url)) {
                ++photoCalls;
                assertTrue(type.startsWith("multipart/form-data; boundary="));
                lastMultipart=body;
                photoJwt=auth;
                if (rejectJwt) { rejectJwt=false; throw new Status(401); }
                if (photoStatus!=0) throw new Status(photoStatus);
                return new JSONObject().put("results",new JSONArray().put(new JSONObject().put("score",82)
                    .put("taxon",new JSONObject().put("id",123).put("name","Cereus jamacaru"))));
            }
            if (Inat.ME.equals(url)) {
                if (invalidAuth) throw new Status(401);
                personalSent=auth;
                return new JSONObject().put("results",new JSONArray().put(new JSONObject().put("id",123)));
            }
            if (url.endsWith("/oauth/token")) {
                assertNull(auth);
                tokenForm=new String(body,StandardCharsets.US_ASCII);
                return new JSONObject().put("access_token","oauth-sintetico");
            }
            assertTrue(url.endsWith("/users/api_token"));
            assertEquals("oauth-sintetico",auth);
            if (invalidAuth) throw new Status(401);
            return new JSONObject().put("api_token","jwt-sintetico-"+(++jwtCalls));
        }
    }
    private Uri callback(Uri request) {
        return Uri.parse(Inat.REDIRECT).buildUpon().appendQueryParameter("state",request.getQueryParameter("state")).appendQueryParameter("code","codigo-sintetico").build();
    }
    private void connect() throws Exception {
        Uri request=Uri.parse(inat.begin());
        assertEquals("www.inaturalist.org",request.getHost());
        assertEquals("S256",request.getQueryParameter("code_challenge_method"));
        inat.finish(callback(request));
        Uri form=Uri.parse("https://example.invalid/?"+provider.tokenForm);
        assertEquals(request.getQueryParameter("code_challenge"),Inat.challenge(form.getQueryParameter("code_verifier")));
        assertNull(form.getQueryParameter("client_secret"));
        assertTrue(inat.linked());
        assertFalse(new String(profiles.secret(alice),StandardCharsets.ISO_8859_1).contains("oauth-sintetico"));
        assertFalse(new Inat(new Vault(profiles,bob),provider,"id",true,false).linked());
    }
    @Test public void pkceRejectsWrongStateOtherProfileCancellationAndReplay() throws Exception {
        assertEquals("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",Inat.challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"));
        Uri request=Uri.parse(inat.begin());
        assertThrows(UserMessage.class,()->inat.finish(Uri.parse(Inat.REDIRECT+"?state=falso&code=teste")));
        Inat other=new Inat(new Vault(profiles,bob),provider,"id",true,false);
        assertThrows(UserMessage.class,()->other.finish(callback(request)));
        Uri cancel=Uri.parse(Inat.REDIRECT).buildUpon().appendQueryParameter("state",request.getQueryParameter("state")).appendQueryParameter("error","access_denied").build();
        assertThrows(UserMessage.class,()->inat.finish(cancel));
        assertThrows(UserMessage.class,()->inat.finish(callback(request)));
        assertNull(provider.tokenForm);
        connect();
    }
    @Test public void jwtRenewalNetworkRevocationAndPermission() throws Exception {
        connect();
        inat.identify(new byte[0]);
        assertEquals(1,provider.jwtCalls);
        vault.write(vault.read().put("until",1));
        provider.offline=true;
        assertThrows(UserMessage.class,()->inat.identify(new byte[0]));
        assertTrue(inat.linked());
        provider.offline=false;
        inat.identify(new byte[0]);
        assertEquals(2,provider.jwtCalls);
        provider.rejectJwt=true;
        inat.identify(new byte[0]);
        assertEquals(3,provider.jwtCalls);
        int before=provider.photoCalls;
        assertThrows(UserMessage.class,()->new Inat(vault,provider,"id",false,false).identify(new byte[0]));
        assertEquals(before,provider.photoCalls);
        vault.write(vault.read().put("until",1));
        provider.invalidAuth=true;
        assertThrows(UserMessage.class,()->inat.identify(new byte[0]));
        assertFalse(inat.linked());
    }

    @Test public void personalTokenValidatedReplacedAndScoped() throws Exception {
        Inat manual=new Inat(vault,provider,"",false,true);
        String claims=new JSONObject().put("exp",System.currentTimeMillis()/1000+3600).toString();
        String token="e30."+Base64.encodeToString(claims.getBytes(StandardCharsets.UTF_8),Base64.URL_SAFE|Base64.NO_WRAP|Base64.NO_PADDING)+".assinatura";
        manual.savePersonal(new JSONObject().put("api_token",token).toString());
        assertEquals(token,provider.personalSent);
        assertTrue(manual.linked());
        assertFalse(new Inat(new Vault(profiles,bob),provider,"",true,true).linked());
        assertFalse(new String(profiles.secret(alice),StandardCharsets.ISO_8859_1).contains(token));
        assertEquals("configured",manual.health().getString("identification"));
        assertEquals(0,provider.photoCalls);
        byte[] sample={(byte)0xff,(byte)0xd8,73,(byte)0xff,(byte)0xd9};
        JSONArray candidates=manual.identify(sample).getJSONArray("candidates");
        assertEquals("Cereus jamacaru",candidates.getJSONObject(0).getString("scientificName"));
        String multipart=new String(provider.lastMultipart,StandardCharsets.ISO_8859_1);
        assertTrue(multipart.contains("name=\"source\"\r\n\r\nvisual"));
        assertTrue(multipart.contains("name=\"image\""));
        assertTrue(multipart.contains(new String(sample,StandardCharsets.ISO_8859_1)));
        assertEquals(token,provider.photoJwt);
        for (int status : new int[]{403,429}) {
            provider.photoStatus=status;
            int calls=provider.photoCalls;
            assertThrows(UserMessage.class,()->manual.identify(sample));
            assertEquals(calls+1,provider.photoCalls);
            assertTrue(manual.linked());
        }
        provider.photoStatus=0;
        String next=token+"2";
        provider.offline=true;
        assertThrows(UserMessage.class,()->manual.savePersonal(next));
        provider.offline=false; provider.invalidAuth=true;
        assertThrows(UserMessage.class,()->manual.savePersonal(next));
        assertEquals(token,vault.read().getString("personalJwt"));
        provider.invalidAuth=false;
        manual.savePersonal(next);
        assertEquals(next,vault.read().getString("personalJwt"));
        manual.identify(sample);
        assertEquals(next,provider.photoJwt);
        provider.rejectJwt=true;
        assertThrows(UserMessage.class,()->manual.identify(sample));
        assertFalse(manual.linked());
        assertEquals(0,provider.jwtCalls);
        assertThrows(UserMessage.class,()->manual.savePersonal("valor inválido"));
        assertTrue(assertThrows(UserMessage.class,()->manual.savePersonal(Inat.TOKEN_PAGE))
            .getMessage().contains("endereço da página"));
        assertThrows(UserMessage.class,()->manual.savePersonal("e30.eyJleHAiOjF9.YQ"));
        manual.savePersonal(token);
        vault.write(vault.read().put("until",1));
        assertFalse(manual.linked());
        assertThrows(UserMessage.class,()->manual.identify(sample));
        manual.disconnect();
        assertNull(profiles.secret(alice));
    }

    @Test public void databaseReopensWithProfileIsolationAndDeletion() throws Exception {
        String id=UUID.randomUUID().toString();
        JSONObject state=new JSONObject().put("revision",0).put("state",new JSONArray("[[1]]"))
            .put("photo",new JSONObject().put("id",id).put("jpeg",Base64.encodeToString(new byte[]{1,2,3},Base64.NO_WRAP)));
        assertEquals(1,profiles.save(alice,state));
        assertThrows(UserMessage.class,()->profiles.save(alice,state));
        profiles.close(); profiles=new Profiles(context);
        assertEquals(1,profiles.load(alice).getLong("revision"));
        assertArrayEquals(new byte[]{1,2,3},profiles.photo(alice,id));
        assertNull(profiles.photo(bob,id));
        assertEquals(0,profiles.load(bob).getLong("revision"));
        profiles.delete(alice);
        assertNull(profiles.photo(alice,id));
        assertThrows(UserMessage.class,()->profiles.load(alice));
        alice=profiles.authenticate("Limpeza "+UUID.randomUUID(),password(),true);
        vault=new Vault(profiles,alice);
    }

    @Test public void jpegFromCameraProviderIsScaledAndStripped() throws Exception {
        java.io.File dir=new java.io.File(context.getCacheDir(),"camera");
        dir.mkdirs();
        java.io.File file=java.io.File.createTempFile("qa-", ".jpg",dir);
        try {
            android.graphics.Bitmap bitmap=android.graphics.Bitmap.createBitmap(2000,600,android.graphics.Bitmap.Config.ARGB_8888);
            try(java.io.FileOutputStream out=new java.io.FileOutputStream(file)) {
                assertTrue(bitmap.compress(android.graphics.Bitmap.CompressFormat.JPEG,90,out));
            } finally { bitmap.recycle(); }
            android.media.ExifInterface exif=new android.media.ExifInterface(file);
            exif.setAttribute(android.media.ExifInterface.TAG_ARTIST,"MARCADOR_SINTETICO_BIODEX");
            exif.saveAttributes();
            Uri uri=androidx.core.content.FileProvider.getUriForFile(context,context.getPackageName()+".camera",file);
            byte[] result=Base64.decode(PhotoPicker.read(context,uri),Base64.DEFAULT);
            android.graphics.Bitmap clean=android.graphics.BitmapFactory.decodeByteArray(result,0,result.length);
            assertEquals(1600,clean.getWidth());
            clean.recycle();
            assertFalse(new String(result,StandardCharsets.ISO_8859_1).contains("MARCADOR_SINTETICO_BIODEX"));
        } finally { file.delete(); }
    }
}
