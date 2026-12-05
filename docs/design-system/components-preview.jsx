import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button,Card,InteractiveCard,Input,Select,SegmentedTabs,Accordion,LoadingState,Feedback,Badge,EmptyState} from '../../src/components/ui';
import '../../src/styles/index.css';
import '../../src/styles/tokens.css';
import '../../src/styles/redesign.css';
import '../../src/styles/forms.css';
import '../../src/styles/refino.css';
import '../../src/styles/acabamento.css';
import '../../src/styles/App.css';
export function Preview(){
  const [view,setView]=useState('normal'),[notice,setNotice]=useState('Prévia fictícia; nenhuma operação enviada.');
  return <main className="page-shell" style={{padding:24,display:'grid',gap:24}}><h1>Componentes · #21</h1><p>Dados fictícios. Tab para foco real; sem serviços ou envio de formulário.</p>
    <Card><h2>Button</h2><div style={{display:'flex',flexWrap:'wrap',gap:12}}>{['primary','secondary','outline','ghost','danger'].map(variant=><Button key={variant} variant={variant} onClick={()=>setNotice('Ação demonstrativa: '+variant)}>{variant}</Button>)}<Button disabled>Disabled</Button><Button loading>Salvar</Button><Button aria-pressed="true">Ativo</Button></div></Card>
    <InteractiveCard onClick={()=>setNotice('Card demonstrativo ativado.')} aria-label="Abrir exemplo fictício">Card interativo: ação única com teclado nativo</InteractiveCard>
    <Card><h2>Input e Select</h2><Input label="Nome" hint="Somente dados fictícios" defaultValue="Equipe Exemplo"/><Input label="Erro de exemplo" error="Informe um nome válido" defaultValue=""/><Input label="Indisponível" disabled value="Bloqueado"/><Select label="Categoria" defaultValue="a"><option value="a">Exemplo A</option><option value="b">Exemplo B</option></Select><Select label="Erro de seleção" error="Escolha uma categoria" defaultValue=""><option value="">Selecione</option></Select><Select label="Indisponível" disabled><option>Bloqueado</option></Select></Card>
    <Card><h2>SegmentedTabs</h2><SegmentedTabs value={view} onChange={setView} label="Exibição" options={[["normal","Normal"],["ativo","Ativo"],["bloqueado","Disabled",true]]}/><p>Selecionado: {view}</p><SegmentedTabs value="a" onChange={()=>{}} disabled label="Grupo indisponível" options={[["a","A"],["b","B"]]}/></Card>
    <Accordion title="Accordion fechado"><p>Conteúdo fictício preservado ao fechar.</p></Accordion><Accordion title="Accordion aberto" open><p>Aberto; Tab e Enter/Espaço usam details/summary nativos.</p></Accordion>
    <Card><h2>Badge, EmptyState e LoadingState</h2>{['success','warning','neutral','danger'].map(tone=><Badge key={tone} tone={tone}>{tone} </Badge>)}<EmptyState title="Nenhum item" action={<Button onClick={()=>setNotice('Ação demonstrativa.')}>Entender exemplo</Button>}>Nenhum registro fictício disponível.</EmptyState><LoadingState/></Card>
    <Feedback>{notice}</Feedback><Feedback tone="danger">Erro fictício, sem operação real.</Feedback><Feedback tone="warning">Atenção: confirme o resultado.</Feedback><Feedback tone="success">Exemplo concluído.</Feedback>
  </main>;
}
createRoot(document.getElementById('root')).render(<Preview/>);
