export * from './relatorios-fixture.mjs';
export {onSnapshot} from './ponto-fixture.mjs';
import catalogo from '../../functions/assinaturas-planos.json';
const params=()=>typeof window==='undefined'?new URLSearchParams():new URLSearchParams(window.location.search);
const estado=()=>params().get('estado')||'conteudo';
export const ambiente={destino:'fixture-local'};
async function bloqueado(){if(estado()==='carregando')return new Promise(()=>{});throw Error('Prévia fictícia: autenticação, cadastro e pagamentos reais bloqueados.');}
export const login=bloqueado,cadastrarTitular=bloqueado;
export function observarCadastroTitular(next){queueMicrotask(()=>next({autenticada:estado()==='retomar',rascunho:estado()==='retomar'?{uid:'fixture',nome:'Alex Exemplo',nomeGrupo:'Grupo Exemplo'}:null}));return()=>{};}
export async function consultarAssinatura(){if(estado()==='carregando')return new Promise(()=>{});if(estado()==='erro')throw Error('Erro simulado.');const plano=params().get('plano')||'prata';return {modo:'ativo',assinatura:{plano,direitos:{nome:catalogo.planos[plano]?.nome||'Prata'},validoAte:Date.parse('2026-12-31T23:59:59-03:00')},homologacaoPlayDisponivel:estado()==='qa',inicioCompraPlayDisponivel:estado()==='qa'};}
export const playBillingDisponivel=()=>params().get('android')==='1';
// A prévia mantém o checkout indisponível e nunca chama serviços externos.
export const contratacaoWebPermitida=()=>!playBillingDisponivel();
export const consultarCheckoutWeb=async()=>({estado:'indisponivel',elegivel:false,habilitado:false});
export const iniciarCheckoutWeb=bloqueado;
export const observarGoogle=()=>()=>{};
export const googleOcupado=()=>false;
export const entrarGoogle=bloqueado;
const loja=()=>({produtos:Object.entries(catalogo.planos).filter(([id])=>id!=='free').map(([id,p])=>({produtoId:`ta_no_ponto_${id}`,ofertas:[{planoBase:'mensal',preco:(p.precoCentavos/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}]}))});
export function abrirSessaoPlayBilling(){return {consultarProdutos:async()=>estado()==='sem-oferta'?{produtos:[]}:loja(),encerrar:async()=>{}};}
export function abrirFluxoCompraTestePlay(_user,next){return {carregar:async()=>next({ocupado:false,nativo:true,loja:loja(),mensagem:'Prévia fictícia: pagamentos bloqueados.'}),consultar:bloqueado,comprar:bloqueado,encerrar:async()=>{}};}

export async function recuperarSenha(){if(estado()==="sucesso")return "Simulação local: instruções de recuperação apresentadas, sem envio de email.";return bloqueado();}
