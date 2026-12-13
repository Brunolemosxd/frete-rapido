/* Gera as imagens da aba "❓ Como usar" (lojas/ajuda/*.jpg) com o Firebase de mentira: node lojas/_teste/gerar-ajuda.js */
const fs=require('fs'),path=require('path');const RAIZ=path.resolve(__dirname,'..'),FAKE=fs.readFileSync(path.join(__dirname,'fakefb-lojas.js'),'utf8');
const OUT=path.join(RAIZ,'ajuda');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const er=[];
 const abrir=async(arq='index.html',q='dono')=>{const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme:'light'});p.on('pageerror',e=>er.push(arq+': '+e.message));p.on('dialog',d=>d.accept());
  await p.route(/^https?:/,r=>{const u=r.request().url();if(u.endsWith('firestore-compat.js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.includes('gstatic'))return r.fulfill({body:'',contentType:'text/javascript'});return r.abort()});
  await p.addInitScript(q=>{window.__quem=q;try{localStorage.setItem('freterapido_tema','light');localStorage.setItem('lojas_ajuda_vista','1')}catch{}},q);
  await p.goto('file://'+path.join(RAIZ,arq));await p.waitForTimeout(900);return p};
 // marca: [[seletor, número], ...] → contorno vermelho + bolinha amarela numerada; foto recortada em volta
 const foto=async(p,nome,marcas,{pad=26,altMin=330}={})=>{
  await p.evaluate(([ms])=>{document.querySelectorAll('.__mk').forEach(x=>x.remove());
   const el0=document.querySelector(ms[0][0]);el0&&el0.scrollIntoView({block:'center'});},[marcas]);
  await p.waitForTimeout(250);
  const box=await p.evaluate(([ms])=>{let t=1e9,bt=-1e9;
   for(const [s,n] of ms){const el=document.querySelector(s);if(!el)continue;const r=el.getBoundingClientRect();t=Math.min(t,r.top);bt=Math.max(bt,r.bottom);
    const o=document.createElement('div');o.className='__mk';Object.assign(o.style,{position:'fixed',left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px',border:'3px solid #e0262b',borderRadius:'12px',zIndex:99998,pointerEvents:'none',boxShadow:'0 0 0 3px rgba(255,255,255,.8)'});document.body.appendChild(o);
    const c=document.createElement('div');c.className='__mk';c.textContent=n;Object.assign(c.style,{position:'fixed',left:Math.max(2,r.left-14)+'px',top:Math.max(2,r.top-14)+'px',width:'28px',height:'28px',borderRadius:'50%',background:'#f4c430',color:'#000',font:'900 16px/28px system-ui',textAlign:'center',border:'2px solid #e0262b',zIndex:99999,pointerEvents:'none'});document.body.appendChild(c)}
   return {t,bt}},[marcas]);
  let y=Math.max(0,box.t-pad),h=Math.min(844,box.bt+pad)-y;if(h<altMin){y=Math.max(0,Math.min(y-(altMin-h)/2,844-altMin));h=Math.min(altMin,844-y)}
  await p.screenshot({path:path.join(OUT,nome+'.jpg'),type:'jpeg',quality:78,clip:{x:0,y,width:390,height:h}});
  await p.evaluate(()=>document.querySelectorAll('.__mk').forEach(x=>x.remove()))};
 const abrirSec=(p,k)=>p.evaluate(k=>{document.querySelectorAll('details.sec').forEach(d=>d.open=d.dataset.sec===k)},k);
 const aba=(p,t)=>p.click(`#bnav [data-nav="${({ajustes:"ajustes",pessoas:"equipe",acerto:"dinheiro"})[t]}"]`);

 // ---- painel ----
 let p=await abrir('painel.html');
 await aba(p,'ajustes');await abrirSec(p,'loja');await p.waitForTimeout(200);
 await foto(p,'loja',[['#gloja',1],['#gcond',2],['#gcarr',3],['#gprod',4],['#gsalvar',5]],{altMin:600});
 await abrirSec(p,'tabela');await p.waitForTimeout(200);
 await foto(p,'tabela',[['#tlista > *:first-child',1],['#tadd',2],['#tsalvar',3]]);
 await abrirSec(p,'msg');await p.waitForTimeout(200);await p.fill('#pixkey','(51) 99999-0000');
 await foto(p,'mensagem',[['#pixkey',1],['#mprev',2],['#msalvar',3]],{altMin:600});
 await abrirSec(p,'normas');await p.waitForTimeout(200);
 await foto(p,'normas',[['#ntexto',1],['#nsalvar',2]]);
 await aba(p,'pessoas');await p.waitForTimeout(200);
 await foto(p,'pessoas',[['#novaP',1],['#listaP > *:first-child',2]],{altMin:380});
 await p.click('#novaP');await p.waitForTimeout(300);await p.fill('#pe','joana.vendas@gmail.com');await p.fill('#pn','Joana');
 await p.click('#pprox');await p.waitForTimeout(150);await p.click('#pf [data-f="vendedor"]').catch(()=>{});await p.waitForTimeout(150);
 await p.evaluate(()=>{document.querySelectorAll('[data-pst]').forEach(d=>d.hidden=false);document.querySelectorAll('[data-pst="0"] .ajex,#presumo').forEach(d=>d.hidden=true);const s=document.querySelector('#psave');if(s)s.hidden=false});await p.waitForTimeout(150);
 await foto(p,'cadastro',[['#pe',1],['#pn',2],['#pf',3]],{altMin:520});
 await foto(p,'cadastro2',[['#pa',4],['#psave',5]],{altMin:420}).catch(e=>er.push('cadastro2 '+e.message));
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 await p.evaluate(()=>{const d=document.querySelector('#fncard');d.open=true});await p.waitForTimeout(200);
 await foto(p,'funcoes',[['#listaF > *:first-child',1],['#novaF',2]],{altMin:420});
 await aba(p,'acerto');await p.waitForTimeout(300);
 await foto(p,'acerto',[['#adia',1],['[data-apix]',2],['[data-acertar]',3]],{altMin:520});
 await p.close();

 // ---- mural ----
 p=await abrir('index.html');
 await foto(p,'mural',[['#avteste',1],['#uajuda',2],['#upainel',3],['#fab',4],['#ucarteira',5]],{pad:10,altMin:844});
 await p.click('#fab');await p.waitForTimeout(400);
 await foto(p,'form1',[['#fbtn',1],['#fprods',2]],{altMin:560});
 await p.fill('#fcli','Maria').catch(()=>{});await p.fill('#fsob','Pereira').catch(()=>{});await p.fill('#fone','51999991111').catch(()=>{});
 await foto(p,'form2',[['#fcli',3],['#fone',4],['#fbai',5],['#fend',6],['#fnum',7]],{altMin:600});
 await foto(p,'form3',[['#fdata',8],['#fpags',9],['#fsave',10]],{altMin:600}).catch(e=>er.push('form3 '+e.message));
 await p.close();p=await abrir('index.html');
 await foto(p,'cartao',[['.card[data-id="a"]',1]],{altMin:380});
 await p.evaluate(()=>{const f=document.querySelector('.card[data-id="a"] .face')||document.querySelector('.card[data-id="a"]');f.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:100,clientY:100}))});await p.waitForTimeout(800);await p.waitForTimeout(300);
 await foto(p,'menu',[['[data-carr]',1],['[data-a="entregue"]',2],['[data-a="problema"]',3],['[data-a="ontem"]',4]],{altMin:600});
 await p.close();
 p=await abrir('index.html','entregador');await p.click('#ucarteira');await p.waitForTimeout(400);
 await foto(p,'carteira',[['#carteira',1]],{altMin:600});await p.close();
 await b.close();console.log(fs.readdirSync(OUT).map(f=>f+' '+Math.round(fs.statSync(path.join(OUT,f)).size/1024)+'KB').join('\n'));if(er.length)console.log('PROBLEMAS:\n'+er.join('\n'))})();
