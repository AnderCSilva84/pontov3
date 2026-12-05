package br.dev.acstech.ap1303.dev;

import static org.junit.Assert.*;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.os.ParcelFileDescriptor;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Renderização Android de fixture produzida pelo gerador JS real, sem dados pessoais. */
@RunWith(AndroidJUnit4.class)
public class PdfVisualizacaoTest {
 @Test public void renderizarReciboLocal() throws Exception {
  Context c=InstrumentationRegistry.getInstrumentation().getTargetContext();
  assertTrue(BuildConfig.DEBUG);
  assertEquals("br.dev.acstech.ap1303.dev",c.getPackageName());
  try(java.io.InputStream in=c.getAssets().open("public/mobile-build.json")) {
   java.io.ByteArrayOutputStream b=new java.io.ByteArrayOutputStream();
   byte[] bytes=new byte[1024]; int n; while((n=in.read(bytes))!=-1)b.write(bytes,0,n);
   JSONObject stamp=new JSONObject(b.toString("UTF-8"));
   assertEquals("demo-ap1303",stamp.getString("projectId"));
   assertTrue(stamp.getBoolean("emuladores"));
  }
  for(String nome:new String[]{"recibo-qa","recibo-longo-qa","contracheque-qa","especial-qa"}) {
  File fixture=new File(c.getCacheDir(),"qa-recibo-render.pdf");
  try(java.io.InputStream in=InstrumentationRegistry.getInstrumentation().getContext().getAssets().open(nome+".pdf");FileOutputStream out=new FileOutputStream(fixture)) {
   byte[] bytes=new byte[4096];int n;while((n=in.read(bytes))!=-1)out.write(bytes,0,n);
  }
  try(ParcelFileDescriptor fd=ParcelFileDescriptor.open(fixture,ParcelFileDescriptor.MODE_READ_ONLY);PdfRenderer renderer=new PdfRenderer(fd)) {
   assertTrue(renderer.getPageCount()>0&&renderer.getPageCount()<8);
   for(int i=0;i<renderer.getPageCount();i++)try(PdfRenderer.Page page=renderer.openPage(i)) {
    Bitmap bitmap=Bitmap.createBitmap(1190,1684,Bitmap.Config.ARGB_8888);
    bitmap.eraseColor(Color.WHITE);
    page.render(bitmap,null,null,PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
    try(FileOutputStream out=new FileOutputStream(new File(c.getFilesDir(),"qa-pdf-"+nome+"-"+i+".png"))){assertTrue(bitmap.compress(Bitmap.CompressFormat.PNG,100,out));}
    bitmap.recycle();
   }
  }
  }
 }
}
