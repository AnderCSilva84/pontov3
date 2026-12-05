import {Input,Select} from './ui';
export default function GestaoFiltrosUsuarios({buscaUsuario,setBuscaUsuario,filtroPerfil,setFiltroPerfil,perfis}) {
  return <div id="usuarios-cadastrados-conteudo" className="ui-user-filtros gestao-filtros">
    <Input label="Buscar usuários nesta página" type="search" value={buscaUsuario} onChange={e=>setBuscaUsuario(e.target.value)}/>
    <Select label="Filtrar perfil" value={filtroPerfil} onChange={e=>setFiltroPerfil(e.target.value)}><option value="">Todos</option>{Object.entries(perfis).map(([id,nome])=><option key={id} value={id}>{nome}</option>)}</Select>
  </div>;
}
