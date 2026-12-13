/* Fotos da Play Store do Mural de Fretes PARA LOJAS (1080x1920) com o Firebase de mentira: node lojas/_teste/gerar-fotos-play.js
   Saem em _playstore/imagens/. Não usa nada do mural da loja do Bruno. */
const fs=require('fs'),path=require('path');const RAIZ=path.resolve(__dirname,'..'),FAKE=fs.readFileSync(path.join(__dirname,'fakefb-lojas.js'),'utf8');
const OUT=path.resolve(RAIZ,'../_playstore/imagens');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const er=[];
 const abrir=async(arq,q)=>{const p=await b.newPage({viewport:{width:360,height:640},deviceScaleFactor:3,colorScheme:'light'});p.on('pageerror',e=>er.push(arq+': '+e.message));p.on('dialog',d=>d.accept());
  await p.route(/^https?:/,r=>{const u=r.request().url();if(u.endsWith('firestore-compat.js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.includes('gstatic'))return r.fulfill({body:'',contentType:'text/javascript'});return r.abort()});
  await p.addInitScript(q=>{window.__quem=q;try{localStorage.setItem('freterapido_tema','light');localStorage.setItem('lojas_ajuda_vista','1')}catch{}},q);
  await p.goto('file://'+path.join(RAIZ,arq));await p.waitForTimeout(1000);
  await p.evaluate(()=>{const a=document.querySelector('#avteste');if(a)a.hidden=true});return p};
 const tirar=(p,n)=>p.screenshot({path:path.join(OUT,n)});
 let p=await abrir('index.html','dono');await tirar(p,'tela-1-mural.png');
 await p.evaluate(()=>window.scrollBy(0,380));await p.waitForTimeout(200);await tirar(p,'tela-2-cartoes.png');
 await p.evaluate(()=>window.scrollTo(0,0));await p.click('.card[data-id="a"] .who').catch(e=>er.push('detalhe '+e.message));await p.waitForTimeout(500);await p.evaluate(()=>{const s=[...document.querySelectorAll('*')].find(x=>x.scrollHeight>x.clientHeight+50&&getComputedStyle(x).overflowY.match(/auto|scroll/)&&x.textContent.includes('Voltar para o mural'));if(s)s.scrollTop=340});await p.waitForTimeout(200);await tirar(p,'tela-3-detalhe.png');await p.close();
 p=await abrir('index.html','vendedor');await p.click('#fab');await p.waitForTimeout(500);await tirar(p,'tela-4-nova-entrega.png');await p.close();
 p=await abrir('painel.html','dono');await tirar(p,'tela-5-painel.png');
 await p.click('#bnav [data-nav="dinheiro"]');await p.waitForTimeout(500);await tirar(p,'tela-6-acerto.png');await p.close();
 await b.close();if(er.length){console.log('ERROS:\n'+er.join('\n'));process.exit(1)}console.log('Fotos prontas em',OUT)})();
