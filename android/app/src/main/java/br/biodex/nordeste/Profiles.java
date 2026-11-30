package br.biodex.nordeste;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.*;
import android.util.Base64;
import org.json.*;
import java.io.ByteArrayOutputStream;
import java.security.*;
import java.util.*;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

final class Profiles extends SQLiteOpenHelper {
    private static final int ITERATIONS = 600_000;
    Profiles(Context context) { super(context, "biodex.db", null, 1); }

    @Override public void onConfigure(SQLiteDatabase db) {
        db.setForeignKeyConstraintsEnabled(true);
        try (Cursor result = db.rawQuery("PRAGMA secure_delete=ON",null)) { result.moveToFirst(); }
    }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE profiles(id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, salt BLOB NOT NULL, hash BLOB NOT NULL, iterations INTEGER NOT NULL, state TEXT NOT NULL DEFAULT '[]', revision INTEGER NOT NULL DEFAULT 0, vault BLOB)");
        db.execSQL("CREATE TABLE photos(owner TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE, id TEXT NOT NULL, jpeg BLOB NOT NULL, PRIMARY KEY(owner,id))");
    }
    @Override public void onUpgrade(SQLiteDatabase db, int from, int to) {
        throw new IllegalStateException("Migração indisponível");
    }

    String authenticate(String name, char[] password, boolean create) throws Exception {
        return authenticate(name,password,create,null);
    }

    String authenticate(String name, char[] password, boolean create,String guestOwner) throws Exception {
        try {
            if (name.isEmpty() || name.length() > 60 || password.length == 0 || password.length > 256)
                throw new UserMessage("Informe o nome e a senha do perfil local.");
            if (create) {
                if (password.length < 8) throw new UserMessage("Use pelo menos 8 caracteres na senha.");
                byte[] salt = new byte[16];
                new SecureRandom().nextBytes(salt);
                String id = guestOwner==null ? UUID.randomUUID().toString() : guestOwner;
                ContentValues values = new ContentValues();
                values.put("id", id); values.put("name", name); values.put("salt", salt);
                values.put("iterations", ITERATIONS); values.put("hash", derive(password, salt, ITERATIONS));
                try {
                    if (guestOwner==null) getWritableDatabase().insertOrThrow("profiles", null, values);
                    else if (getWritableDatabase().update("profiles",values,"id=? AND name=''",new String[]{guestOwner})!=1)
                        throw new UserMessage("O perfil mudou. Abra sua coleção e tente novamente.");
                }
                catch (SQLiteConstraintException e) { throw new UserMessage("Este nome já tem um perfil neste aparelho."); }
                return id;
            }
            try (Cursor c = getReadableDatabase().rawQuery("SELECT id,salt,hash,iterations FROM profiles WHERE name=?", new String[]{name})) {
                if (c.moveToFirst() && MessageDigest.isEqual(c.getBlob(2), derive(password,c.getBlob(1),c.getInt(3)))) return c.getString(0);
            }
            throw new UserMessage("Nome ou senha incorretos.");
        } finally { Arrays.fill(password, '\0'); }
    }

    private static byte[] derive(char[] password, byte[] salt, int iterations) throws Exception {
        PBEKeySpec spec = new PBEKeySpec(password, salt, iterations, 256);
        try { return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(); }
        finally { spec.clearPassword(); }
    }

    String profileName(String owner) {
        if (owner == null) return null;
        try (Cursor c = getReadableDatabase().rawQuery("SELECT name FROM profiles WHERE id=?", new String[]{owner})) {
            return c.moveToFirst() ? c.getString(0) : null;
        }
    }

    boolean hasProfiles() {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT 1 FROM profiles LIMIT 1", null)) {
            return c.moveToFirst();
        }
    }

    // Nome vazio é reservado pelo formulário. Este perfil só pode ser aberto no próprio aparelho.
    String deviceProfile() {
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try (Cursor c = db.rawQuery("SELECT id FROM profiles WHERE name=''", null)) {
            if (c.moveToFirst()) return c.getString(0);
            String owner = UUID.randomUUID().toString();
            db.execSQL("INSERT INTO profiles(id,name,salt,hash,iterations) VALUES(?,'',X'',X'',0)", new Object[]{owner});
            db.setTransactionSuccessful();
            return owner;
        } finally { db.endTransaction(); }
    }

    JSONObject load(String owner) throws Exception {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT state,revision FROM profiles WHERE id=?", new String[]{owner})) {
            if (!c.moveToFirst()) throw new UserMessage("Entre novamente no perfil.");
            return new JSONObject().put("state",new JSONArray(c.getString(0))).put("revision",c.getLong(1));
        }
    }

    long save(String owner, JSONObject args) throws Exception {
        long rev = args.getLong("revision");
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            ContentValues values = new ContentValues();
            values.put("state",args.getJSONArray("state").toString()); values.put("revision",rev+1);
            if (db.update("profiles",values,"id=? AND revision=?",new String[]{owner,Long.toString(rev)}) != 1)
                throw new UserMessage("O progresso mudou. Entre novamente para recarregar.");
            JSONObject photo = args.optJSONObject("photo");
            if (photo != null) {
                ContentValues record = new ContentValues();
                record.put("owner",owner); record.put("id", UUID.fromString(photo.getString("id")).toString());
                record.put("jpeg", Base64.decode(photo.getString("jpeg"),Base64.DEFAULT));
                db.insertOrThrow("photos",null,record);
            }
            db.setTransactionSuccessful();
            return rev+1;
        } finally { db.endTransaction(); }
    }

    byte[] photo(String owner, String id) {
        // Os cursores Android têm uma janela limitada. Ler JPEGs maiores em blocos.
        final int chunk = 256 * 1024;
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        while (true) {
            try (Cursor c = getReadableDatabase().rawQuery("SELECT substr(jpeg,?,?) FROM photos WHERE owner=? AND id=?",
                    new String[]{Integer.toString(out.size()+1),Integer.toString(chunk),owner,id})) {
                if (!c.moveToFirst()) return null;
                byte[] part = c.getBlob(0);
                out.write(part,0,part.length);
                if (part.length < chunk) return out.toByteArray();
            }
        }
    }

    byte[] secret(String id) {
        try (Cursor c = getReadableDatabase().rawQuery("SELECT vault FROM profiles WHERE id=?", new String[]{id})) {
            return c.moveToFirst() && !c.isNull(0) ? c.getBlob(0) : null;
        }
    }
    void setSecret(String id, byte[] encrypted) throws UserMessage {
        ContentValues values = new ContentValues();
        values.put("vault",encrypted);
        if (getWritableDatabase().update("profiles",values,"id=?",new String[]{id}) != 1) throw new UserMessage("Entre novamente no perfil.");
    }
    void delete(String id) { getWritableDatabase().delete("profiles","id=?",new String[]{id}); }
}
