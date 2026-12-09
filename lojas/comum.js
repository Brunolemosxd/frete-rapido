/* Mural de Fretes — VERSÃO PARA VÁRIAS LOJAS (pasta lojas/). Cópia adaptada do mural da loja do Bruno (que fica na raiz e NÃO usa este arquivo).
   Cada loja tem os dados separados em lojas/{id}/...; o dono da loja é o administrador dela; teste grátis de 30 dias. */

// Configuração do app da Web do projeto Firebase do mural (frete-rapido-5516e).
// Esses dados são públicos por natureza; a segurança fica nas regras do Firestore.
// Projeto Firebase NOVO, só das lojas (projeto mural-de-fretes-lojas, criado em 09/12). Enquanto for 'COLOCAR', o app mostra um aviso.
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAq-gnqrI9Kdvn7a25mYyJNnFPLY0nAQ4o',
  authDomain: 'mural-de-fretes-lojas.firebaseapp.com',
  projectId: 'mural-de-fretes-lojas',
  storageBucket: 'mural-de-fretes-lojas.firebasestorage.app',
  messagingSenderId: '1039541037502',
  appId: '1:1039541037502:web:49bbc03518ec187eb471ef'
};
const FIREBASE_PRONTO = FIREBASE_CONFIG.projectId !== 'COLOCAR' || !!window.__teste;
const SUPERADMIN_EMAIL = 'brunolemosxd@gmail.com'; // o Bruno: vê todas as lojas e libera assinaturas (página admin.html)
const DIAS_TESTE = 30;
const PRECO = { mes: 'R$ 49,90 por mês', ano: 'R$ 499 por ano' };
const CONTATO_ASSINATURA = 'brunolemosxd@gmail.com';
const DIAS_FOTOS = 60; // fotos mais velhas que isso são apagadas sozinhas

const PERMS = {
  lancar: 'Lançar entregas (e editar as que ele lançou)',
  editarTodas: 'Editar entregas de todos',
  apagar: 'Apagar entregas',
  marcar: 'Marcar entregue / problema e passar de dia',
  verValores: 'Ver valores de frete',
  pasta: 'Pôr e tirar fotos na pasta de notas',
  lixeira: 'Mandar entregas para a lixeira (com o motivo) e tirar de lá',
  consultar: 'Usar o 🔎 Consultar (ver entregas de datas antigas)',
  prioridade: 'Marcar e tirar prioridade',
  mudarDia: 'Passar a entrega para o dia anterior ou seguinte',
  verTelefone: 'Ver o telefone do cliente (e copiar)',
  verWhats: 'Ver o botão verde do WhatsApp',
  verEndereco: 'Ver o endereço do cliente (e copiar)',
  verMapa: 'Ver os botões Maps e Waze',
  verFoto: 'Ver a foto da nota',
  postit: 'Colar e tirar post-its',
  verPasta: 'Ver a pasta "Produtos que vão com outras notas"',
  verNormas: 'Ver o botão 📜 Normas',
  carteira: 'Usar a 💼 Carteira (controle dos fretes que recebeu)'
};
// grupos para o painel (ordem em que aparecem)
const PERMS_GRUPOS = [
  ['📝 Lançar e mudar entregas', ['lancar', 'editarTodas', 'prioridade', 'marcar', 'mudarDia', 'postit']],
  ['🗑️ Excluir', ['lixeira', 'apagar']],
  ['👁️ O que aparece na entrega', ['verTelefone', 'verWhats', 'verEndereco', 'verMapa', 'verFoto', 'verValores']],
  ['📂 Outras partes do mural', ['pasta', 'verPasta', 'consultar', 'verNormas', 'carteira']]
];
// explicação de cada permissão (aparece no painel)
const PERMS_AJUDA = {
  lancar: 'Mostra o botão "+ Nova entrega". Pode editar só as entregas que ela mesma lançou.',
  editarTodas: 'Pode editar qualquer entrega, de qualquer pessoa (inclusive tirar ou pôr prioridade e liberar nota do caminhão).',
  apagar: 'Pode apagar entregas DE VEZ (na lixeira, "Apagar de vez"). Sem isso, a pessoa só manda para a lixeira.',
  marcar: 'Pode marcar Entregue / Problema, escolher "Quem carregou" e passar a entrega para o dia anterior ou seguinte.',
  verValores: 'Vê o valor de cada frete no cartão. O total do dia continua só para você.',
  pasta: 'Pode pôr, tirar fotos e arquivar na pasta "Produtos que vão com outras notas".',
  lixeira: 'Mostra "🗑️ Mandar para a lixeira" (pede o motivo) e o botão "🗑️ Lixeira", onde dá para ver e restaurar.',
  consultar: 'Mostra o botão "🔎 Consultar" para abrir o mural numa data antiga.',
  prioridade: 'Mostra a caixinha "⬆ Prioridade" no formulário e "Marcar como prioridade" no menu (só nas entregas que a pessoa pode editar).',
  mudarDia: 'Mostra "← Dia anterior" e "Dia seguinte →" no menu (precisa também de "Marcar entregue").',
  verTelefone: 'Mostra o número do cliente e dos outros contatos, com o botão "📋 Copiar".',
  verWhats: 'Mostra o botão verde do WhatsApp com a mensagem pronta.',
  verEndereco: 'Mostra rua, número e AP do cliente, com "📋 Copiar endereço". Sem isso aparece só o bairro.',
  verMapa: 'Mostra os botões "🗺️ Maps" e "🚗 Waze".',
  verFoto: 'Mostra a foto da nota no cartão e no detalhe.',
  postit: 'Mostra o botão "📝 Colar post-it" e o × para tirar.',
  verPasta: 'Mostra a pasta 📁 "Produtos que vão com outras notas" no mural.',
  verNormas: 'Mostra o botão amarelo "📜 Normas".',
  carteira: 'Mostra o botão redondo 💼 no canto do mural: a pessoa anota cada frete que recebeu (valor e se foi Pix, dinheiro ou na nota) e vê o total do dia. Cada um vê só a própria carteira.'
};
// o que vale quando a permissão ainda não foi escolhida para a pessoa/função (as novas começam LIGADAS, como era antes)
const PERMS_PADRAO = { prioridade: true, mudarDia: null, verTelefone: true, verWhats: true, verEndereco: true, verMapa: true,
  verFoto: true, postit: true, verPasta: true, verNormas: true };
// permissões novas que ainda não estavam gravadas na pessoa seguem o jeito antigo
function permsComPadrao(p, nome, carregadores) {
  const o = { ...(p || {}) };
  if (o.lixeira === undefined) o.lixeira = o.lancar === true;
  const pn = t => semAcento(String(t || '').split(' ')[0]).replace(/^th/, 't'), freteiro = (carregadores || []).some(c => pn(c) === pn(nome));
  if (o.consultar === undefined) o.consultar = freteiro;
  if (o.carteira === undefined) o.carteira = freteiro; // carteira: só freteiro, a não ser que o Bruno libere
  for (const [k, v] of Object.entries(PERMS_PADRAO)) if (o[k] === undefined) o[k] = v === null ? o.marcar === true : v;
  return o;
}
const FUNCOES = {
  gerente: { nome: 'Gerente', perms: { lancar: true, editarTodas: true, apagar: true, marcar: true, verValores: true, pasta: true, lixeira: true, consultar: true } },
  vendedor: { nome: 'Vendedor', perms: { lancar: true, editarTodas: false, apagar: false, marcar: false, verValores: true, pasta: true, lixeira: true, consultar: false } },
  entregador: { nome: 'Entregador', perms: { lancar: false, editarTodas: false, apagar: false, marcar: true, verValores: false, pasta: false, lixeira: false, consultar: true, carteira: true } },
  // estoquista: vê a nota, os produtos e onde estão (loja/depósito), cuida da pasta de notas; não vê dados do cliente nem valores
  estoquista: { nome: 'Estoquista', perms: { lancar: false, editarTodas: false, apagar: false, marcar: false, verValores: false, pasta: true, lixeira: false, consultar: false,
    prioridade: false, mudarDia: false, verTelefone: false, verWhats: false, verEndereco: false, verMapa: false, verFoto: true, postit: true, verPasta: true, verNormas: true, carteira: false } }
};
// funções que o Bruno cria/edita no painel (config/funcoes {lista:[{id,nome,perms,naLista}]}); sem nada salvo = FUNCOES
function funcoesDe(d) {
  const padrao = Object.entries(FUNCOES).map(([id, f]) => ({ id, nome: f.nome, perms: f.perms, naLista: id === 'gerente' || id === 'vendedor' }));
  let l = d && Array.isArray(d.lista) && d.lista.length ? d.lista : padrao;
  // funções de fábrica novas (ex.: Estoquista) aparecem mesmo para quem já salvou a lista; só não voltam se o Bruno apagou
  const apagadas = (d && d.apagadas) || [];
  l = l.concat(padrao.filter(f => !l.some(x => x.id === f.id || semAcento(x.nome) === semAcento(f.nome)) && !apagadas.includes(f.id)));
  return l.map(f => ({ id: String(f.id), nome: String(f.nome || f.id), naLista: f.naLista !== false,
    perms: (pp => Object.fromEntries(Object.keys(PERMS).map(k => [k, k in pp ? !!pp[k] : k in PERMS_PADRAO ? (PERMS_PADRAO[k] === null ? !!pp.marcar : PERMS_PADRAO[k]) : false])))(f.perms || {}) }));
}
// lixeira: as entregas excluídas ficam até o fim do mês; no mês seguinte são apagadas de vez (o Bruno abre o mural/painel)
function inicioDoMes() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
async function limparLixeira() {
  const k = 'muralfretes_lixeira_'+LOJA, hojeTxt = new Date().toDateString();
  try { if (localStorage.getItem(k) === hojeTxt) return 0; } catch {}
  const snap = await col('entregas').where('lixeira.em', '<', inicioDoMes()).get(); contarSnap(snap);
  let n = 0;
  for (const d of snap.docs) {
    const e = d.data(); if (!e.lixeira) continue;
    await d.ref.delete(); contarGravacao(1); n++;
    for (const f of [d.id, ...Array.from({ length: +e.fotosExtras || 0 }, (_, i) => d.id + '__' + (i + 1))]) col('fotos').doc(f).delete().catch(() => {});
  }
  try { localStorage.setItem(k, hojeTxt); } catch {}
  return n;
}
// motivos de problema: o Bruno cadastra mais no mural ou no painel (config/motivos)
const MOTIVOS_PADRAO = ['Cliente ausente', 'Endereço errado', 'Produto faltando', 'Produto avariado', 'Não coube no carro', 'Remarcar'];
// Tabela de fretes por localidade (valor null = consultar). O Bruno muda no painel (config/fretes).
function semAcento(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
// Loja nova começa sem bairros: o administrador cadastra a tabela no painel.
const FRETES_PADRAO = [];
// Direção da entrega para aproveitar viagem: norte = Araçá até Terra de Areia (← azul),
// sul = Guará até Tramandaí (→ vermelha), centro = o resto (↑ cinza). O Bruno muda no painel.
function direcaoPadrao(nome) {
  const n = semAcento(nome);
  const NORTE = ['araca', 'arco iris', 'guarani', 'nova guarani', 'jardim beira-mar', 'zona norte', 'praia do barco', 'capao novo (centro)', 'capao novo (village)',
    'arroio teixeira', 'ctg joao sobrinho', 'estrada da laguna', 'curumim (centro)', 'novo curumim', 'santa rita de cassia (curumim)', 'arroio do sal (centro)', 'terra de areia (centro)'];
  const SUL = ['guara', 'atlantida', 'figueirinha', 'xangri-la (centro)', 'nova xangri-la', 'remanso', 'marina maristela', 'arpoador', 'noiva do mar', 'rainha do mar',
    'mariapolis', 'atlantida sul', 'imbe', 'tramandai', 'nova tramandai'];
  return NORTE.includes(n) ? 'norte' : SUL.includes(n) ? 'sul' : 'centro';
}
const DIRECOES = { norte: { seta: '←', nome: 'Um lado da cidade (←)' }, centro: { seta: '↑', nome: 'Centro' }, sul: { seta: '→', nome: 'Outro lado da cidade (→)' } };
const AJUSTES = [-50, -40, -30, -20, -10, 10, 20, 30, 40, 50];
const PAGAMENTOS = { entrega: 'Cobrar na entrega', pix: 'Já pago no Pix', junto: 'Dinheiro junto com a nota', nota: 'Frete na nota', vendedor: 'Por conta do vendedor' };
// Ajuste de valor feito pelo vendedor (entregas antigas usavam aMaisPor/aMaisValor)
function ajusteDe(e) {
  if (e.freteAjuste !== undefined) return { valor: +e.freteAjuste || 0, por: e.ajustePor || '' };
  return e.aMaisPor ? { valor: +e.aMaisValor || 0, por: e.aMaisPor } : { valor: 0, por: '' };
}
function pagamentoDe(e) { return e.pagamento || (e.fretePor ? 'vendedor' : e.fretePago ? 'pago' : 'entrega'); }
// Ajustes gerais que o Bruno muda no painel (config/geral); estes são os valores de fábrica
const GERAL_PADRAO = {
  loja: '',
  carregadores: [],
  produtos: ['Geladeira', 'Freezer', 'Fogão', 'Cooktop', 'Forno elétrico', 'Micro-ondas', 'Coifa', 'Lava-louças', 'Máquina de lavar', 'Lava e seca', 'Tanquinho', 'Secadora',
    'Ar-condicionado', 'TV', 'Colchão', 'Cama box', 'Sofá', 'Guarda-roupa', 'Cômoda', 'Armário de cozinha', 'Mesa e cadeiras', 'Rack / painel'],
  condominio: 100
};
function geralDe(d) {
  d = d || {};
  const lista = (l, p) => Array.isArray(l) && l.length ? l : p;
  return { loja: String(d.loja || '').trim() || (typeof LOJA_DADOS !== 'undefined' && LOJA_DADOS && LOJA_DADOS.nome) || 'a loja', carregadores: Array.isArray(d.carregadores) ? d.carregadores : GERAL_PADRAO.carregadores,
    produtos: lista(d.produtos, GERAL_PADRAO.produtos), condominio: Number(d.condominio) > 0 ? Number(d.condominio) : GERAL_PADRAO.condominio };
}

// Mensagem pronta do WhatsApp (config/mensagem). Palavras entre chaves são trocadas:
// {nome} primeiro nome do cliente · {cliente} nome completo · {apresentacao} "Meu nome é Bruno, freteiro da Lojas Colombo."
// {loja} · {valor} frete a cobrar · {pix} chave Pix · {cobrar} lugar da parte de cobrança (some quando o frete já está pago)
const MSG_PADRAO = {
  texto: 'Olá, tudo bom, {nome}? 😊 {apresentacao} Tenho uma entrega para você.\n\n🏠 Você está em casa a partir de agora para receber?\n🏢 É térreo, elevador ou escada?\n{cobrar}\n📦 Confira a mercadoria na entrega. Abrir a embalagem e descartar é com o cliente: não levamos as embalagens.',
  textoOutro: 'Olá, tudo bom? 😊 {apresentacao} Tenho uma entrega para {cliente}.\n\n🏠 Tem alguém em casa a partir de agora para receber?\n🏢 É térreo, elevador ou escada?\n{cobrar}\n📦 Confira a mercadoria na entrega. Abrir a embalagem e descartar é com o cliente: não levamos as embalagens.',
  textoCobrar: '💰 Frete: {valor} (o valor que te passaram na loja), no Pix ou dinheiro. Não aceitamos cartão.\n🔑 Pix: {pix}\n⚠️ Se não tiver ninguém para acertar na entrega, o frete precisa ser pago antes de sairmos do depósito.'
};
function mensagemDe(d) {
  d = d || {};
  const t = k => typeof d[k] === 'string' && d[k].trim() ? d[k] : MSG_PADRAO[k];
  const pixPor = {};
  for (const [n, v] of Object.entries(d.pixPor && typeof d.pixPor === 'object' ? d.pixPor : {})) if (String(v || '').trim()) pixPor[n] = String(v).trim();
  return { pix: String(d.pix || '').trim(), pixPor, texto: t('texto'), textoOutro: t('textoOutro'), textoCobrar: t('textoCobrar') };
}
// chave Pix própria do freteiro (pelo primeiro nome; Thiago = Tiago); '' quando ele usa a da loja
function pixDoFreteiro(m, nome) {
  const pn = t => semAcento(String(t || '').split(' ')[0]).replace(/^th/, 't');
  const k = Object.keys(m.pixPor || {}).find(x => pn(x) === pn(nome));
  return k ? m.pixPor[k] : '';
}
// v = {nome, cliente, apresentacao, loja, valor, pix, cobrar (true/false), textoCobrar}
function montarMsg(tpl, v) {
  const semPix = l => v.pix || !l.includes('{pix}');
  const troca = t => t.replace(/\{(\w+)\}/g, (m, k) => k !== 'cobrar' && k in v ? String(v[k] ?? '') : m);
  const bloco = v.cobrar ? String(v.textoCobrar || '').split('\n').filter(semPix).join('\n') : '';
  const linhas = [];
  for (const l of String(tpl || '').split('\n').filter(semPix)) {
    if (l.trim() === '{cobrar}') { if (bloco) linhas.push(...bloco.split('\n')); }
    else linhas.push(l.split('{cobrar}').join(bloco));
  }
  return linhas.map(l => troca(l).replace(/,\s*\?/g, '?').replace(/ {2,}/g, ' ').trimEnd()).join('\n').trim();
}

const TODAS = Object.fromEntries(Object.keys(PERMS).map(k => [k, true]));

firebase.initializeApp(FIREBASE_CONFIG);
const auth = firebase.auth();
const db = firebase.firestore();
// loja aberta agora (lojas/{LOJA}); col('entregas') = lojas/{LOJA}/entregas
let LOJA = null, LOJA_DADOS = null;
const col = n => db.collection('lojas').doc(LOJA).collection(n);
const msDe = t => t && t.toMillis ? t.toMillis() : (typeof t === 'number' ? t : t && t.seconds ? t.seconds * 1000 : 0);
// teste grátis de 30 dias a partir da criação; depois vale até pagoAte (o Bruno libera na página admin.html)
function situacaoLoja(l) {
  const agora = Date.now(), fimTeste = msDe(l.criadaEm) + DIAS_TESTE * 864e5, pago = msDe(l.pagoAte);
  if (pago > agora) return { ativa: true, pago: true, ate: pago, dias: Math.ceil((pago - agora) / 864e5) };
  if (fimTeste > agora) return { ativa: true, teste: true, ate: fimTeste, dias: Math.ceil((fimTeste - agora) / 864e5) };
  return { ativa: false, ate: Math.max(pago, fimTeste), dias: 0 };
}

const emailDe = u => String(u?.email || '').toLowerCase();
const ehAdmin = u => !!u && u.emailVerified && !!LOJA_DADOS && emailDe(u) === String(LOJA_DADOS.dono || '').toLowerCase();
const ehSuperadmin = u => !!u && u.emailVerified && emailDe(u) === SUPERADMIN_EMAIL;

function entrarComGoogle() {
  const p = new firebase.auth.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return auth.signInWithPopup(p).catch(e => {
    if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
    // Não usar signInWithRedirect: no site github.io com o login em firebaseapp.com, os navegadores de hoje separam a memória
    // dos dois sites e dá o erro "falta do estado inicial". Melhor pedir para tocar de novo (o 2º toque libera a janelinha).
    if (e?.code === 'auth/popup-blocked') throw Object.assign(new Error('O celular bloqueou a janela do Google. Toque em "Entrar com Google" de novo.'), { amigavel: true });
    if (e?.code === 'auth/operation-not-supported-in-this-environment' || e?.code === 'auth/web-storage-unsupported')
      throw Object.assign(new Error('Este navegador não deixa entrar com o Google. Abra o mural no Google Chrome (fora de aba anônima).'), { amigavel: true });
    throw e;
  });
}

// ---- Entrar por link no e-mail (para celulares em que a janelinha do Google não volta para o mural) ----
// Precisa estar ligado no Firebase: Authentication → Método de login → E-mail/senha → "Link do e-mail (login sem senha)".
// DESLIGADO a pedido do Bruno (18/11). Para voltar a mostrar o botão na tela de entrar, trocar para true
// (o provedor "Link do e-mail" continua ligado no Firebase).
const LOGIN_POR_EMAIL = false;
const LINK_EMAIL = 'fr_email_link';
const amigavel = m => Object.assign(new Error(m), { amigavel: true });
function mandarLinkEmail(email) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.reject(amigavel('Confira o e-mail digitado.'));
  return auth.sendSignInLinkToEmail(email, { url: location.origin + location.pathname, handleCodeInApp: true })
    .then(() => { try { localStorage.setItem(LINK_EMAIL, email); } catch {} })
    .catch(e => {
      if (e?.code === 'auth/operation-not-allowed') throw amigavel('O login por e-mail ainda não foi ligado.');
      if (e?.code === 'auth/quota-exceeded') throw amigavel('Muitos links pedidos hoje. Tente amanhã ou entre com o Google.');
      throw e;
    });
}
// quando a pessoa toca no link do e-mail, o mural abre com o código no endereço: termina de entrar aqui
(async () => {
  if (!auth.isSignInWithEmailLink || !auth.isSignInWithEmailLink(location.href)) return;
  let email = '';
  try { email = localStorage.getItem(LINK_EMAIL) || ''; } catch {}
  if (!email) email = prompt('Para terminar de entrar, digite o seu Gmail (o mesmo para onde foi o link):') || '';
  try {
    if (email) { await auth.signInWithEmailLink(email.trim().toLowerCase(), location.href); try { localStorage.removeItem(LINK_EMAIL); } catch {} }
  } catch (e) {
    alert(/expired|invalid-action/.test(e?.code || '') ? 'Esse link já foi usado ou venceu. Peça outro na tela de entrar.'
      : e?.code === 'auth/invalid-email' ? 'Esse não é o e-mail para onde o link foi. Peça outro na tela de entrar.' : 'Não consegui entrar pelo link. Peça outro na tela de entrar.');
  } finally { history.replaceState(null, '', location.pathname); }
})();

// Descobre a loja da pessoa (membros/{gmail} → lojaId) e devolve:
//   {semLoja:true} quando ela ainda não tem loja (pode criar uma) · null quando a loja não liberou o acesso
//   {uid,email,nome,funcao,admin,perms,situacao} quando entra
async function carregarPerfil(u) {
  if (!u.emailVerified) return null;
  LOJA = null; LOJA_DADOS = null;
  const m = await db.collection('membros').doc(emailDe(u)).get(); contarLeitura(1);
  if (!m.exists || !m.data().lojaId) return { semLoja: true };
  const l = await db.collection('lojas').doc(m.data().lojaId).get(); contarLeitura(1);
  if (!l.exists) return { semLoja: true };
  LOJA = l.id; LOJA_DADOS = l.data();
  const situacao = situacaoLoja(LOJA_DADOS);
  if (ehAdmin(u)) return { uid: u.uid, email: emailDe(u), nome: LOJA_DADOS.donoNome || u.displayName || 'Administrador', funcao: 'admin', admin: true, perms: { ...TODAS }, situacao };
  const snap = await col('usuarios').doc(emailDe(u)).get(); contarLeitura(1);
  if (!snap.exists) return null;
  const d = snap.data();
  if (d.ativo !== true) return null;
  return { uid: u.uid, email: emailDe(u), nome: d.nome || u.displayName || emailDe(u), funcao: d.funcao, admin: false, perms: { ...(d.perms || {}) }, situacao };
}
// "Criar minha loja": a pessoa vira dona (administradora) e começa o teste grátis. Só uma loja por Gmail.
async function criarLoja(u, nome, cidade) {
  const id = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), b = db.batch();
  b.set(db.collection('lojas').doc(id), { nome, cidade, dono: emailDe(u), donoNome: u.displayName || '', criadaEm: firebase.firestore.FieldValue.serverTimestamp(), pagoAte: null, plano: 'teste' });
  b.set(db.collection('membros').doc(emailDe(u)), { lojaId: id, dono: true, em: Date.now() });
  await b.commit(); contarGravacao(2);
  return id;
}

// Apaga as fotos com mais de DIAS_FOTOS dias. Só o administrador roda (uma vez por dia por aparelho).
async function limparFotosAntigas(forcar) {
  const k = 'muralfretes_limpeza_'+LOJA, hojeTxt = new Date().toDateString();
  try { if (!forcar && localStorage.getItem(k) === hojeTxt) return 0; } catch {}
  const limite = Date.now() - DIAS_FOTOS * 864e5;
  const d = new Date(limite), dataLimite = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let n = 0;
  const velhasNotas = await col('notasjuntas').where('data', '<', dataLimite).get();
  for (const doc of velhasNotas.docs) { await doc.ref.delete(); n++; }
  const velhasFotos = await col('fotos').where('em', '<', limite).get();
  for (const doc of velhasFotos.docs) { await doc.ref.delete(); n++; }
  try { localStorage.setItem(k, hojeTxt); } catch {}
  return n;
}

function fotoParaTexto(blob) { return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); }
function reduzir(file, max, q) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(), 'image/jpeg', q);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); };
    img.src = url;
  });
}
// Foto que vai dentro do banco de dados: precisa ficar bem abaixo de 1 MB por documento
async function fotoGrande(blob) { return fotoParaTexto(await reduzir(blob, 1200, 0.6)); }
async function fotoMiniatura(blob) { return fotoParaTexto(await reduzir(blob, 200, 0.6)); }

// Tema: automático (segue o celular) → claro → escuro. Botões com o atributo data-tema.
const TEMAS = [['', '🌓 Automático'], ['light', '☀️ Claro'], ['dark', '🌙 Escuro']];
function aplicarTema(t) {
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  try { t ? localStorage.setItem('freterapido_tema', t) : localStorage.removeItem('freterapido_tema'); } catch {}
  const nome = TEMAS.find(x => x[0] === t)[1];
  document.querySelectorAll('[data-tema]').forEach(b => { b.textContent = nome; b.setAttribute('aria-label', 'Tema: ' + nome.split(' ')[1] + '. Toque para trocar'); });
}
document.querySelectorAll('[data-tema]').forEach(b => b.addEventListener('click', () => {
  const atual = document.documentElement.dataset.theme || '';
  aplicarTema(TEMAS[(TEMAS.findIndex(x => x[0] === atual) + 1) % TEMAS.length][0]);
}));
aplicarTema(document.documentElement.dataset.theme || '');

/* ---------- uso do plano grátis (estimativa) ----------
   O Firebase não informa ao app quanto do limite diário já foi usado. Cada aparelho conta
   as leituras e gravações que faz e soma no documento uso/{dia} a cada minuto.
   O dia é o mesmo do Firebase: vira à meia-noite do horário do Pacífico. */
const LIMITE_LEITURAS = 50000, LIMITE_GRAVACOES = 20000;
const usoPendente = { l: 0, g: 0 };
const diaUso = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
function contarLeitura(n) { usoPendente.l += n; }
function contarGravacao(n) { usoPendente.g += n; }
// docChanges() traz tudo na 1ª vez e só o que mudou depois, igual ao que o Firebase cobra
function contarSnap(snap) { contarLeitura(snap.docChanges ? snap.docChanges().length : snap.docs.length); }
function enviarUso() {
  if (!auth.currentUser || !LOJA || (!usoPendente.l && !usoPendente.g)) return;
  const inc = firebase.firestore.FieldValue.increment, l = usoPendente.l, g = usoPendente.g + 1;
  usoPendente.l = 0; usoPendente.g = 0;
  col('uso').doc(diaUso()).set({ leituras: inc(l), gravacoes: inc(g), atualizadoEm: Date.now() }, { merge: true })
    .catch(() => { usoPendente.l += l; usoPendente.g += g - 1; });
}
setInterval(enviarUso, 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviarUso(); });
// Só o administrador acompanha. Chama mostrar({leituras, gravacoes}) a cada mudança.
function ouvirUso(mostrar) {
  return col('uso').doc(diaUso()).onSnapshot(d => mostrar(d.exists ? d.data() : { leituras: 0, gravacoes: 0 }), () => {});
}
function textoUso(u) {
  const pl = Math.round((u.leituras || 0) / LIMITE_LEITURAS * 100), pg = Math.round((u.gravacoes || 0) / LIMITE_GRAVACOES * 100), p = Math.max(pl, pg);
  return { p, pl, pg, nivel: p >= 90 ? 'alto' : p >= 70 ? 'medio' : 'ok' };
}
