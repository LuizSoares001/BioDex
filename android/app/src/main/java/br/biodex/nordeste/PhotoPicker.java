package br.biodex.nordeste;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import java.io.*;
import java.nio.ByteBuffer;

final class PhotoPicker {
    static final int CAMERA=71, GALLERY=72;
    private final MainActivity app;
    private final File file;
    private Uri cameraUri;
    private MainActivity.Session session;
    private int replyId;
    PhotoPicker(MainActivity app) {
        this.app=app;
        file=new File(new File(app.getCacheDir(),"camera"),"capture.jpg");
        file.delete();
    }

    void choose(MainActivity.Session owner,int id) {
        cancel();
        session=owner; replyId=id;
        new AlertDialog.Builder(app).setTitle("Escolher foto")
            .setItems(new String[]{"Tirar foto","Abrir galeria"},(d,which)->launch(which==0))
            .setOnCancelListener(d->cancel()).show();
    }
    private void launch(boolean camera) {
        try {
            if (camera) {
                file.getParentFile().mkdirs();
                cameraUri=FileProvider.getUriForFile(app,app.getPackageName()+".camera",file);
                Intent intent=new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT,cameraUri);
                intent.setClipData(ClipData.newRawUri("BioDex",cameraUri));
                intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                app.startActivityForResult(intent,CAMERA);
            } else {
                app.startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("image/*").putExtra(Intent.EXTRA_LOCAL_ONLY,true)
                    .putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp"}),GALLERY);
            }
        } catch (RuntimeException e) { finish(false,"Não foi possível abrir a câmera ou a galeria."); }
    }
    void result(int request,int result,Intent data) {
        if (session==null || result!=Activity.RESULT_OK) { cancel(); return; }
        Uri uri=request==CAMERA ? cameraUri : data==null ? null : data.getData();
        if (uri==null || !"content".equals(uri.getScheme()) || (request==GALLERY && (app.getPackageName()+".camera").equals(uri.getAuthority()))) {
            finish(false,"Imagem indisponível."); return;
        }
        MainActivity.Session owner=session;
        app.worker.execute(()->{
            try {
                String jpeg=read(app,uri);
                app.runOnUiThread(()->{if (session==owner) finish(true,jpeg);});
            } catch(Exception e) {
                app.runOnUiThread(()->{if (session==owner) finish(false,e instanceof UserMessage ? e.getMessage() : "Não foi possível abrir a imagem.");});
            }
        });
    }

    static String read(Context context,Uri uri) throws Exception {
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(InputStream in=context.getContentResolver().openInputStream(uri)) {
            byte[] block=new byte[32768]; int n;
            while((n=in.read(block))!=-1) {
                if (bytes.size()+n>10*1024*1024) throw new UserMessage("A foto passa de 10 MiB.");
                bytes.write(block,0,n);
            }
        }
        ImageDecoder.Source source=ImageDecoder.createSource(ByteBuffer.wrap(bytes.toByteArray()));
        Bitmap bitmap=ImageDecoder.decodeBitmap(source,(decoder,info,src)->{
            int w=info.getSize().getWidth(), h=info.getSize().getHeight();
            double scale=Math.min(1,1600.0/Math.max(w,h));
            decoder.setTargetSize(Math.max(1,(int)(w*scale)),Math.max(1,(int)(h*scale)));
            decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
        });
        try {
            bytes.reset();
            if (!bitmap.compress(Bitmap.CompressFormat.JPEG,88,bytes)) throw new IOException();
            return Base64.encodeToString(bytes.toByteArray(),Base64.NO_WRAP);
        } finally { bitmap.recycle(); }
    }
    private void finish(boolean ok,Object value) {
        if(session!=null) session.reply(replyId,ok,value);
        session=null;
        if(cameraUri!=null) app.revokeUriPermission(cameraUri,Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        cameraUri=null;
        file.delete();
    }
    void cancel() { finish(true,null); }
}
