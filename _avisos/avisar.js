/* 🔔 Robô do GitHub: notificações do Mural de Fretes direto no celular (Web Push).
   Roda pelo GitHub Actions (.github/workflows/avisos.yml) a cada 5 minutos (o GitHub às vezes atrasa 10 a 20 min).
   Só LÊ o mural e manda a notificação para os celulares de quem o Bruno marcou no painel → Ajustes → "Quem recebe cada aviso"
   (canal "📱 Celular"). Cada celular se inscreve no mural (botão "🔔 Notificações") e fica em push/{código}.
   O robô do Google (_agenda/Codigo.gs, Telegram e Agenda) continua separado e não muda.
   Precisa de 1 segredo no GitHub (Settings → Secrets and variables → Actions):
   - FIREBASE_CONTA: o arquivo .json da "conta de serviço" do Firebase (Configurações do projeto → Contas de serviço → Gerar nova chave privada)
   As chaves das notificações (VAPID) o robô cria sozinho na 1ª vez: a privada fica em privado/vapid (só o Bruno e o robô leem)
   e a pública em config/push (o mural lê para ligar as notificações). NÃO apagar esses dois documentos (os celulares teriam que ligar de novo).
   Memória do robô: privado/robopush {ultima, hvistos, reg:{idEntrega:{st,pb,d}}}. */

const crypto = require('crypto');

const PROJETO = 'frete-rapido-5516e';
const BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJETO + '/databases/(default)/documents';
const MURAL = 'https://brunolemosxd.github.io/frete-rapido/';
const CRIADOR = '__criador';
const NOME_TURNO = { manha: 'Manhã', tarde: 'Tarde', qualquer: 'Qualquer turno' };
// ações do histórico que contam como "✏ Alguém alterou uma entrega" (lançou/entregue/problema têm aviso próprio; abriu WhatsApp etc. não avisa)
const ALTERACAO = /^(Alterou|Editou|Mudou|Marcou quem|Tirou quem|Pôs|Tirou a|Mexeu|Marcou nota|Liberou|Voltou para pendente|Apagou de vez|Mandou para a lixeira|Tirou da lixeira)/;

// ---------- data de hoje no horário de Brasília ----------
const diaSP = ms => new Date(ms - 3 * 3600e3).toISOString().slice(0, 10);
const ddmm = d => String(d || '').split('-').reverse().slice(0, 2).join('/');

// ---------- o que avisar (sem internet: dá para testar) ----------
// est = memória do robô; ents = entregas que mudaram; hist = histórico novo; cfg = configuração do painel.
// Devolve a lista de avisos {tipo, e, titulo, texto, autor}.
function decidir(est, ents, hist, cfg, agora) {
  const avisos = [], reg = est.reg || (est.reg = {}), vistos = est.hvistos || (est.hvistos = []);
  const desde = (est.ultima || agora) - 10 * 60000;
  // quem fez cada mudança (pelo histórico): quem mexeu não precisa ser avisado
  const autorDe = {};
  for (const h of hist) if (h.entregaId && (ALTERACAO.test(h.acao || '') || /^(Marcou|Lançou)/.test(h.acao || ''))) autorDe[h.entregaId] = String(h.porEmail || '').toLowerCase();
  const ontem = diaSP(agora - 864e5);
  for (const e of ents) {
    if (!e.data) continue;
    const r = reg[e.id];
    const autor = autorDe[e.id] || '';
    if (e.lixeira) { reg[e.id] = { st: 'lixeira', d: e.data }; continue; }
    if (!r) {
      reg[e.id] = { st: e.status || 'pendente', d: e.data };
      if ((e.criadoEm || 0) > desde && e.data >= ontem)
        avisos.push({ tipo: 'nova', e, autor: String(e.criadoPorEmail || '').toLowerCase(),
          titulo: '🚚 Nova entrega: ' + (e.cliente || '') + (e.bairro ? ' — ' + e.bairro : '') + (e.prioridade ? ' ⬆ PRIORIDADE' : ''),
          texto: '📅 ' + ddmm(e.data) + ' · ' + turnoTxt(e) + '\n' + resumo(e) });
      if (e.status === 'problema') reg[e.id].pb = e.obs || 'Problema na entrega';
      else continue;
    }
    const st = e.status || 'pendente', reg1 = reg[e.id];
    if (st === 'entregue' && reg1.st && reg1.st !== 'entregue')
      avisos.push({ tipo: 'entregue', e, autor, titulo: '✅ Entregue: ' + (e.cliente || 'Entrega') + (e.carregadoPor ? ' (por ' + e.carregadoPor + ')' : ''), texto: resumo(e) });
    const motivo = e.obs || 'Problema na entrega';
    if (st === 'problema' && reg1.pb !== motivo) {
      const tipo = cfg.regras['problema:' + motivo] ? 'problema:' + motivo : 'problema:__outro';
      avisos.push({ tipo, e, autor, titulo: '⚠ Problema: ' + (e.cliente || 'Entrega') + ' — ' + motivo, texto: resumo(e) });
      reg1.pb = motivo;
    } else if (st !== 'problema') delete reg1.pb;
    reg1.st = st; reg1.d = e.data;
  }
  for (const h of hist) {
    if (vistos.indexOf(h.id) >= 0) continue;
    vistos.push(h.id);
    if (!h.entregaId || !ALTERACAO.test(h.acao || '')) continue;
    const mud = (h.mudancas || []).slice(0, 4).map(m => m.campo + ': ' + m.antes + ' → ' + m.depois).join('\n');
    const ent = ents.find(x => x.id === h.entregaId) || {};
    avisos.push({ tipo: 'alteracao', e: { id: h.entregaId, cliente: h.cliente, criadoPorEmail: ent.criadoPorEmail || '', criadoPorNome: ent.criadoPorNome || '' },
      autor: String(h.porEmail || '').toLowerCase(),
      titulo: '✏ ' + (h.por || 'Alguém') + ': ' + String(h.acao || '').toLowerCase() + ' — ' + (h.cliente || ''),
      texto: (h.dia ? 'Entrega do dia ' + ddmm(h.dia) + '\n' : '') + mud });
  }
  est.hvistos = vistos.slice(-300);
  // esquece entregas com mais de 60 dias
  const limite = diaSP(agora - 60 * 864e5);
  for (const id of Object.keys(reg)) if (!reg[id].d || reg[id].d < limite) delete reg[id];
  return avisos;
}

// e-mails de quem recebe um tipo de aviso (pelo painel), sem desativados e sem quem fez a mudança
function quemRecebe(cfg, tipo, e, autor) {
  const out = [];
  for (const n of ((cfg.regras[tipo] || {}).pessoas) || []) {
    let m = '';
    if (n === CRIADOR) m = String(e.criadoPorEmail || cfg.usuarios[String(e.criadoPorNome || '').toLowerCase()] || '').toLowerCase();
    else m = cfg.emails[n] || '';
    if (m && !cfg.inativos[m] && m !== autor && out.indexOf(m) < 0) out.push(m);
  }
  return out;
}

function turnoTxt(e) { return e.turno === 'apos' && e.hora ? 'depois das ' + e.hora : NOME_TURNO[e.turno] || 'Qualquer turno'; }
function resumo(e) {
  const itens = (e.itens || []).map(i => (typeof i === 'string' ? i : ((i.qtd > 1 ? i.qtd + '× ' : '') + (i.nome || '')))).join(', ');
  return [e.bairro ? '📍 ' + e.bairro : '', itens ? '📦 ' + itens : '', e.observacao ? '📝 ' + e.observacao : ''].filter(Boolean).join('\n');
}

function configuracao(av, usuarios) {
  const d = av || {};
  const emails = {};
  for (const [n, m] of Object.entries(Object.assign({}, d.problemas || {}, d.emails || {}))) if (m) emails[n] = String(m).toLowerCase();
  const porNome = {}, inativos = {};
  for (const u of usuarios) {
    if (u.nome) porNome[String(u.nome).toLowerCase()] = u.id.toLowerCase();
    if (u.ativo === false) inativos[u.id.toLowerCase()] = true;
  }
  return { emails, regras: d.regras || {}, usuarios: porNome, inativos, ligado: (d.canais || {}).celular !== false };
}

// ---------- Firestore pela internet, com a conta de serviço ----------
let TOKEN = '';
async function entrar(conta) {
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const agora = Math.floor(Date.now() / 1000);
  const corpo = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: conta.client_email, scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600 });
  const jwt = corpo + '.' + crypto.createSign('RSA-SHA256').update(corpo).sign(conta.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + jwt });
  const j = await r.json();
  if (!j.access_token) throw new Error('Não consegui entrar no Firebase com a FIREBASE_CONTA: ' + JSON.stringify(j).slice(0, 300));
  TOKEN = j.access_token;
}
const cab = () => ({ Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' });
async function documento(caminho) {
  const r = await fetch(BASE + '/' + caminho, { headers: cab() });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Firestore ' + r.status + ' em ' + caminho + ': ' + (await r.text()).slice(0, 300));
  return doc(await r.json());
}
async function lista(colecao) {
  const out = []; let pag = '';
  do {
    const r = await fetch(BASE + '/' + colecao + '?pageSize=300' + (pag ? '&pageToken=' + pag : ''), { headers: cab() });
    if (!r.ok) throw new Error('Firestore ' + r.status + ' em ' + colecao);
    const j = await r.json(); (j.documents || []).forEach(d => out.push(doc(d))); pag = j.nextPageToken || '';
  } while (pag);
  return out;
}
async function consulta(colecao, campo, op, v) {
  const valor = typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v };
  const q = { from: [{ collectionId: colecao }], where: { fieldFilter: { field: { fieldPath: campo }, op, value: valor } }, limit: 500 };
  const r = await fetch(BASE + ':runQuery', { method: 'POST', headers: cab(), body: JSON.stringify({ structuredQuery: q }) });
  if (!r.ok) throw new Error('Firestore ' + r.status + ' na consulta de ' + colecao + ': ' + (await r.text()).slice(0, 300));
  return (await r.json()).filter(x => x.document).map(x => doc(x.document));
}
async function gravar(caminho, campos, juntar) {
  const mask = juntar ? '?' + Object.keys(campos).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&') : '';
  const r = await fetch(BASE + '/' + caminho + mask, { method: 'PATCH', headers: cab(), body: JSON.stringify({ fields: paraFirestore(campos) }) });
  if (!r.ok) throw new Error('Não consegui gravar ' + caminho + ': ' + (await r.text()).slice(0, 300));
}
async function apagar(caminho) { await fetch(BASE + '/' + caminho, { method: 'DELETE', headers: cab() }); }
function paraFirestore(o) { const f = {}; for (const k of Object.keys(o)) f[k] = paraValor(o[k]); return f; }
function paraValor(v) {
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (v == null) return { nullValue: null };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(paraValor) } };
  if (typeof v === 'object') return { mapValue: { fields: paraFirestore(v) } };
  return { stringValue: String(v) };
}
function doc(d) { const o = valor({ mapValue: d }); o.id = d.name.split('/').pop(); return o; }
function valor(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor);
  if ('mapValue' in v) { const o = {}; const f = v.mapValue.fields || {}; for (const k in f) o[k] = valor(f[k]); return o; }
  return null;
}

// ---------- mandar a notificação ----------
async function mandar(webpush, subs, emails, aviso) {
  const ok = new Set();
  for (const s of subs) {
    if (emails.indexOf(s.email) < 0) continue;
    const corpo = JSON.stringify({ t: aviso.titulo, b: String(aviso.texto || '').slice(0, 400), u: MURAL, tag: aviso.tag || '' });
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, corpo, { TTL: 6 * 3600, urgency: 'high' });
      ok.add(s.email);
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) { await apagar('push/' + s.id); s.email = '__apagado'; console.log('Celular desinscrito, tirei:', s.id); }
      else console.log('Erro ao mandar para', s.email, err.statusCode || '', String(err.body || err.message || err).slice(0, 200));
    }
  }
  return ok;
}

async function rodar() {
  if (!process.env.FIREBASE_CONTA) {
    console.log('⚠ Falta o segredo FIREBASE_CONTA no GitHub (Settings → Secrets and variables → Actions). Nada foi feito.');
    return;
  }
  const webpush = require('web-push');
  await entrar(JSON.parse(process.env.FIREBASE_CONTA));
  // chaves das notificações: cria na 1ª vez (privada em privado/vapid, pública em config/push para o mural)
  let vapid = await documento('privado/vapid');
  if (!vapid || !vapid.publica || !vapid.privada) {
    const k = webpush.generateVAPIDKeys();
    vapid = { publica: k.publicKey, privada: k.privateKey, criadaEm: Date.now() };
    await gravar('privado/vapid', vapid);
    console.log('Criei as chaves das notificações.');
  }
  const pub = await documento('config/push');
  if (!pub || pub.publica !== vapid.publica) await gravar('config/push', { publica: vapid.publica, em: Date.now() });
  webpush.setVapidDetails('mailto:brunolemosxd@gmail.com', vapid.publica, vapid.privada);
  const agora = Date.now();
  const est = (await documento('privado/robopush')) || {};
  delete est.id;

  // primeira vez: só guarda como as entregas estão agora (não avisa nada antigo)
  if (!est.ultima) {
    const ents = await consulta('entregas', 'data', 'GREATER_THAN_OR_EQUAL', diaSP(agora - 7 * 864e5));
    est.reg = {};
    for (const e of ents) if (e.data) est.reg[e.id] = Object.assign({ st: e.lixeira ? 'lixeira' : e.status || 'pendente', d: e.data }, e.status === 'problema' ? { pb: e.obs || 'Problema na entrega' } : {});
    est.ultima = agora; est.hvistos = [];
    await gravar('privado/robopush', est);
    console.log('Primeira vez: guardei ' + ents.length + ' entregas. A partir de agora, avisa o que mudar.');
    return;
  }

  const desde = est.ultima - 10 * 60000;
  const [ents, hist, teste] = await Promise.all([consulta('entregas', 'atualizadoEm', 'GREATER_THAN', desde), consulta('historico', 'em', 'GREATER_THAN', desde), documento('privado/teste')]);
  const temTeste = teste && teste.pedidoEm && Array.isArray(teste.celular) && !(teste.pushEm >= teste.pedidoEm);
  let avisos = [], cfg = null, subs = [];
  if (ents.length || hist.length || temTeste) {
    const [av, usuarios] = await Promise.all([documento('privado/avisos'), lista('usuarios')]);
    cfg = configuracao(av, usuarios);
    avisos = decidir(est, ents, hist, cfg, agora);
    if ((avisos.length && cfg.ligado) || temTeste) subs = await lista('push');
  }
  let n = 0;
  if (cfg && cfg.ligado) for (const a of avisos) {
    const emails = quemRecebe(cfg, a.tipo, a.e, a.autor);
    if (!emails.length) continue;
    a.tag = (a.e.id || '') + ':' + a.tipo;
    const ok = await mandar(webpush, subs, emails, a);
    n += ok.size;
    console.log(a.titulo + ' → ' + (ok.size ? [...ok].join(', ') : 'ninguém com o celular ligado'));
  }
  if (temTeste) {
    const emails = teste.celular.map(x => cfg.emails[x]).filter(Boolean);
    const ok = await mandar(webpush, subs, emails, { titulo: '🔔 Teste do Mural de Fretes', texto: 'Se apareceu no seu celular, as notificações estão funcionando. 👍', tag: 'teste' });
    const nomes = teste.celular.filter(x => ok.has(cfg.emails[x]));
    const sem = teste.celular.filter(x => !ok.has(cfg.emails[x]));
    await gravar('privado/teste', { pushEm: Date.now(), push: nomes, pushErro: sem.length ? 'Sem notificação ligada no celular: ' + sem.join(', ') : '' }, true);
    console.log('Teste: ' + (nomes.join(', ') || 'ninguém') + (sem.length ? ' | sem celular ligado: ' + sem.join(', ') : ''));
  }
  est.ultima = agora;
  await gravar('privado/robopush', est);
  console.log('Conferido: ' + ents.length + ' entregas e ' + hist.length + ' registros novos; ' + avisos.length + ' avisos, ' + n + ' pessoas notificadas.');
}

module.exports = { decidir, quemRecebe, configuracao, diaSP, rodar };
if (require.main === module) rodar().catch(err => { console.error('❌ ' + (err && err.stack || err)); process.exit(1); });
