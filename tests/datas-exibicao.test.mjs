import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {dataExibicao,dataHoraExibicao,competenciaExibicao} from '../src/utils/datasExibicao.js';

test('datas civis preservam dia e usam ano completo; competências não inventam dia',()=>{
 for(const [valor,esperado]of [['2026-12-02','02-12-2026'],['2026-12-31','31-12-2026'],['2027-01-01','01-01-2027'],['2000-02-29','29-02-2000'],['2024-02-29','29-02-2024']])assert.equal(dataExibicao(valor),esperado);
 for(const valor of ['2026-02-29','1900-02-29','2026-04-31','0000-01-01','2026-13-01','2026-00-01','2026-01-00',null,''])assert.equal(dataExibicao(valor),'—');
 assert.equal(competenciaExibicao('2026-12'),'12-2026');assert.equal(dataExibicao('2027-01'),'01-2027');assert.equal(competenciaExibicao('2026-13'),'—');
});
test('instantes usam Fortaleza e preservam hora em limites de dia, mês e ano',()=>{
 for(const [iso,esperado]of [['2026-12-02T02:59:00Z','01-12-2026 23:59'],['2026-12-02T03:00:00Z','02-12-2026 00:00'],['2027-01-01T02:59:00Z','31-12-2026 23:59'],['2027-01-01T03:00:00Z','01-01-2027 00:00'],['2026-03-01T02:59:00Z','28-02-2026 23:59']])assert.equal(dataHoraExibicao(iso),esperado);
 const date=new Date('2027-01-01T02:59:00Z'),antes=date.getTime();assert.equal(dataExibicao({toDate:()=>date}),'31-12-2026');assert.equal(date.getTime(),antes);assert.equal(dataExibicao(date.getTime()),'31-12-2026');
 assert.equal(dataHoraExibicao('invalida'),'—');
});
test('fuso do navegador/máquina não desloca datas civis nem instantes formatados',()=>{
 const code="import {dataExibicao,dataHoraExibicao} from './src/utils/datasExibicao.js'; console.log(JSON.stringify([dataExibicao('2026-12-02'),dataHoraExibicao('2027-01-01T02:59:00Z')]));";
 for(const TZ of ['UTC','Pacific/Auckland','America/Los_Angeles'])assert.deepEqual(JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8',env:{...process.env,TZ}})),['02-12-2026','31-12-2026 23:59']);
});
