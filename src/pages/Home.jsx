import {useContext, useState} from 'react';
import {Capacitor} from '@capacitor/core';
import modulos from '../../functions/permissoes-modulos.cjs';
import {GrupoAtivoRotulo} from '../components/GrupoAtivo';
import {BrandMark, Icon} from '../components/ui';
import AvatarPerfil from '../components/AvatarPerfil';
import BottomNav from '../components/BottomNav';
import {AvisosNovosContext} from '../context/AvisosNovosContext';
import {canAccessPonto, canConsultSystem, normalizeRole} from '../utils/roles';
import {cuidadosDisponiveis} from '../utils/edicaoBuild';
import '../styles/nav.css';
import '../styles/home-premium.css';

export default function Home({user, onNavigate}) {
  const {novos}=useContext(AvisosNovosContext);
  const [menu,setMenu]=useState(false);
  const role=normalizeRole(user?.role);
  const itens=[
    {label:'Ponto',path:'/ponto',icon:'calendar',color:'#E51C2B',show:canAccessPonto(user)&&modulos.permiteModulo(user,'ponto')},
    {label:'Tarefas',path:'/tarefas',icon:'tasks',color:'#008BFA',show:modulos.permiteModulo(user,'tarefas')},
    {label:'Gestão',path:'/admin',icon:'users',color:'#009EDB',show:canConsultSystem(user)},
    {label:'Compras',path:'/lista-compras',icon:'cart',color:'#00B9BF',show:modulos.permiteModulo(user,'compras')},
    {label:'Alimentação',path:'/alimentacao',icon:'meal',color:'#F58A00',show:modulos.permiteModulo(user,'alimentacao')},
    {label:'Lembretes',path:'/avisos',icon:'bell',color:'#8747FF',show:modulos.permiteModulo(user,'avisos')},
    {label:'Cuidados',path:'/lembretes',icon:'care',color:'#FF2384',show:cuidadosDisponiveis&&['admin','funcionario'].includes(role)&&modulos.permiteModulo(user,'cuidados')},
    {label:'No Bolso',path:'/integracoes/no-bolso',icon:'file',color:'#00AD85',show:cuidadosDisponiveis&&Capacitor.getPlatform()==='android'},
  ].filter(item=>item.show);
  const avisos=modulos.permiteModulo(user,'avisos');
  const nome=user?.nome?.trim().split(/\s+/)[0]||'boas-vindas';
  return <div className="home-premium">
    <main className="home-shell">
      <header className="home-header">
        <div className="home-toolbar">
          <button type="button" className="home-icon-button" aria-label="Abrir menu" aria-expanded={menu} aria-controls="home-menu" onClick={()=>setMenu(!menu)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h16M4 12h12M4 18h8"/></svg></button>
          <div className="home-brand"><BrandMark/><GrupoAtivoRotulo/></div>
          {avisos?<button type="button" className="home-icon-button home-notifications" aria-label={novos?`Notificações, ${novos} não lidas`:'Notificações'} onClick={()=>onNavigate('/avisos')}><Icon name="bell"/>{novos>0&&<span className="home-unread"/>}</button>:<span/>}
        </div>
        {menu&&<div id="home-menu" className="home-menu" onKeyDown={e=>{if(e.key==='Escape')setMenu(false);}}><button type="button" onClick={()=>onNavigate('/conta')}>Minha conta</button>{itens.map(item=><button type="button" key={item.path} onClick={()=>onNavigate(item.path)}>{item.label}</button>)}<button type="button" onClick={()=>setMenu(false)}>Fechar menu</button></div>}
        <div className="home-greeting"><button type="button" className="home-profile" aria-label="Minha conta" onClick={()=>onNavigate('/conta')}><AvatarPerfil usuario={user}/></button><div><h1>Olá, {nome}!</h1><p>Vamos organizar seu dia?</p></div></div>
      </header>
      <section className="home-modules" aria-label="Módulos disponíveis">{itens.map(item=><button type="button" className="home-module" key={item.path} onClick={()=>onNavigate(item.path)}><span style={{color:item.color}}><Icon name={item.icon}/></span><span>{item.label}</span></button>)}</section>
    </main>
    <BottomNav activePath="/inicio" user={user} onNavigate={onNavigate}/>
  </div>;
}
