/* Teste da VERSÃO PARA LOJAS sem internet: node lojas/_teste/testar-lojas.js [pasta-das-fotos] */
const fs=require('fs'),path=require('path');const RAIZ=path.resolve(__dirname,'..'),FAKE=fs.readFileSync(path.join(__dirname,'fakefb-lojas.js'),'utf8');
const OUT=process.argv[2]||require('os').tmpdir();fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const prob=[];
 const abrir=async(q,arq='index.html',extra={})=>{const p=await b.newPage({viewport:{width:360,height:800}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
  await p.route(/^https?:/,r=>{const u=r.request().url();if(u.endsWith('firestore-compat.js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.includes('gstatic'))return r.fulfill({body:'',contentType:'text/javascript'});return r.abort()});
  await p.addInitScript(([q,x])=>{window.__quem=q;window.__extra=x},[q,extra]);await p.goto('file://'+path.join(RAIZ,arq));await p.waitForTimeout(1000);p.__er=er;return p};
 const txt=async(p,s)=>(await p.textContent(s).catch(()=>'')||'').replace(/\s+/g,' ').trim();
 const fim=async(p,nome)=>{await p.screenshot({path:path.join(OUT,nome+'.png'),fullPage:false});const [sw,w]=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(sw>w+1)prob.push(nome+': passa da largura');p.__er.forEach(e=>prob.push(nome+': '+e));await p.close()};
 // 1) dono em teste
 let p=await abrir('dono');console.log('dono → app visível:',await p.isVisible('#app'),'| loja:',await txt(p,'#lojanome'),'| aviso:',await txt(p,'#avteste'),'| cartões:',await p.$$eval('.card[data-id]',l=>l.length));
 await p.click('#unormas');await p.waitForTimeout(200);console.log('   normas:',(await txt(p,'.sheet')).slice(0,90));await fim(p,'l-dono');
 // 2) vendedora
 p=await abrir('vendedor');console.log('vendedora → app:',await p.isVisible('#app'),'| painel escondido:',await p.isHidden('#upainel'),'| aviso teste escondido:',await p.isHidden('#avteste'));await fim(p,'l-vendedor');
 // 3) sem loja → cria
 p=await abrir('novo');console.log('novo → tela criar:',await p.isVisible('#lcriar'));
 await p.fill('#lcnome','Loja do Pedro');await p.fill('#lccidade','Capão');await p.click('#lcbtn');await p.waitForTimeout(1200);
 const st=await p.evaluate(()=>{const s=window.__store;const m=s.membros['novo@gmail.com'];return {m,l:m&&s.lojas[m.lojaId]}});
 console.log('   criou:',JSON.stringify({lojaId:st.m&&st.m.lojaId,dono:st.l&&st.l.dono,plano:st.l&&st.l.plano}),'| app:',await p.isVisible('#app'),'| aviso:',await txt(p,'#avteste'));
 await fim(p,'l-novo');
 // 4) vencida
 p=await abrir('vencida');console.log('vencida → bloqueio:',await p.isVisible('#lvencida'),'|',(await txt(p,'#lvencida')).slice(0,80),'| app escondido:',await p.isHidden('#app'));await fim(p,'l-vencida');
 // 5) painel do dono: cadastrar pessoa liga membros
 p=await abrir('dono','painel.html');console.log('painel dono → app:',await p.isVisible('#app'),'| loja:',await txt(p,'#plojanome'));
 await p.click('#bnav [data-nav="equipe"]');await p.waitForTimeout(200);await p.click('#novaP');await p.waitForTimeout(200);await p.fill('#pe','joana@gmail.com');await p.fill('#pn','Joana');for(let k=0;k<3&&await p.isHidden('#psave');k++){await p.click('#pprox');await p.waitForTimeout(150)}await p.click('#psave');await p.waitForTimeout(500);
 console.log('   membros joana:',JSON.stringify(await p.evaluate(()=>window.__store.membros['joana@gmail.com'])),'| usuario:',await p.evaluate(()=>!!window.__store['lojas/L1/usuarios']['joana@gmail.com']));
 await p.click('#bnav [data-nav="ajustes"]');await p.waitForTimeout(300);await p.click('details[data-sec="normas"]>summary');await p.fill('#ntexto','# Teste\nRegra 1');await p.click('#nsalvar');await p.waitForTimeout(300);
 console.log('   normas salvas:',JSON.stringify(await p.evaluate(()=>window.__store['lojas/L1/config'].normas.texto)),'| avisos escondidos:',await p.isHidden('details[data-sec="tg"]'));await fim(p,'l-painel');
 // 5b) passo a passo (aba Como usar)
 p=await abrir('dono','painel.html');console.log('ajuda → boas-vindas:',await p.isVisible('#bemvindo'));await fim(p,'l-ajuda-bv');
 p=await abrir('dono','painel.html');await p.click('#bvabrir');console.log('   aba ajuda:',await p.isVisible('#t-ajuda'),'| blocos:',await p.locator('#t-ajuda details.sec').count(),'| 1º aberto:',await p.evaluate(()=>document.querySelector('[data-sec=aj-prim]').open));await fim(p,'l-ajuda');
 p=await abrir('dono','painel.html');await p.click('#bvfechar');await p.reload();await p.waitForTimeout(800);console.log('   "Já sei usar" some depois:',await p.isHidden('#bemvindo'));await fim(p,'l-ajuda-fechado');
 p=await abrir('dono','painel.html#ajuda');console.log('   painel.html#ajuda abre a ajuda:',await p.isVisible('#t-ajuda'));await fim(p,'l-ajuda-hash');
 p=await abrir('dono');console.log('   mural dono → botão Como usar:',await p.isVisible('#uajuda'));await fim(p,'l-ajuda-mural');
 // 6) vendedora não entra no painel
 p=await abrir('vendedor','painel.html');console.log('painel vendedora → bloqueado:',(await txt(p,'#loginMsg')).slice(0,60));await fim(p,'l-painel-vend');
 // 7) superadmin
 p=await abrir('bruno','admin.html');console.log('admin → kpis:',await txt(p,'#kpis'));
 await p.click('[data-mais="365"][data-id="L2"]');await p.waitForTimeout(400);
 console.log('   L2 liberada até:',new Date(await p.evaluate(()=>window.__store.lojas.L2.pagoAte)).toLocaleDateString('pt-BR'),'| plano:',await p.evaluate(()=>window.__store.lojas.L2.plano));await fim(p,'l-admin');
 p=await abrir('dono','admin.html');console.log('admin p/ dono de loja →',await txt(p,'#msg'));await fim(p,'l-admin-dono');
 await b.close();console.log(prob.length?'\nPROBLEMAS:\n- '+prob.join('\n- '):'\nTudo certo na versão para lojas.');process.exit(prob.length?1:0)})();
