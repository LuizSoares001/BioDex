package br.biodex.nordeste;

import android.security.keystore.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

final class Vault implements Inat.Secrets {
    private final Profiles profiles;
    private final String owner, alias;
    Vault(Profiles profiles, String owner) {
        this.profiles = profiles; this.owner = owner; alias = "biodex.oauth." + owner;
    }
    private KeyStore store() throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        return store;
    }
    public JSONObject read() throws Exception {
        byte[] blob = profiles.secret(owner);
        if (blob == null) return new JSONObject();
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, store().getKey(alias,null), new GCMParameterSpec(128,blob,0,12));
        cipher.updateAAD(owner.getBytes(StandardCharsets.UTF_8));
        return new JSONObject(new String(cipher.doFinal(blob,12,blob.length-12),StandardCharsets.UTF_8));
    }
    public void write(JSONObject value) throws Exception {
        KeyStore store = store();
        if (!store.containsAlias(alias)) {
            KeyGenerator gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
            gen.init(new KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256).build());
            gen.generateKey();
        }
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE,store.getKey(alias,null));
        cipher.updateAAD(owner.getBytes(StandardCharsets.UTF_8));
        byte[] bytes = cipher.doFinal(value.toString().getBytes(StandardCharsets.UTF_8));
        profiles.setSecret(owner,ByteBuffer.allocate(12+bytes.length).put(cipher.getIV()).put(bytes).array());
    }
    public void clear() throws Exception {
        profiles.setSecret(owner,null);
        store().deleteEntry(alias);
    }
}
