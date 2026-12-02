import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('WebView permite pinça sem controles sobrepostos ou alteração de câmera',()=>{
 const codigo=readFileSync(new URL('../android/app/src/main/java/br/dev/acstech/ap1303/dev/MainActivity.java',import.meta.url),'utf8');
 assert.match(codigo,/setSupportZoom\(true\)/);
 assert.match(codigo,/setBuiltInZoomControls\(true\)/);
 assert.match(codigo,/setDisplayZoomControls\(false\)/);
 assert.match(codigo,/registerPlugin\(CameraQrPlugin.class\)/);
 assert.doesNotMatch(codigo,/setTextZoom/);
});
