import modulos from '../../functions/permissoes-modulos.cjs';
import {useContext,useEffect,useId,useRef,useState} from 'react';
import {AvisosNovosContext} from '../context/AvisosNovosContext';
import { Icon,BrandMark,SessionIdentity } from './ui';
import {cuidadosDisponiveis} from '../utils/edicaoBuild';
import { normalizeRole, ROLE_ADMIN, ROLE_FUNCIONARIO, canConsultSystem } from "../utils/roles";

export default function BottomNav({ activePath, onNavigate, user }) {
  const {novos}=useContext(AvisosNovosContext);
  const [maisAberto,setMaisAberto]=useState(false);
  const painelId=useId(),navRef=useRef(null),maisRef=useRef(null),painelRef=useRef(null);
  useEffect(()=>{
    if(!maisAberto)return;
    painelRef.current?.querySelector('.nav-more-itens button')?.focus();
    const fecharFora=e=>{if(!navRef.current?.contains(e.target))setMaisAberto(false);};
    const escapar=e=>{if(e.key==='Escape'){setMaisAberto(false);maisRef.current?.focus();}};
    const largura=window.matchMedia('(min-width:768px)');
    const adaptar=()=>{if(largura.matches)setMaisAberto(false);};
    largura.addEventListener('change',adaptar);
    document.addEventListener('pointerdown',fecharFora);
    document.addEventListener('keydown',escapar);
    return()=>{document.removeEventListener('pointerdown',fecharFora);document.removeEventListener('keydown',escapar);largura.removeEventListener('change',adaptar);};
  },[maisAberto]);
  const themeClass =
    activePath === "/lista-compras"
      ? "theme-compras"
      : activePath === "/tarefas"
      ? "theme-tarefas"
      : activePath?.startsWith("/admin")
      ? "theme-admin"
      : "theme-ponto";

  const tabs = [
    {
      path: "/ponto",
      label: "Ponto",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.5v5l3 2" />
        </svg>
      ),
    },
    {
      path: "/lista-compras",
      label: "Compras",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6h14l-1.5 8H8.5L7 5H4" />
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="17" cy="20" r="1.5" />
        </svg>
      ),
    },
    {
      path: "/tarefas",
      label: "Tarefas",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 6h14" />
          <path d="M5 12h14" />
          <path d="M5 18h10" />
        </svg>
      ),
    },
    {
      path: "/admin",
      label: "Gestão",
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
          <path d="M9.5 12.5l2 2 3.5-4" />
        </svg>
      ),
    },
  ];

  if(user) tabs.splice(3,0,{path:'/alimentacao',label:'Alimentação'},{path:'/avisos',label:'Lembretes'});
  const role = normalizeRole(user?.role);
  if (role === ROLE_FUNCIONARIO && user?.grupoId) tabs.push({ path: '/meus-comprovantes', label: 'Comprovantes' });
  if (cuidadosDisponiveis && (role === ROLE_ADMIN || role === ROLE_FUNCIONARIO)) {
    tabs.splice(3, 0, { path: '/lembretes', label: 'Cuidados', icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 8H3c0-1 3-1 3-8" /><path d="M10 21h4" /></svg> });
  }
  const tabsVisiveis = role === ROLE_FUNCIONARIO
    ? tabs.filter((tab) => tab.path === "/tarefas" || tab.path === "/ponto" || tab.path === '/alimentacao' || tab.path === "/lista-compras" || tab.path === '/avisos' || tab.path === '/lembretes' || tab.path === '/meus-comprovantes')
    : role === ROLE_ADMIN
      ? tabs
      : tabs.filter((tab) => tab.path !== "/ponto" && (tab.path !== '/admin' || !user || canConsultSystem(user)));

  const autorizadas=[...(user?[{path:'/inicio',label:'Início'}]:[]),...tabsVisiveis.filter(tab=>{const m={'/ponto':'ponto','/tarefas':'tarefas','/lista-compras':'compras','/alimentacao':'alimentacao','/avisos':'avisos','/lembretes':'cuidados'}[tab.path];return !user||!m||modulos.permiteModulo(user,m);})];
  const principais=(user?['/inicio','/ponto','/tarefas']:['/ponto','/lista-compras','/tarefas','/avisos']).flatMap(path=>autorizadas.filter(tab=>tab.path===path));
  const adicionais=autorizadas.filter(tab=>!principais.includes(tab));
  const ativa=tab=>activePath===tab.path||tab.path==='/lista-compras'&&activePath?.startsWith('/lista-compras/')||tab.path==='/admin'&&activePath?.startsWith('/admin/');
  const adicionalAtiva=adicionais.find(ativa);
  const renderTab=(tab,prefixo)=> <button key={prefixo+tab.path} type="button"
    className={`nav-item ${tab.path==='/avisos'&&novos>0?'nav-avisos-novos':''} ${ativa(tab)?'active':''}`}
    aria-label={tab.path==='/avisos'&&novos>0?`Lembretes, ${novos} novos`:undefined}
    aria-current={ativa(tab)?'page':undefined}
    onClick={()=>{setMaisAberto(false);if(prefixo==='mais')maisRef.current?.focus();onNavigate?.(tab.path);}}>
    <span className="nav-icon"><Icon name={{'/inicio':'home','/ponto':'clock','/alimentacao':'meal','/lista-compras':'cart','/tarefas':'tasks','/avisos':'bell','/lembretes':'care','/admin':'chart','/meus-comprovantes':'file'}[tab.path]}/></span>
    <span className="nav-label">{tab.label}</span>{tab.path==='/avisos'&&novos>0&&<span className="nav-avisos-badge" role="status">{novos>99?'99+':novos}<span className="sr-only"> novos lembretes</span></span>}
  </button>;
  return (
    <nav ref={navRef} className={`bottom-nav ${themeClass}`} aria-label="Navegação principal">
      <div className="sidebar-identidade"><BrandMark/><SessionIdentity user={user} sidebar/></div>
      <div className="nav-wide">{autorizadas.map(tab=>renderTab(tab,'wide'))}</div>
      <div className="nav-compact">{principais.map(tab=>renderTab(tab,'compact'))}
        {adicionais.length>0&&<button ref={maisRef} type="button" className={`nav-item nav-mais ${adicionalAtiva?'active':''}`} aria-expanded={maisAberto} aria-controls={painelId} aria-label={adicionalAtiva?`Mais, módulo ativo: ${adicionalAtiva.label}`:'Mais módulos'} onClick={()=>setMaisAberto(v=>!v)}><span className="nav-icon"><Icon name="more"/></span><span className="nav-label">Mais</span></button>}
      </div>
      {maisAberto&&<div ref={painelRef} id={painelId} className="nav-more-panel" role="region" aria-label="Mais módulos"><div className="nav-more-topo"><strong>Mais módulos</strong><button type="button" className="nav-more-fechar" onClick={()=>{setMaisAberto(false);maisRef.current?.focus();}}>Fechar</button></div><div className="nav-more-itens">{adicionais.map(tab=>renderTab(tab,'mais'))}</div></div>}
    </nav>
  );
}
