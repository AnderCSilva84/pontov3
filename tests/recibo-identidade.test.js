import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Buffer } from 'node:buffer';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import {dataExibicao,competenciaExibicao} from '../src/utils/datasExibicao.js';
import {rubricasAdiantamentosRecibo} from '../src/utils/adiantamentosFolha.js';

// Exercita o gerador real; apenas o carregamento da imagem fica indisponível no Node.
const fonte = readFileSync('src/utils/exportarReciboFinanceiro.js', 'utf8')
  .replace(/^import .*;\r?\n/gm, '').replace(/export function /g, 'function ');
const contexto = vm.createContext({ jsPDF, autoTable, logoUrl: '', dataExibicao, competenciaExibicao, rubricasAdiantamentosRecibo });
vm.runInContext(fonte + ';globalThis.gerar=gerarReciboFinanceiro;', contexto);
const base = { valor: 120, valorLiquido: 120, descontos: 0, dataPagamento: '2026-11-16', competenciaMes: '2026-11' };
for (const [nome, dados] of [
  ['comum', { tipo: 'vale' }],
  ['contracheque', { tipo: 'salario' }],
  ['especial', { tipo: 'ferias', tipoLabel: 'Ferias', detalhamento: [{ descricao: 'Parcela QA', valor: 120 }] }],
]) {
  test(`PDF ${nome} usa identidade do registro e ausência explícita`, async () => {
    const ausente = await contexto.gerar({ ...base, ...dados });
    const textoAusente = Buffer.from(await ausente.blob.arrayBuffer()).toString('latin1');
    assert.match(textoAusente, /^%PDF-/);
    assert.match(textoAusente, /Não informado/);
    const preenchido = await contexto.gerar({ ...base, ...dados, empregadorNome: 'Empresa QA', funcionarioNome: 'Pessoa QA', endereco: 'Rua QA 123' });
    const texto = Buffer.from(await preenchido.blob.arrayBuffer()).toString('latin1');
    assert.match(texto, /Empresa QA/);
    assert.match(texto, /Pessoa QA/);
    assert.doesNotMatch(textoAusente, /Empresa QA|Pessoa QA|Rua QA 123/);
    if (nome === 'comum') assert.match(texto, /Rua QA 123/);
    const foto=await contexto.gerar({...base,...dados,empregador:{versao:1,nome:'Empresa original QA',documento:'12345678901',endereco:'Rua original'},empregadorNome:'Nome atual nao deve aparecer'});
    const textoFoto=Buffer.from(await foto.blob.arrayBuffer()).toString('latin1');
    assert.match(textoFoto,/Empresa original QA/);assert.match(textoFoto,/12345678901/);assert.doesNotMatch(textoFoto,/Nome atual nao deve aparecer/);
  });
}
