/* Firebase de mentira da VERSÃO PARA LOJAS (pasta lojas/). Entra no lugar do firebase-firestore-compat.js.
   window.__quem = 'dono' | 'vendedor' | 'entregador' | 'novo' (sem loja) | 'vencida' (dono de loja vencida) | 'bruno' (superadmin)
   window.__extra = { 'lojas/L1/entregas': {id:{...}}, ... }  ·  depois de abrir: window.__store */
(function(){
window.__teste=true;
const dia=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hoje=dia(0),agora=Date.now(),D=864e5;
const thumb='data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="#bbb"/></svg>');
const E=o=>({data:hoje,status:'pendente',criadoEm:agora-3600e3,criadoPorNome:'Ana',criadoPorUid:'u-ana',thumb,turno:'qualquer',obs:'',postits:[],contatos:[],fotosExtras:0,...o});
const store={
 lojas:{L1:{nome:'Móveis Silva',cidade:'Osório',dono:'dono@gmail.com',donoNome:'Carlos Silva',criadaEm:agora-25*D,pagoAte:null,plano:'teste'},
        L2:{nome:'Eletro Centro',cidade:'Tramandaí',dono:'vencida@gmail.com',donoNome:'Paula',criadaEm:agora-40*D,pagoAte:null,plano:'teste'},
        L3:{nome:'Casa & Lar',cidade:'Torres',dono:'pago@gmail.com',donoNome:'Rui',criadaEm:agora-90*D,pagoAte:agora+200*D,plano:'anual'}},
 membros:{'dono@gmail.com':{lojaId:'L1',dono:true},'ana@gmail.com':{lojaId:'L1'},'tiago@gmail.com':{lojaId:'L1'},'jonas@gmail.com':{lojaId:'L1'},'vencida@gmail.com':{lojaId:'L2',dono:true},'pago@gmail.com':{lojaId:'L3',dono:true}},
 'lojas/L1/usuarios':{
   'ana@gmail.com':{nome:'Ana Souza',ativo:true,funcao:'vendedor',naLista:true,perms:{lancar:true,editarTodas:false,apagar:false,marcar:false,verValores:true,pasta:true}},
   'jonas@gmail.com':{nome:'Jonas',ativo:true,funcao:'gerente',naLista:true,perms:{lancar:true,editarTodas:true,apagar:false,marcar:true,verValores:true,pasta:true}},
   'tiago@gmail.com':{nome:'Tiago',ativo:true,funcao:'entregador',naLista:false,perms:{lancar:false,editarTodas:false,apagar:false,marcar:true,verValores:false,pasta:false}}},
 'lojas/L1/config':{geral:{loja:'Móveis Silva',carregadores:['Tiago','Carlos'],condominio:100},
   fretes:{lista:[{nome:'Centro',valor:60,dir:'centro'},{nome:'Praia',valor:80,dir:'norte'},{nome:'Bairro Novo',valor:70,dir:'sul'}]},
   normas:{texto:'# Entrega por escada\nCobramos R$ 15 por andar.\n# Embalagens\nNão levamos as embalagens.'}},
 'lojas/L1/entregas':{
   a:E({cliente:'Maria Pereira',bairro:'Centro',rua:'Rua das Flores',numero:'120',endereco:'Rua das Flores, 120',fone:'(51) 99999-1111',frete:60,freteTabela:60,freteBase:60,pagamento:'entrega',itens:[{nome:'Geladeira',local:'deposito',qtd:1}],notasDeposito:1}),
   b:E({cliente:'João Lima',bairro:'Praia',rua:'Av. Beira Mar',numero:'45',endereco:'Av. Beira Mar, 45',fone:'(51) 98888-2222',frete:80,freteTabela:80,freteBase:80,pagamento:'pix',fretePago:true,itens:[{nome:'Sofá',local:'loja',qtd:1}],notasLoja:1,carregadoPor:'Tiago'}),
   c:E({cliente:'Rosa Alves',bairro:'Bairro Novo',rua:'Rua B',numero:'9',endereco:'Rua B, 9',fone:'(51) 97777-3333',frete:70,freteTabela:70,freteBase:70,pagamento:'entrega',status:'entregue',carregadoPor:'Tiago',itens:[{nome:'Fogão',local:'deposito',qtd:1}],notasDeposito:1})},
 'lojas/L2/entregas':{x:E({cliente:'Cliente da L2',bairro:'Centro',endereco:'Rua X, 1',fone:'51911112222'})},
};
for(const [c,docs] of Object.entries(window.__extra||{}))store[c]={...(store[c]||{}),...docs};
window.__store=store;
const pegar=(o,k)=>k.split('.').reduce((a,p)=>a==null?a:a[p],o);
const listeners=[];
const notify=()=>setTimeout(()=>listeners.forEach(l=>l()),0);
const snap=(c,id)=>({id,exists:!!(store[c]||{})[id],data:()=>store[c][id],ref:docRef(c,id)});
const cmp={'==':(a,b)=>a===b,'!=':(a,b)=>a!==b,'>=':(a,b)=>a>=b,'<=':(a,b)=>a<=b,'<':(a,b)=>a!=null&&a<b,'>':(a,b)=>a>b};
function query(c,f){
  const run=()=>Object.keys(store[c]||{}).map(id=>snap(c,id)).filter(d=>f.every(([k,op,v])=>cmp[op](pegar(d.data(),k),v)));
  const res=()=>{const d=run();return {docs:d,size:d.length,empty:!d.length,docChanges:()=>d,forEach:fn=>d.forEach(fn)}};
  return {where:(k,op,v)=>query(c,[...f,[k,op,v]]),orderBy:()=>query(c,f),limit:()=>query(c,f),get:async()=>res(),doc:id=>docRef(c,id||('n'+Math.random().toString(36).slice(2))),
    onSnapshot(cb){const l=()=>cb(res());listeners.push(l);setTimeout(l,0);return()=>{const i=listeners.indexOf(l);if(i>=0)listeners.splice(i,1)}}};
}
const INC=Symbol('inc'),TS=Symbol('ts');
function aplicar(old,d){const o={...(old||{})};for(const [k,v] of Object.entries(d))o[k]=v&&v[INC]!==undefined?(Number(o[k])||0)+v[INC]:v&&v[TS]?Date.now():v;return o}
function docRef(c,id){return {id,collection:n=>query(c+'/'+id+'/'+n,[]),get:async()=>snap(c,id),
  set:async(d,o)=>{store[c]=store[c]||{};store[c][id]=aplicar(o&&o.merge?store[c][id]:{},d);notify()},
  update:async d=>{if(!store[c]||!store[c][id])throw Object.assign(new Error('not-found'),{code:'not-found'});store[c][id]=aplicar(store[c][id],d);notify()},
  delete:async()=>{if(store[c])delete store[c][id];notify()},
  onSnapshot(cb){const l=()=>cb(snap(c,id));listeners.push(l);setTimeout(l,0);return()=>{}},_c:c}}
const QUEM={dono:['u-dono','dono@gmail.com','Carlos Silva'],vendedor:['u-ana','ana@gmail.com','Ana Souza'],entregador:['u-tiago','tiago@gmail.com','Tiago'],gerente:['u-jonas','jonas@gmail.com','Jonas'],
  novo:['u-novo','novo@gmail.com','Pedro Novo'],vencida:['u-venc','vencida@gmail.com','Paula'],bruno:['u-bruno','brunolemosxd@gmail.com','Bruno Lemos']};
const q=QUEM[window.__quem||'dono'],user={uid:q[0],email:q[1],emailVerified:true,displayName:q[2]};
const auth={currentUser:user,onAuthStateChanged(cb){setTimeout(()=>cb(user),0)},signOut:async()=>{},signInWithPopup:async()=>({user}),
  isSignInWithEmailLink:()=>false,sendSignInLinkToEmail:async()=>{}};
const fs=()=>({collection:c=>query(c,[]),batch(){const ops=[];return {set:(ref,d,o)=>ops.push(()=>ref.set(d,o)),update:(ref,d)=>ops.push(()=>ref.update(d)),delete:ref=>ops.push(()=>ref.delete()),commit:async()=>{for(const f of ops)await f()}}}});
window.firebase={initializeApp(){},
  auth:Object.assign(()=>auth,{GoogleAuthProvider:function(){this.setCustomParameters=()=>{}}}),
  firestore:Object.assign(fs,{FieldValue:{increment:n=>({[INC]:n}),serverTimestamp:()=>({[TS]:1})},Timestamp:{fromDate:d=>d.getTime()}})};
})();
