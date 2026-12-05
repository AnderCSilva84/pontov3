package br.dev.acstech.ap1303.dev;

import static org.junit.Assert.*;
import android.content.Context;
import android.content.pm.ProviderInfo;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import androidx.core.content.FileProvider;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Exercita a resolução Android real, não apenas a geração de bytes do PDF. */
@RunWith(AndroidJUnit4.class)
public class PdfProviderTest {
 @Test public void autoridadePdfConsultaELeBytesSemExporOutrosCaminhos() throws Exception {
  Context c=InstrumentationRegistry.getInstrumentation().getTargetContext();
  assertTrue(BuildConfig.DEBUG);
  assertEquals("br.dev.acstech.ap1303.dev",c.getPackageName());
  String autoridade=c.getPackageName()+".pdfprovider";
  ProviderInfo info=c.getPackageManager().resolveContentProvider(autoridade,0);
  assertNotNull(info);
  assertFalse(info.exported);
  assertTrue(info.grantUriPermissions);
  File pasta=new File(c.getCacheDir(),"ap1303-pdf");
  assertTrue(pasta.isDirectory()||pasta.mkdirs());
  File f=new File(pasta,"qa-provider-test.pdf");
  byte[] bytes="%PDF-1.7\nfixture de transporte\n%%EOF".getBytes(StandardCharsets.UTF_8);
  try {
   try(FileOutputStream out=new FileOutputStream(f)){out.write(bytes);}
   Uri uri=FileProvider.getUriForFile(c,autoridade,f);
   assertEquals(autoridade,uri.getAuthority());
   assertEquals("application/pdf",c.getContentResolver().getType(uri));
   try(Cursor cursor=c.getContentResolver().query(uri,null,null,null,null)){
    assertNotNull(cursor);assertTrue(cursor.moveToFirst());
    assertEquals(f.getName(),cursor.getString(cursor.getColumnIndexOrThrow(OpenableColumns.DISPLAY_NAME)));
    assertEquals(bytes.length,cursor.getLong(cursor.getColumnIndexOrThrow(OpenableColumns.SIZE)));
   }
   try(InputStream in=c.getContentResolver().openInputStream(uri)){
    assertNotNull(in);java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();
    byte[] buffer=new byte[1024];int n;while((n=in.read(buffer))!=-1)out.write(buffer,0,n);
    assertArrayEquals(bytes,out.toByteArray());
   }
   try{FileProvider.getUriForFile(c,autoridade,new File(c.getFilesDir(),"fora-do-cache.pdf"));fail("Caminho externo ao cache PDF foi aceito");}
   catch(IllegalArgumentException esperado){/* Somente ap1303-pdf é compartilhável. */}
  } finally { assertTrue(!f.exists()||f.delete()); }
 }
}
