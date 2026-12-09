/* Grava o vídeo de demonstração (Firebase de mentira): node lojas/_teste/gravar-video.js <pasta-saida> */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const RAIZ=path.resolve(__dirname,'..'),FAKE=fs.readFileSync(path.join(__dirname,'fakefb-lojas.js'),'utf8');
const OUT=path.resolve(process.argv[2]||'video');fs.mkdirSync(OUT,{recursive:true});const W=390,H=844;
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();let store={};const partes=[];const er=[];
 const cena=async(nome,quem,arq,fn)=>{
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,recordVideo:{dir:OUT,size:{width:W,height:H}},colorScheme:'light'});
  const p=await ctx.newPage();p.on('pageerror',e=>er.push(nome+': '+e.message));p.on('dialog',d=>d.accept());
  await p.route(/^https?:/,r=>{const u=r.request().url();if(u.endsWith('firestore-compat.js'))return r.fulfill({body:FAKE,contentType:'text/javascript'});if(u.includes('gstatic'))return r.fulfill({body:'',contentType:'text/javascript'});return r.abort()});
  await p.addInitScript(([q,x])=>{window.__quem=q;window.__extra=x;try{localStorage.setItem('freterapido_tema','light');localStorage.setItem('lojas_ajuda_vista','1')}catch{}},[quem,store]);
  if(arq)await p.goto('file://'+path.join(RAIZ,arq));await p.waitForTimeout(1200);
  try{await fn(p)}catch(e){await p.screenshot({path:path.join(OUT,'falhou-'+nome+'.png')});console.log('ERROS:',er,JSON.stringify(store).slice(0,0));throw e}
  if(arq)store=await p.evaluate(()=>JSON.parse(JSON.stringify(window.__store)));
  const v=p.video();await ctx.close();const f=path.join(OUT,nome+'.webm');fs.renameSync(await v.path(),f);partes.push(f)};
 // legenda no alto da tela
 const leg=(p,t,ms=2600)=>p.evaluate(([t])=>{let d=document.getElementById('__leg');if(!d){d=document.createElement('div');d.id='__leg';Object.assign(d.style,{position:'fixed',left:'10px',right:'10px',bottom:'96px',zIndex:2147483647,background:'rgba(11,28,44,.93)',color:'#fff',font:'700 19px/1.35 system-ui',padding:'12px 14px',borderRadius:'14px',boxShadow:'0 6px 20px rgba(0,0,0,.35)',borderLeft:'6px solid #f4c430',pointerEvents:'none',transition:'opacity .25s'});document.body.appendChild(d)}d.innerHTML=t;d.style.opacity=1},[t]).then(()=>p.waitForTimeout(ms));
 const semLeg=p=>p.evaluate(()=>{const d=document.getElementById('__leg');if(d)d.style.opacity=0});
 // círculo mostrando o toque
 const ponto=async(p,loc,cor='#f4c430')=>{await loc.scrollIntoViewIfNeeded();const r=await loc.boundingBox();
  await p.evaluate(([x,y,cor])=>{const c=document.createElement('div');Object.assign(c.style,{position:'fixed',left:x-24+'px',top:y-24+'px',width:'48px',height:'48px',borderRadius:'50%',background:cor+'88',border:'3px solid '+cor,zIndex:2147483646,pointerEvents:'none',transition:'transform .5s, opacity .5s'});document.body.appendChild(c);setTimeout(()=>{c.style.transform='scale(1.6)';c.style.opacity=0},350);setTimeout(()=>c.remove(),900)},[r.x+r.width/2,r.y+r.height/2,cor]);
  await p.waitForTimeout(450);return r};
 const tocar=async(p,sel,espera=700)=>{const l=typeof sel==='string'?p.locator(sel).first():sel;await ponto(p,l);await l.click();await p.waitForTimeout(espera)};
 const digitar=async(p,sel,t)=>{const l=p.locator(sel).first();await ponto(p,l);await l.click();await l.pressSequentially(t,{delay:70});await p.waitForTimeout(300)};
 const segurar=async(p,card)=>{await ponto(p,card,'#e0262b');await card.evaluate(c=>{const f=c.querySelector('.face')||c;const r=f.getBoundingClientRect();f.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+40}))});await p.waitForTimeout(800);await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup')));await p.waitForTimeout(500)};
 const titulo=(nome,emoji,t1,t2)=>cena(nome,'dono',null,async p=>{await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:#0b1c2c;font-family:system-ui;color:#fff;text-align:center"><div style="padding:24px"><div style="font-size:70px">${emoji}</div><div style="font:900 30px/1.2 system-ui;margin:14px 0 10px">${t1}</div><div style="font:500 20px/1.4 system-ui;color:#f4c430">${t2}</div></div></body>`);await p.waitForTimeout(3000)});
 const card=(p,txt)=>p.locator('.card',{hasText:txt}).first();

 await titulo('00','🚚','Mural de Fretes','Da venda até o acerto do dinheiro, tudo no celular');
 // 1) vendedora lança a entrega
 await titulo('01','🧾','1. A vendedora lança a entrega','Ana acabou de vender um sofá');
 await cena('02','vendedor','index.html',async p=>{
  await leg(p,'Este é o mural: todas as entregas do dia, ao vivo no celular de todos.');
  await leg(p,'Ana toca em <b>+ Nova entrega</b>.',1500);await semLeg(p);await tocar(p,'#fab',900);
  await leg(p,'Ela conta as notas e toca no produto que vai.',1800);await semLeg(p);
  await tocar(p,'#fnotas [data-n="notasLoja"][data-d="1"]',500);await tocar(p,'#fprods [data-p="Sofá"]',600);await tocar(p,'#fitens [data-i="0"][data-l="loja"]',700);
  await leg(p,'Agora os dados do cliente, como estão na nota.',1600);await semLeg(p);
  await digitar(p,'#fcli','Fernanda');await digitar(p,'#fsob','Costa');await digitar(p,'#fone','51988887777');
  await digitar(p,'#fbai','Pra');await tocar(p,'#fsugs [data-loc="Praia"]',800);
  await leg(p,'O valor do frete vem sozinho da tabela do bairro: <b>R$ 80</b>.',2200);await semLeg(p);
  await digitar(p,'#fend','Rua das Gaivotas');await digitar(p,'#fnum','300');
  await tocar(p,'#fpags [data-pag="entrega"]',700);
  await leg(p,'Escolhe como o cliente paga e toca em <b>Salvar</b>.',1800);await semLeg(p);await tocar(p,'#fsave',1500);
  await card(p,'Fernanda').scrollIntoViewIfNeeded();await leg(p,'Pronto! A entrega já apareceu no mural de toda a equipe.',3000)});
 // 2) freteiro
 await titulo('03','🚚','2. O freteiro faz a entrega','Tiago abre o mural no celular dele');
 await cena('04','entregador','index.html',async p=>{
  await leg(p,'Tiago <b>segura o dedo</b> na entrega para abrir o menu.',2000);await semLeg(p);
  await segurar(p,card(p,'Fernanda'));await leg(p,'Ele marca o nome dele em <b>Quem carregou</b>.',1600);await semLeg(p);await tocar(p,'[data-carr="Tiago"]',1200);
  await segurar(p,card(p,'Maria'));await tocar(p,'[data-carr="Tiago"]',1200);
  await p.evaluate(()=>scrollTo(0,0));await leg(p,'As entregas dele sobem para <b>Minhas entregas</b>, no alto.',2600);
  const c=card(p,'Fernanda');await c.scrollIntoViewIfNeeded();
  await leg(p,'No cartão tem o <b>WhatsApp</b> do cliente (mensagem pronta), o <b>Maps</b> e quanto cobrar.',3200);
  await ponto(p,c.locator('a[href*="wa.me"]').first(),'#25d366');await ponto(p,c.locator('a[href*="google"]').first(),'#1f5fae');await semLeg(p);
  await leg(p,'Entregou? Segura o dedo e toca em <b>✓ Entregue</b>.',1800);await semLeg(p);
  await segurar(p,card(p,'Fernanda'));await tocar(p,'[data-a="entregue"]',1200);
  await segurar(p,card(p,'Maria'));await tocar(p,'[data-a="entregue"]',1200);
  await leg(p,'Na <b>💼 Carteira</b> ele anota o que recebeu de cada cliente.',2000);await semLeg(p);
  await tocar(p,'#ucarteira',900);await tocar(p,'#carteira button:text-is("80")',400);await tocar(p,'#carteira button:has-text("Dinheiro")',900);
  await tocar(p,'#carteira button:text-is("70")',400);await tocar(p,'#carteira button:text-is("−10")',400);await tocar(p,'#carteira button:has-text("Pix")',900);
  await leg(p,'O total do dia fica somado para ele.',2600)});
 // 3) gerente
 await titulo('05','👀','3. O gerente acompanha','Jonas vê tudo o que está acontecendo');
 await cena('06','gerente','index.html',async p=>{
  await leg(p,'No alto, o gerente vê quantas estão <b>pendentes</b> e quantas já foram <b>entregues</b>.',3000);
  await ponto(p,p.locator('.pill.p-pend').first());await ponto(p,p.locator('.pill.p-ok').first());
  await p.mouse.wheel(0,500);await p.waitForTimeout(900);
  await leg(p,'Cada cartão mostra quem está levando: 🚚 Tiago.',2600);
  await p.mouse.wheel(0,900);await p.waitForTimeout(900);
  await leg(p,'As entregues descem para o fim, resumidas. Um toque abre de novo.',2600);await semLeg(p);
  const m=p.locator('.card.mini').first();if(await m.count()){await tocar(p,m,1500)}
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);
  await leg(p,'Ele também vê os outros dias: é só tocar na data.',1800);await semLeg(p);
  await tocar(p,'.day:nth-child(4)',1800);await leg(p,'Amanhã já tem entregas marcadas? Ele vê na hora.',2200);await semLeg(p);await tocar(p,'.day:nth-child(3)',1000);
  await leg(p,'Tudo ao vivo, sem precisar ligar para ninguém.',2600)});
 // 4) chefe faz o acerto
 await titulo('07','💵','4. O acerto do dinheiro','O chefe dos freteiros confere quanto cada um tem que repassar');
 await cena('08','dono','painel.html',async p=>{
  await leg(p,'No <b>Painel</b>, ele abre a aba <b>Acerto</b>.',1800);await semLeg(p);await tocar(p,'.tab[data-t="acerto"]',1400);
  await leg(p,'As entregas do dia aparecem separadas por freteiro, com o valor e como o cliente pagou.',3200);
  const m=p.locator('#acerto [data-apix]').first();
  await leg(p,'A Maria pagou no Pix na hora? Um toque troca <b>💵 Dinheiro</b> para <b>📲 Pix</b>.',2400);await semLeg(p);
  const l=p.locator('#acerto tr',{hasText:'Maria'}).locator('[data-apix]');await tocar(p,(await l.count())?l:m,1400);
  await ponto(p,p.locator('#acerto',{hasText:'Para receber'}).locator('text=Para receber dele').first());
  await leg(p,'O painel já soma: <b>Para receber dele</b> é o dinheiro que está com o Tiago.',3200);await semLeg(p);
  await leg(p,'Tiago entregou o dinheiro? Toque em <b>✓ Recebi</b>.',1800);await semLeg(p);await tocar(p,'[data-acertar]',1500);
  await leg(p,'Acerto feito ✔. Fica registrado com dia e hora.',3000)});
 await titulo('09','✅','Mural de Fretes','Vendedor lança · Freteiro entrega · Gerente acompanha · Chefe acerta<br><br>30 dias grátis');
 await b.close();if(er.length)console.log('ERROS:\n'+er.join('\n'));
 // junta tudo num mp4
 const lista=path.join(OUT,'lista.txt');const mp4s=[];
 for(const f of partes){const o=f.replace('.webm','.mp4');execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-vf','fps=30,scale=780:1688:flags=lanczos,format=yuv420p','-c:v','libx264','-crf','23','-preset','medium','-an',o]);mp4s.push(o)}
 fs.writeFileSync(lista,mp4s.map(m=>`file '${m}'`).join('\n'));
 execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',lista,'-c','copy','-movflags','+faststart',path.join(OUT,'MuralDeFretes-demonstracao.mp4')]);
 console.log('ok',path.join(OUT,'MuralDeFretes-demonstracao.mp4'))})();
