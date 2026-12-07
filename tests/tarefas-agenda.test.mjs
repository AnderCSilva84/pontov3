import {test} from 'node:test';
import assert from 'node:assert/strict';
import {horariosDoDia,filtrarTarefasStatus} from '../src/utils/tarefasAgenda.js';
test('horários incluem apenas o dia, sem misturar semana, datas antigas ou IDs de fontes distintas',()=>{
 const fixas=[{id:'1',diaSemana:6,horario:'10:00'},{id:'2',diaSemana:5,horario:'08:00'},{id:'3',diaSemana:6,horario:'07:00',ativa:false}];
 const avulsas=[{id:'1',dataAgendada:'2026-12-05',horario:'09:00'},{id:'2',dataAgendada:'2026-11-28',horario:'08:00'}];
 assert.deepEqual(horariosDoDia(fixas,avulsas,'2026-12-05').map(t=>[t.tipoAgenda,t.id]),[['avulsa','1'],['fixa','1']]);
 assert.deepEqual(horariosDoDia([],[],'2026-12-06'),[]);
});
test('resumos filtram pelo estado sem alterar itens nem totais',()=>{
 const itens=[{id:'p',feita:false},{id:'c',feita:true}];
 assert.deepEqual(filtrarTarefasStatus(itens,'total'),itens);
 assert.deepEqual(filtrarTarefasStatus(itens,'pendentes').map(t=>t.id),['p']);
 assert.deepEqual(filtrarTarefasStatus(itens,'concluidas').map(t=>t.id),['c']);
 assert.equal(itens.length,2);
});
