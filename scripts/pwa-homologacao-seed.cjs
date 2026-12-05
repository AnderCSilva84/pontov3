// Exclusivo de emuladores locais. Não aceita projeto, host ou credenciais remotos.
const assert=require('node:assert/strict');
const admin=require('../functions/node_modules/firebase-admin');
async function main(){
  assert.equal(process.env.GCLOUD_PROJECT,'demo-ap1303');
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8877');
  assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9098');
  const {getDefaultPermissionsForRole}=await import('../src/utils/roles.js');
  const app=admin.initializeApp({projectId:'demo-ap1303'}),db=app.firestore(),auth=app.auth();
  try{
    const grupoId='pwa02_ficticio',base=`grupos/${grupoId}`,grupo=await db.doc(base).get();
    assert.ok(!grupo.exists||grupo.data().fixturePwa02===true,'Grupo existente não reconhecido como fixture');
    const hoje=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza'}).format(new Date());
    const mes=hoje.slice(0,7),agora=admin.firestore.FieldValue.serverTimestamp();
    const docs={
      [base]:{nome:'PWA02 — GRUPO FICTÍCIO LOCAL',titularUid:'pwa02_admin',ativo:true,schemaVersion:1,fixturePwa02:true,assinaturasAtivas:false,criadoEm:agora},
      [`${base}/funcionarios/pwa02_funcionario`]:{nome:'Pessoa Fictícia',ativo:true,salarioBase:2000,cargaSegSexMin:480,cargaSabadoMin:0,locaisPermitidos:[]},
      [`${base}/escritorioConfiguracoes/empregador`]:{nome:'Empregador Fictício PWA02',documento:'Documento fictício',endereco:'Endereço fictício local'},
      [`${base}/tarefas/exemplo`]:{titulo:'Conferir materiais fictícios',dataAgendada:hoje,turno:'manha',horario:'10:00',concluida:false,criadoPor:'pwa02_admin',criadoEm:agora},
      [`${base}/pessoasCuidados/exemplo`]:{nome:'Pessoa Fictícia',tipo:'adulto',destinatarios:'todos',ativo:true,versao:1},
      [`${base}/lembretes/exemplo`]:{titulo:'Oferecer água — fictício',tipo:'cuidado',cuidadoId:'exemplo',nomeCuidado:'Pessoa Fictícia',destinatarioCuidado:'adulto',usuarioId:'pwa02_funcionario',destinatarios:'todos',ativo:true,dataInicio:hoje,repeticao:'dias',horario:'09:00',horarios:['09:00'],diasSemana:[0,1,2,3,4,5,6],criadoPor:'pwa02_admin',proximoDisparoEm:null,criadoEm:agora},
      [`${base}/financeiro/adiantamento200`]:{funcionarioId:'pwa02_funcionario',funcionarioNome:'Pessoa Fictícia',tipo:'adiantamento',valor:200,valorLiquido:200,dataPagamento:hoje,competenciaMes:mes,descricao:'Adiantamento fictício R$200',parcelamento:{versao:1,quantidade:1,primeiraCompetencia:mes,intervaloMeses:1},criadoPor:'pwa02_admin',criadoEm:agora}
    };
    for(const role of ['admin','funcionario']){
      const uid=`pwa02_${role}`,email=`pwa02-${role}@example.test`;
      let user=await auth.getUser(uid).catch(e=>{if(e.code==='auth/user-not-found')return null;throw e;});
      assert.ok(!user||user.email===email);
      if(!user)user=await auth.createUser({uid,email,password:'Pwa02-Ficticio-2026!',displayName:`PWA02 ${role} fictício`});
      docs[`vinculosUsuarios/${uid}`]={grupoId,ativo:true};
      docs[`${base}/users/${uid}`]={nome:`PWA02 ${role} fictício`,email,role,ativo:true,funcionarioId:role==='funcionario'?uid:null,permissions:getDefaultPermissionsForRole(role),babaCuidadora:true,lembretesHabilitados:true};
    }
    for(const [path,data]of Object.entries(docs)){
      const ref=db.doc(path);if(!(await ref.get()).exists)await ref.create(data);
    }
    console.log('Fixture PWA02 pronta somente em demo-ap1303 / emuladores locais.');
  }finally{await app.delete();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
