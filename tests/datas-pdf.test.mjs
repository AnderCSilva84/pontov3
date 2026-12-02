import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gerarPdfGastosCompras} from '../src/utils/exportarPdfGastosCompras.js';
test('PDF novo apresenta limites de período completos sem alterar os dados',async()=>{
 const logoData=`data:image/png;base64,${readFileSync(new URL('../public/icon-192.png',import.meta.url)).toString('base64')}`;
 const listas=Array.from({length:70},(_,i)=>({titulo:`Compra fictícia ${i} com descrição extensa para várias páginas`,status:'finalizada',totalCentavos:12345,tipo:'pessoal'}));
 const anterior=JSON.stringify(listas);
 const arquivo=await gerarPdfGastosCompras(listas,{inicio:'2026-12-31',fim:'2027-01-01',logoData});
 const texto=Buffer.from(await arquivo.blob.arrayBuffer()).toString('latin1');
 assert.match(texto,/31-12-2026 a 01-01-2027/);
 assert.ok((texto.match(/31-12-2026 a 01-01-2027/g)||[]).length>1,'período se repete em páginas novas');
 assert.equal(JSON.stringify(listas),anterior);
});
