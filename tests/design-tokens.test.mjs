import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {contrast,readTokens,colorPairs} from '../docs/design-system/verificar-tokens.mjs';

test('contraste usa luminância linear e limiar sem arredondar',()=>{
  assert.equal(contrast('#000000','#ffffff'),21);
  assert.equal(contrast('#ffffff','#ffffff'),1);
  assert.ok(contrast('#777777','#ffffff')<4.5);
  assert.ok(contrast('#767676','#ffffff')>=4.5);
});
test('pares semânticos aprovam texto, foco e contorno de controles',()=>{
  for(const p of colorPairs())assert.ok(p.pass,`${p.name}: ${p.ratio} < ${p.minimum}`);
  const t=readTokens();
  assert.notEqual(t['--ds-color-danger'],t['--ds-color-brand-red']);
  assert.ok(contrast(t['--ds-border-subtle'],t['--ds-surface-panel'])<3,'borda decorativa não deve ser usada como contorno acessível');
});
test('aliases não têm dependência ausente ou ciclo; definições globais são únicas',()=>{
  const t=readTokens();
  const visit=(name,stack=[])=>{
    assert.ok(name in t,`token ausente ${name}`);
    assert.ok(!stack.includes(name),`ciclo ${[...stack,name].join(' -> ')}`);
    for(const m of t[name].matchAll(/var\((--[\w-]+)/g))visit(m[1],[...stack,name]);
  };
  Object.keys(t).forEach(name=>visit(name));
  for(const file of ['redesign.css','refino.css','acabamento.css']) {
    const css=fs.readFileSync('src/styles/'+file,'utf8');
    // Só o hover local pode trocar um token; não pode recriar defaults globais.
    for(const block of css.matchAll(/:root\s*\{([^}]+)\}/g)) assert.ok(!/--[\w-]+\s*:/.test(block[1]),file);
  }
});
