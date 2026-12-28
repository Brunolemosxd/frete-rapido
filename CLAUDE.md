# Frete Rápido

Mural de entregas (fretes) da loja do Bruno, com painel do administrador.
Projeto SEPARADO do OrçaOn (repositório `brunolemosxd.github.io`): não misturar nada entre os dois.
Dono: Bruno (`brunolemosxd@gmail.com`, único administrador). Idioma de tudo: português do Brasil.
Explicar sempre em linguagem simples, passo a passo, e sempre mandar os links dentro de bloco de código (para ter botão de copiar):
- Mural: `https://brunolemosxd.github.io/frete-rapido/`
- Painel: `https://brunolemosxd.github.io/frete-rapido/painel.html`

## Como o projeto é montado
- GitHub Pages, branch `main`, raiz. O Bruno aprovou subir direto na `main` (o site atualiza em ~5 a 10 min).
- `index.html` (mural), `painel.html` (só o Bruno), `comum.js` (Firebase, login, permissões, tabela de fretes, contador de uso),
  `firestore.rules` (regras), `sw.js` (só se desliga sozinho; os avisos de entrega nova foram retirados a pedido do Bruno).
- Firebase projeto `frete-rapido-5516e`, plano Spark (grátis, sem cartão). NÃO sugerir Blaze sem o Bruno pedir.
  Login só com Google. Firestore em southamerica-east1. Fotos vão dentro do Firestore (base64 diminuído), sem Storage.
- SDK compat 10.14.1 do gstatic.

## Regras que não podem ser quebradas
1. Ao mudar o `comum.js`, trocar o número em `comum.js?v=...` no `index.html` E no `painel.html`.
   Sem isso, o celular junta página nova com `comum.js` velho e abre em branco (já aconteceu).
2. Ao mudar o `firestore.rules`, avisar o Bruno para republicar: Firebase → Firestore → Regras → apagar tudo → colar → Publicar.
   Link: `https://console.firebase.google.com/project/frete-rapido-5516e/firestore/rules`
   Mandar o texto completo das regras num bloco de código (ele cola pelo celular).
3. Valores só para o Bruno: o total "Fretes R$" do dia aparece só para o administrador. Gerente/vendedor veem o valor de
   cada entrega se tiverem "Ver valores"; "💰 Cobrar R$ X" aparece para todos (o freteiro precisa saber).
4. Painel: só abre com o e-mail do Bruno (tela + regras do servidor).

## Como funciona (resumo do que foi combinado)
- Pessoas (`usuarios/{gmail}`): função + permissões lancar, editarTodas, apagar (= apagar DE VEZ), marcar, verValores, pasta,
  lixeira, consultar (`PERMS` + explicação `PERMS_AJUDA` no comum.js). Nomes ativos com "naLista" vão para `config/equipe`.
  Permissão nova ainda não gravada na pessoa (`permsComPadrao`): lixeira = igual a lancar; consultar = está em "Quem carrega".
  FUNÇÕES EDITÁVEIS (05/12): painel → Pessoas → "🧑‍💼 Funções e permissões" (`config/funcoes` {lista:[{id,nome,perms,naLista}]},
  `funcoesDe`; sem nada salvo = FUNCOES do comum.js). Criar/editar/apagar função; ao salvar pergunta se aplica as permissões a
  quem tem a função (atualiza `usuarios`). Apagar função = as pessoas viram "Personalizado" com as mesmas permissões.
  Funções de fábrica: Gerente, Vendedor, Entregador e ESTOQUISTA (07/12: vê nota, produtos e pasta; sem dados do cliente nem valores).
  Função de fábrica nova aparece mesmo com lista já salva; apagada vai para `config/funcoes.apagadas` e não volta.
- 🗑️ LIXEIRA (05/12): "🗑️ Mandar para a lixeira" no menu da entrega (perm lixeira ou apagar) pede o motivo (chips + texto) e grava
  `lixeira:{por,porEmail,uid,em,motivo}` na entrega; o mural tira da lista (`lixo` x `entregas`) e mostra o botão "🗑️ Lixeira (n)"
  no topo: quem excluiu, quando, motivo, "↩ Tirar da lixeira" (lixeira:null) e "Apagar de vez" (só perm apagar). Fim do mês:
  `limparLixeira()` (comum.js, quando o Bruno abre mural/painel, 1x por dia) apaga de vez o que foi para a lixeira ANTES do dia 1º do
  mês atual (+ fotos). Painel → Acerto/Valores ignoram a lixeira. Robô: entrega na lixeira apaga os eventos da Agenda.
  Regra nova: `podeOu('lixeira','lancar') && mudou().hasOnly(['lixeira','atualizadoEm'])`.
- Freteiro trocando entrega de outro (05/12): escolher "Quem carregou" numa entrega que já está com outro nome pergunta antes
  ("Esta entrega já está com Bruno para fazer. Trocar para Tiago?"); e um freteiro (nome em "Quem carrega") tocando em WhatsApp
  ou Maps/Waze de entrega que está com OUTRO freteiro vê o mesmo aviso antes de abrir (`confirmar()`, ouvinte de clique em links).
- 💼 CARTEIRA DO FRETEIRO (07/12): botão redondo amarelo fixo no canto de baixo à esquerda (#ucarteira), só para quem tem a perm
  `carteira` (padrão = nome em "Quem carrega"; admin sempre). Abre painel FLUTUANTE (#carteira, não tranca o mural): dia com ‹ ›,
  valor (padrão R$ 70, −10/+10, atalhos 50…150, toca para editar), anotação opcional e 3 botões que já gravam: 📲 Pix, 💵 Dinheiro,
  🧾 Na nota. Mostra total do dia + total por forma + lista com × para apagar. Coleção `carteira` {uid,porEmail,por,dia,valor,
  forma,obs,em}; regras: cada um lê/cria/apaga só a própria (admin lê todas). Ouve só com o painel aberto.
- Botão 🔎 Consultar = permissão `consultar` (antes: só quem está em "Quem carrega").
- PERMISSÕES DE TELA (06/12, `PERMS` + `PERMS_GRUPOS` + `PERMS_PADRAO` no comum.js; painel mostra em 4 grupos com explicação):
  prioridade, mudarDia (anterior/seguinte; padrão = marcar), postit, verTelefone, verWhats, verEndereco (sem = só o bairro),
  verMapa (Maps/Waze), verFoto (sem = "📄" no lugar da foto e "Ver detalhes"), verPasta (pasta 📁), verNormas (📜).
  Padrão quando não estão gravadas = LIGADAS (como era antes). São só de tela (escondem; não são garantidas pelas regras);
  lancar/editarTodas/marcar/lixeira/apagar/pasta continuam garantidas pelas regras do Firebase.
- Nova entrega: foto da nota OPCIONAL (desde 18/11; cartão sem foto mostra "sem foto") + fotos extras; contagem de notas na loja/depósito
  (mínimo 1); prioridade (cartão vermelho no topo); dia padrão Hoje; turno padrão "Qualquer turno";
  nome e sobrenome como na nota (obrigatórios); telefone com DDD; contatos extras; bloqueia mesmo telefone no mesmo dia.
- Formulário de nova entrega em blocos (caixas com faixa colorida em cima): "📄 Nota e produtos" (foto, notas, produtos),
  "👤 Cliente" (nome, telefone, contatos, bairro, condomínio, rua, número, AP), "🚚 Dia e turno da entrega" (prioridade,
  dia, turno) e "💰 Frete" (valor, ajuste, pagamento); observação por último.
- Painel → Ajustes → "Loja e entregas" (`config/geral`, `geralDe`/`GERAL_PADRAO` no comum.js): nome da loja, valor do
  condomínio (padrão 100), quem carrega (padrão Tiago, Bruno) e os botões de produtos. Mural lê ao abrir.
- Bairro: precisa ser escolhido da tabela (sugestões sem acento). Valor travado da tabela (`config/fretes`, editável no
  painel; valor null = "a consultar", aí pede valor combinado). Caixinha "É condomínio": tabela até R$ 100 vira R$ 100;
  acima de 100 fica a tabela. Ajuste −50 a +50 sempre com o vendedor que mudou.
- Pagamento do frete: cobrar na entrega, já pago no Pix, dinheiro junto com a nota, frete na nota (Bruno lança; faixa vermelha
  "Frete na nota" embaixo da foto; conta como já pago), por conta do vendedor (com nome).
- Turno "Depois das HH:MM": faixa roxa com relógio "🕒 Só depois das HH:MM" no cartão e no detalhe (sempre, não muda com a hora).
- Cores de local: Loja = azul fraquinho (#cfe5fb), Depósito = marrom (#7a4a21), iguais nos dois temas (etiquetas, produtos, notas, formulário).
- Endereço em 3 campos: Rua (só letras: números são tirados ao digitar), Número (só números, obrigatório, ou "Sem número")
  e "AP ou quadra e lote" (opcional, letras e números). Grava `rua`, `numero`, `semNumero`, `complemento` e também
  `endereco` = "Rua, Número" (ou "Rua, S/N") para o resto do app. Entregas antigas: `separarEndereco` divide ao editar
  (número que estava no complemento vai para o Número). Mapa (Google Maps/Waze) usa só rua e número.
- Cartão organizado em blocos: no alto turno + situação; bloco "👤 Cliente" (nome, "📍 endereço · complemento — Bairro"
  com bairro em azul, 🏢 condomínio, botões "📋 Copiar endereço" e "🗺️ Maps", telefone e outros contatos, cada um com
  "📋 Copiar"); bloco "📦 Nota e produtos" (notas na loja/depósito e um produto por linha com o lugar); depois Obs.,
  post-its, caixa do valor e "por Ana · às 14:32". Coluna da esquerda: foto, frete na nota, flecha, quem carregou.
  REGRA: copiar endereço leva SÓ rua e número (`enderecoRua`): nunca AP/complemento nem bairro, também no detalhe.
  Telefone e contatos: botão verde do WhatsApp (`waLink`: https://wa.me/55+DDD+número, abre conversa nova) + "📋 Copiar", no cartão e no detalhe.
  O WhatsApp abre com a mensagem já escrita (`msgWA` → `montarMsg` do comum.js, `?text=`); a pessoa revisa e aperta enviar.
  O TEXTO É EDITÁVEL PELO BRUNO no painel → Ajustes → "Mensagem do WhatsApp" (`config/mensagem`: pix, texto, textoCobrar,
  textoOutro; vazio = texto padrão `MSG_PADRAO`). Palavras trocadas: {nome} {cliente} {apresentacao} {loja} {valor} {pix}
  {cobrar} (linha da parte de cobrança; some se o frete já está pago; linhas com {pix} somem sem chave). Prévia e contador
  de letras no painel (aviso acima de 700). {apresentacao} = "Meu nome é {quem manda}, freteiro da {loja}." ("freteiro" para
  o Bruno e função entregador; os outros só "da {loja}"). Nunca pôr valores internos (ajuste/vendedor) no texto padrão.
  Pix de cada freteiro (`config/mensagem.pixPor` {Nome: chave}, um campo por nome de "Quem carrega"): na mensagem de quem
  manda vai o Pix dele (`pixDoFreteiro`, pelo primeiro nome); vazio = Pix da loja.
  O Maps/Waze também pesquisa SÓ rua e número (`enderecoMapa` = `enderecoRua`), sem bairro; se cair longe, põem o bairro na hora.
  Entregas antigas (sem `rua`): se o número ficou depois de "casa" ou no complemento, `enderecoRua` acha e junta; número de quadra/lote não conta. Detalhe da entrega tem botão fixo "← Voltar para o mural" no alto.
  Botão voltar do celular: com uma janela aberta (detalhe, formulário, menus) ele fecha a janela e fica no mural
  (`abrirSheet` põe um passo no histórico; `fechar` desfaz; `popstate` fecha). Sem janela aberta: 1º voltar mostra "Toque em voltar
  de novo para sair do mural" (passo `frBase` criado no 1º toque na tela, `baseArmada`), 2º voltar sai.
- Flecha de direção embaixo da foto: ← azul (Araçá até Terra de Areia), → vermelha (Guará até Nova Tramandaí),
  ↑ cinza (centro e resto; Zona Nova é cinza). Pendentes com mesma flecha ficam juntas em cada turno. Editável na tabela.
- Caixa grande do valor no pé do cartão (pendente/problema; entregue fica como antes), cor pela forma de pagamento:
  "💰 Cobrar R$ X" (todos veem), "R$ X pago no Pix", "junto com a nota", "frete na nota", "por conta do vendedor Fulano".
  Embaixo: "Tabela R$ 70 + R$ 10 de Ana" (ajuste em amarelo), condomínio ou valor combinado. Sem "Ver valores": só a forma
  de pagamento, sem valor (e sem ajuste). Valor/ajuste/pagamento saíram das etiquetas do meio nesses cartões.
- 🆕 ENTREGA NOVA (28/12, pedido do Bruno): cartão lançado há no MÁXIMO 20 MIN (28/12, `NOVA_MS`; a faixa some sozinha, conferido a cada 30 s) por OUTRA pessoa (`ehNova`: pendente, criadoPorUid/Email ≠ eu) ganha
  faixa verde "🆕 ENTREGA NOVA · lançada às HH:MM por Nome" + contorno verde piscando; bolinha verde no dia que tem nova. Some quando a pessoa
  abre o detalhe (`marcarVista`, localStorage `fr_vistas`, só neste celular, limpa após 3 dias). Chegou nova com o mural aberto (snapshot,
  `idsConhecidos`) = aviso verde no alto (#novaav, `avisarNova`, 20 s, vibra) com "Ver" (vai ao dia e rola até o cartão). Sem regra nova.
- Linha "por Ana · às 14:32" no cartão: hora em que foi lançada (`criadoEm`; se não foi hoje, "29/10 às 14:32").
- Quem carregou: nomes do painel (padrão Tiago e Bruno), no menu ao segurar o cartão; aparece embaixo da foto.
  Embaixo do "🚚 Tiago" vai, bem pequena, a hora em que marcaram (`carregadoEm`, `horaCurta`; outro dia = "12/11 14:34").
  "🚚 Minhas entregas — Nome": as pendentes que a pessoa marcou com o próprio nome (primeiro nome do cadastro; Thiago = Tiago,
  `ehMinha`) sobem para uma seção no topo, ACIMA DE TUDO (acima de "Ficaram para trás" e da Prioridade; inclui as atrasadas
  dela), SÓ no celular dela; para os outros a ordem não muda.
  Ao marcar "Entregue" sem ninguém em "Quem carregou", grava como carregador quem marcou (se o primeiro nome dele estiver
  na lista de carregadores do painel); se já tinha alguém marcado, não muda.
  Marcar "Entregue" numa entrega de dia que já passou pergunta: "✓ Entreguei hoje" (muda `data` para hoje) ou
  "📅 Entreguei no dia DD/MM (esqueci de marcar)" (mantém a data). Assim o Acerto e os Valores ficam no dia certo.
- Observação da nota (23/11): caixa VERMELHA (.obsnota) "📝 Obs.: …" no cartão e no detalhe, SEMPRE inteira (sem cortar com "...",
  quebra linha, mantém as linhas digitadas).
- Embaixo do campo "AP ou quadra e lote" (22/11): caixa azul fixa (.apdica) orientando o vendedor a perguntar se é elevador ou
  escada (R$ 20 por andar por item, pago antes; sofá grande/side by side/risco não sobem; anotar na Observação).
- Prioridade no formulário (22/11): marcando "⬆ Prioridade" aparece a caixa vermelha (#fprioaviso) "📞 Ligue para o freteiro para ver
  se ele vai conseguir colocar essa entrega na frente das outras. Caso contrário, a prioridade será ignorada." + aviso rápido.
- Domingo (21/11): no formulário, escolhendo um dia que cai no domingo aparece a caixa laranja "☀️ Domingo: os freteiros fazem as
  entregas só depois das 15h. Avise o cliente." (#fdomingo) + um aviso rápido na hora em que escolhe.
- Menu ao segurar o cartão (quem pode marcar): "← Dia anterior" e "Dia seguinte →" lado a lado (anterior = data −1, mesmo se cair no passado).
- Avisos do dia (21/11): botão "🌦️ Avisos" no topo do mural SÓ para o Bruno (admin) liga/desliga "🌧️ Está chovendo" e
  "📦 Muitas entregas hoje" (`config/alerta` {chuva:{dia,por,em}, cheio:{...}}; vale só no dia gravado, amanhã desliga sozinho;
  mural ouve com onSnapshot). Ligado: quem não é admin toca "+ Nova entrega" e vê "Antes de lançar" com o aviso ("Entendi,
  lançar a entrega" / Cancelar). Entrega lançada para HOJE com aviso ligado grava `alertas:['chuva','cheio']` + `alertaDia`;
  cartão e detalhe mostram faixa azul com nuvens chovendo (animação CSS) "Lançada com chuva: pode não ser entregue hoje" e/ou
  faixa laranja "📦 Lançada com muitas entregas no dia…" (some quando entregue ou se mudar de dia). Regras: nada novo.
- Problema: motivo em faixa vermelha grande no topo do cartão; motivos cadastráveis (`config/motivos`).
- "🚛 Vai vir outra nota do caminhão (não entregar ainda)": caixinha no bloco da nota do formulário (`aguardaCaminhao`).
  No cartão, etiqueta amarela/preta "🚛 AGUARDAR CAMINHÃO / NÃO ENTREGAR" embaixo da foto; no detalhe, faixa amarela no alto.
  Marcar entregue pede confirmação; menu ao segurar (quem pode editar): "🚛 Chegou a nota do caminhão (liberar)".
  "🚛 Nota vem do caminhão" (21/11, `soCaminhao`): segunda caixinha logo embaixo, igual à de cima mas LARANJA
  (etiqueta "Nota vem do caminhão / Não entregar", faixa no detalhe, confirmação ao marcar entregue, "A nota chegou no caminhão (liberar)").
- Botão "🔎 Consultar" no topo do mural: só para o Bruno (admin) e quem está na lista "Quem carrega" do painel (Tiago),
  pelo primeiro nome (`podeConsultar`). Escolhe uma data (atalhos Ontem/Anteontem/Há 1 semana/Há 1 mês) e o mural abre nela;
  datas com mais de 45 dias são buscadas uma vez (`antigas`). Faixa roxa "🔎 Consultando …" com "Voltar para hoje" quando a data
  está fora da faixa de dias. É só esconder o botão: as regras deixam qualquer membro ler as entregas.
- Entregues descem para "Entregues" minimizadas (uma linha: ✓ nome · bairro · quem carregou); um toque abre no tamanho normal, botão "▴ Minimizar" fecha de novo (só na memória da página). Faixa de dias vai até ~3 meses para a frente.
- Pasta "Produtos que vão com outras notas" (`notasjuntas`, por dia): cada item tem várias fotos + detalhe;
  "Entregue, arquivar" leva para "📦 Arquivados".
- Fotos com mais de 60 dias são apagadas quando o Bruno abre o mural/painel.
- Contador de uso do plano grátis (`uso/{dia}`, estimativa): aviso amarelo 70% e vermelho 90%, só para o Bruno.
- Painel → Valores: gráfico por dia (entregues), totais e tabela por pessoa; entrega com problema não conta em nada.
- Painel → Acerto (só o Bruno): escolhe o dia; entregas ENTREGUES desse dia (`data`) agrupadas por quem carregou, com
  cliente, bairro, como pagou e valor. "💵 Para receber dele" = cobrado na entrega em dinheiro + dinheiro junto com a nota;
  nas "Cobrado na entrega" o Bruno toca 💵 Dinheiro ↔ 📲 Pix (`acertoPix`) se o cliente pagou no Pix na hora. Pix antes,
  frete na nota e por conta do vendedor aparecem à parte. Botão "✓ Recebi R$ X de Fulano" grava `acertadoEm` nas entregas
  (Desfazer apaga). Grupo "Sem quem carregou" pede para marcar no mural. Problema/pendente não entram.
  Se o freteiro tem Pix próprio, o "📲 Pix dele" cobrado na entrega também entra no "Para receber dele" (caiu na conta dele).
- Avisos no Telegram e Google Agenda (painel → Ajustes, tudo em `privado/avisos`, coleção só do admin): (1) pessoas = nome → Gmail
  (Bruno, "Quem carrega", Gerente, Estoquista + extras); (2) `regras` por tipo {pessoas:[nomes ou '__criador' = quem lançou a
  nota], agenda, email}: `nova`, `entregue`, `alteracao`, `problema:<motivo>` (um por motivo de config/motivos) e
  `problema:__outro`; (3) `lembrete` (min antes do turno) e `turnos` {manha:['08:00','12:00'],...}.
  Robô `_agenda/Codigo.gs` (Apps Script na conta do Bruno, a cada 5 min, REST do Firestore com o token dele, LÊ TUDO do painel):
  nova = evento no dia/turno (convidados; lembrete só se o Bruno estiver marcado); entregue/alteração/problema = evento que apita
  na hora (evento começa em +10 min, 2 alarmes para o Bruno: 8 e 0 min antes; o celular às vezes demora para baixar o evento
  e o alarme de 2 min já tinha passado, por isso não apitava). SÓ GOOGLE AGENDA: e-mail foi tirado a pedido do Bruno (sem escopo send_mail). Quem fez a alteração não é avisado.
  Botão "🔔 Enviar teste" (painel → Ajustes): grava `privado/teste` {pedidoEm, para}; o robô (`testeDoPainel`) cria o evento
  "🔔 Teste do Mural de Fretes" e responde no mesmo doc {feitoEm, para, erro} (PATCH pelo REST); o painel mostra a resposta
  ou avisa se o robô não respondeu em 7 min. Problema: motivo novo = novo aviso, o
  velho vira "↺ Trocado"; resolvido = "✔ Resolvido". Registro por entrega em propriedades `e_<id>` (st, pb, pev, ev, visto);
  histórico já avisado em `hvistos`; folga de 10 min no "desde" (relógio dos celulares).
  Tirar alguém: botão × ao lado do nome (menos o Bruno) apaga o Gmail e tira de todas as regras, salvando na hora.
  Pôr alguém sem digitar: botões "+ Nome" com os ativos de Pessoas (`usuarios`, id = Gmail) que ainda não estão na lista; preenche a
  linha vazia de mesmo primeiro nome (ou Gerente se a função for gerente) ou cria uma linha nova. "Quem lançou a nota" já é
  automático (Gmail do login de quem lançou, `criadoPorEmail`).
  Quem está DESATIVADO em Painel → Pessoas (`usuarios.ativo == false`) nunca recebe aviso, nem como "quem lançou a nota".
  POR QUE o Bruno não recebia aviso: o lembrete do evento é antes do turno (ex.: 7h30) e as entregas são lançadas depois; e o dono
  da agenda não recebe convite. Solução: os avisos na hora apitam 2 vezes (lembretes 8 e 0 no evento do Bruno, que começa em +10 min).
  TELEGRAM (16/11, porque o Google Agenda não apitava no Xiaomi do Bruno mesmo com tudo certo): `privado/avisos` ganhou
  `canais` {agenda, telegram} (chips "Avisar por"), `tgToken` (código do robô criado no @BotFather, colado no painel) e
  `tgCod` {Nome: código aleatório do link}. Link de cada pessoa: `https://t.me/<bot>?start=<código>` (botões "📲 Mandar no
  WhatsApp" / "📋 Copiar link"; Bruno = "Abrir no meu Telegram"). O robô (`telegramConferir`, a cada 5 min) faz getMe (grava
  `privado/telegram.bot`/`erro`) e getUpdates (offset em `tg_off`): "/start código" liga a pessoa em `privado/telegram.ids`
  {Nome: chat id} e responde "✅ Pronto". `telegramPara` manda a mensagem na hora para os marcados na regra com Telegram ligado
  (nova entrega também, com dia e turno; quem fez a mudança e desativados não recebem). Teste manda `nomes` e o robô responde `tg`.
  × de uma pessoa tira também o código e o Telegram dela. Dados do cliente passam pelo Telegram (escolha do Bruno).
  Projeto no script.google.com: "MuralDeFretes" (17/11; os "Projeto sem título" eram cópias e devem ser apagados). Precisa do
  appsscript.json com os oauthScopes (sem eles: erro 403 ACCESS_TOKEN_SCOPE_INSUFFICIENT) e, ao autorizar, marcar TODAS as caixinhas.
  18/11: o robô NÃO convida mais ninguém na Agenda (os convites chegavam por e-mail): eventos só na agenda do Bruno (quando ele
  está marcado na regra e o canal Agenda ligado); as outras pessoas recebem SÓ pelo Telegram.
  Telegram funcionando desde 17/11 (robô @muralfretes_colombo_bot, Bruno ligado e teste chegou). Mudança no Codigo.gs = Bruno cola de
  novo (link raw do GitHub) e salva; quem recebe = só no painel.
- 🔔 NOTIFICAÇÕES NO CELULAR (16/12, pedido do Bruno, pelo GitHub Actions; o robô do Google/Telegram continua igual): botão "🔔/🔕 Notificações"
  no topo do mural (todos): `ligarNotif` pede permissão, registra `avisos-sw.js` com escopo `./avisos/` (só mostra a notificação e abre o mural;
  não guarda páginas; NÃO é o sw.js antigo), inscreve com a chave pública VAPID (lida de `config/push`, criada pelo robô na 1ª vez; privada em `privado/vapid`) e grava `push/{sha do endpoint}`
  {uid,email,nome,endpoint,p256dh,auth,aparelho,em}; localStorage `fr_push`/`fr_push_dia` (regrava 1x por dia). iPhone só com o mural na tela de início.
  Robô `_avisos/avisar.js` (Node, `web-push`) rodado por `.github/workflows/avisos.yml` a cada 5 min (GitHub atrasa 5-20 min; "Run workflow" roda na hora):
  lê com a conta de serviço (ÚNICO segredo: FIREBASE_CONTA) e manda com VAPID (privado/vapid; NÃO apagar privado/vapid nem config/push). Usa as MESMAS regras do painel
  (`privado/avisos`: emails por nome, regras nova/entregue/alteracao/problema:*, `__criador`) + canal `canais.celular` (chip "📱 Celular"); quem fez a mudança
  (pelo histórico) e desativados não recebem. Memória em `privado/robopush` {ultima, hvistos, reg}; 1ª vez só guarda (não avisa o antigo).
  Teste do painel grava também `celular:[nomes]`; o robô responde `pushEm/push/pushErro`. Painel mostra quem ligou (#avpush, coleção push).
  Inscrição morta (404/410) é apagada. Regra nova `match /push/{id}`. Teste local: tpush (mural) e mock do fetch (robô); push de verdade não dá aqui.
  Codigo.gs: corrigido o filtro do aviso "alteração" (desde 13/12 os nomes das ações mudaram; precisa colar de novo para valer).
- 🤖 LER NOTA COM IA (18/12, TESTE, SÓ O BRUNO): no formulário de nova entrega do mural, botão roxo "📷 Ler nota ou papel com IA" (#fia, só `me.admin`; 18/12: lê também o PAPEL ANOTADO DE CANETA pelo vendedor, torto ou de lado; campo `valor_frete` só aparece na caixa para conferir, não muda o frete).
  `obterFoto(1500,.85)` → vira a foto da nota (como o 📷 normal) → `chaveDaNota` (BarcodeDetector, no máximo 4 s: CODE-128/QR da NF-e → chave de 44 números →
  número da nota; dados do cliente NÃO vêm na chave) → `lerNotaIA` manda direto do celular para o Gemini (v1beta generateContent, header
  x-goog-api-key, JSON com `responseSchema` NOTA_IA_FORMATO, temperatura 0, 2.5-flash sem "pensar" (thinkingBudget 0); prazos `buscaPrazo`: lista 12 s; leitura em FILA (preferido 40 s → gemini-2.5-flash → gemini-flash-latest → 2.5-flash-lite, 30 s cada; 404/500/503/prazo passa para o próximo e guarda o que funcionou); 19/12: o Google respondeu "gemini-2.5-flash is no longer available to new users… use models/gemini-3.5-flash-lite" e os flash 3.x maiores estouravam o prazo → fila começa em gemini-3.5-flash-lite (flash-lite primeiro na `listarModelos` e no painel), segue a sugestão "use models/X" do erro do Google, prazos 30 s/25 s, `fr_gemini_v`='3' esquece o modelo guardado antes; cada modelo é tentado em 3 MODOS (`fr_gemini_modo`: 0 = v1beta com responseSchema+thinking, 1 = v1beta só temperatura + pedido de JSON no texto, 2 = v1 igual ao 1) porque a chave AQ.… listava os modelos (200) mas dava 404 no envio; erro final mostra "Google disse <status>: <mensagem>"; JSON é recortado do 1º { ao último }; ao 1º erro chama `listarModelos` (lista NA HORA os modelos da chave, com páginas; flash estável primeiro) e tenta até 3 dela — 18/12 a chave nova (AQ.…) dava 404 em gemini-2.5-flash; 401 = chave errada; erro final mostra [tentei… · lista…] para print; painel-novo "Salvar e testar" agora TESTA cada modelo com um texto curto e guarda o 1º que responde; Gemini 3+ vai com thinkingLevel low (400 por causa do thinking = repete sem); `IA_ESTADO.modelo` aparece na caixa; contador de segundos na caixa — 18/12 travava para sempre no Xiaomi) → `preencherIA` preenche nome/sobrenome, telefone, rua (sem número),
  número, complemento, bairro (só se bater com UM da tabela; senão fica vermelho para escolher), produtos (local em branco) e observação;
  campos preenchidos ficam roxos (.iafill) + caixa .iabox com nº/data da nota e cidade. Dia, turno, frete, loja/depósito e notas: ele escolhe.
  Chave: painel-novo → Ajustes → ⚙ Sistema → "🤖 IA da nota (teste)" (localStorage `fr_gemini_key`, SÓ no aparelho; nunca no código/Firebase);
  "Salvar e testar" lista os modelos e guarda o melhor Flash estável em `fr_gemini_modelo` (404 = apaga e escolhe de novo). Atalho no Início do
  painel-novo e `index.html#lernota` abre o formulário já com a câmera. Anota "Leu uma nota com IA" no histórico. Faixa grátis: o Google pode usar
  os dados; para liberar a vendedores/lojas: backend (ex.: Cloudflare Worker) com a chave + limite por usuário + plano pago. Não copiado para lojas/.
  CUPOM NFC-e DA COLOMBO (19/12, foto do Bruno): cliente = "CONSUMIDOR IDENTIFICADO"; dados do cliente no "OBS: OV… Vendedor… #### Obs: <cliente> ####
  End: <loja>"; as últimas linhas "End: AV. PARAGUASSU, 2252 … CENTRO … 95555000" são da LOJA e são SEMPRE ignoradas (prompt + trava no `preencherIA`:
  rua Paraguassu = apaga rua/número/complemento/bairro Centro; tira o "End: …Paraguassu…" do fim da observação).
  🎓 "TREINO" DA IA (19/12): `lerNotaIA` manda junto `pistasNota()` = produtos de GERAL.produtos, bairros da TABELA e as 20 últimas correções
  (`IA_EXEMPLOS`, doc `privado/iaexemplos` {lista:[{campo,ia,certo,em}]}, máx. 40, carregado em entrar só para o admin). Correção = campo que a IA
  preencheu (`iaLido` = `fotoLida()` logo após `preencherIA`) e o Bruno mudou antes de salvar (`guardarCorrecoesIA`). Painel-novo → 🤖 IA → "🎓 O que a
  IA já aprendeu" (lista, × por item, "Apagar tudo" com 2 toques). Sem regra nova (privado = admin). Canhoto ainda SEM treino: o Bruno vai mandar foto
  de exemplo de como preencher (20/12).
  🧾 CANHOTOS (18/12, SÓ O BRUNO, SEPARADO DA ENTREGA a pedido dele: "são duas atividades distintas"): botão "🧾 Canhotos" no topo do mural
  (#ucanhoto, só admin), atalho no Início do painel-novo e `index.html#canhoto`. Tela própria (`abrirCanhotos`, #canscr): "📷 Ler canhoto com IA",
  "✍️ Digitar sem foto", lista por mês (‹ ›) com busca, e em cada um 🖼️ Foto / 📋 Copiar / ✏️ Editar / Apagar (toca 2x). Campos CANHOTO_CAMPOS: nota,
  emissao, ov, filial, doc (CPF/CNPJ formatado), valor (R$), bairro. Prompt CANHOTO_IA_TEXTO: só o nº da nota é impresso; o resto SÓ se estiver de
  caneta (senão vazio); data da emissão = a do lado DIREITO embaixo do nº da nota (não a data de entrega do lado esquerdo). `lerComIA(blob,texto,formato)`
  é a função comum (lerNotaIA usa ela). Coleções `canhotos/{id}` {campos…, mes:'AAAA-MM', em, atualizadoEm, por, temFoto} e `canhotofotos/{id}` {foto}
  (regras: só admin). Mesmo nº de nota no mês pede "Guardar mesmo assim".
  19/12 (foto do Bruno): CANHOTO_IA_TEXTO diz a POSIÇÃO de cada campo de caneta na tira de cima: 1 O.V. = canto de cima à esquerda (sobre
  "RECEBEMOS DE"); 2 bairro = meio de cima; 6 CPF = meio, faixa de baixo ("IDENTIFICAÇÃO E ASSINATURA"); 4 filial = alto da caixa da direita, em cima
  de "NFE"; 5 nº da nota = impresso "Nº 000…"; 3 emissão = caixa da direita, embaixo do Nº/SÉRIE. Ignora o resto da nota (abaixo do tracejado).
  VALOR DO CANHOTO PELO BAIRRO (`CANHOTO_VALORES`, só do canhoto, NÃO mexe na tabela de fretes): Centro 50, Praia do Barco 80, Capão Novo 80,
  Arroio Teixeira 90, Curumim 100, Terra de Areia 150 (`valorCanhoto`, sem acento; também ao digitar o bairro). Treino do canhoto: correções vão
  para o mesmo `privado/iaexemplos` com campo "🧾 <nome>" (`pistasCanhoto`; `pistasNota` ignora essas). Não mexe em nenhuma entrega. Histórico: "Guardou/Editou/Apagou um canhoto".
- Histórico de alterações (painel → Histórico, só o Bruno): o mural grava em `historico` (função `registrar`, chamada no `salvar`
  e no apagar) {entregaId, cliente, dia, acao, mudancas:[{campo,antes,depois}], por, porEmail, uid, em}. Compara com a cópia do
  servidor (`servidor`, de cada snapshot), ignora vazio = "não". Regras: cria só em nome próprio, ninguém muda/apaga, só admin lê.
  Entregas novas também gravam `criadoPorEmail` (para o aviso "quem lançou a nota").
  13/12 ("toda ação"): `anotar(acao,titulo,dia,id,repete)` / `anotarEntrega` gravam também ações sem campo mudado: pasta (nota nova,
  foto, detalhe, arquivar, tirar), carteira (anotou/apagou), avisos do dia (liga/desliga), motivo novo, e, por entrega: abriu
  WhatsApp, Google Maps/Waze, ligou, copiou endereço/telefone (no máximo 1 vez a cada 10 min por entrega). `nomeAcao` dá nome certo
  (Marcou quem carregou, Mudou o dia, Pôs post-it, Prioridade, Liberou caminhão; resto = "Editou a entrega"). Igual em `lojas/`.
  Sem regra nova (mesmos campos; entregaId vazio para o que não é entrega; painel mostra "· dia DD/MM").
- Painel → Ajustes organizado em blocos que abrem e fecham (`details.sec`, lembra os abertos em localStorage `painel_secs`),
  em 3 grupos: 🔔 Avisos (✈ Telegram, 👥 Quem recebe cada aviso, 🧪 Testar, 📅 Google Agenda), 🚚 Mural (💬 Mensagem do
  WhatsApp, 🏪 Loja e entregas, 🗺️ Tabela de fretes, ⚠ Motivos) e ⚙ Sistema (📊 Uso do plano, 🧹 Fotos antigas).
  Os blocos de avisos têm cada um um botão "Salvar avisos" (`data-avsalvar`, todos salvam tudo de privado/avisos).
- Login: SÓ `signInWithPopup` (comum.js `entrarComGoogle`). NÃO usar signInWithRedirect: com site em github.io e login em
  firebaseapp.com os navegadores separam a memória e dá "Não foi possível processar a solicitação devido à falta do estado
  inicial" (aconteceu com um vendedor em 18/11). Popup bloqueado = mensagem pedindo para tocar de novo.
  Plano B (18/11, o Andres no Chrome voltava sempre para a tela de entrar): "Não consegue entrar? Receber um link no e-mail" na
  tela de entrar do mural (`mandarLinkEmail` no comum.js, e-mail guardado em localStorage `fr_email_link`; ao abrir pelo link,
  o comum.js termina o login com signInWithEmailLink e limpa o endereço; sem e-mail guardado, pergunta). Precisa do provedor
  E-mail/senha com "Link do e-mail (login sem senha)" ligado no Firebase (passo do Bruno). Regras: só exigem email_verified (ok).
  DESLIGADO em 18/11 a pedido do Bruno: `LOGIN_POR_EMAIL = false` no comum.js esconde o botão (código e Firebase ficam prontos;
  para religar é só pôr true e trocar o ?v=).
- APK para Android (18/11, para mandar a um vendedor): `MuralDeFretes.apk` na raiz (link
  https://brunolemosxd.github.io/frete-rapido/MuralDeFretes.apk). Projeto em `_apk/` (Gradle, AGP 8.7.3, androidbrowserhelper 2.5.0,
  Trusted Web Activity: abre o mural pelo Chrome, por isso o login do Google funciona; WebView NÃO serve, o Google bloqueia login nela).
  Pacote `io.github.brunolemosxd.muralfretes`. Sem assetlinks.json (ficaria na raiz do site = repositório do OrçaOn, não misturar),
  então aparece uma barrinha com o endereço no alto. Chave de assinatura NÃO está no repo (era temporária): se gerar APK novo com
  outra chave, a pessoa precisa desinstalar o antigo antes. Como gerar: SDK (platforms;android-34, build-tools;34.0.0) +
  `MF_KEYSTORE=... MF_KEYPASS=... gradle assembleRelease` em `_apk/`. Como o app só abre o site, mudanças no mural chegam sozinhas.
- PLAY STORE (13/12, PRONTO PARA ENVIAR; é o app DAS LOJAS, o mural do Bruno NÃO vai para a loja e não muda): pasta `_playstore/`
  (TWA, pacote `br.com.fretelemos.muraldefretes`, abre `https://brunolemosxd.github.io/frete-rapido/lojas/`, targetSdk 36), AAB assinado em
  `_playstore/pacote/MuralDeFretesLojas-1.0-versao1.aab`, fotos da loja do mural das lojas em `_playstore/imagens/` (`node lojas/_teste/gerar-fotos-play.js`),
  guia com textos e respostas em `_playstore/PLAYSTORE.md`. Páginas `lojas/privacidade.html` e `lojas/excluir-conta.html` (links na tela de entrar do
  mural das lojas e no painel → Dúvidas). COBRANÇA POR FORA (decisão do Bruno 13/12): o app das lojas NÃO mostra preço, "Assinar" nem link de pagamento
  (regra da Play); acabou o teste = "fale com o responsável" + e-mail; o Bruno libera no lojas/admin.html. Chave de UPLOAD (`mural-upload.jks`) NÃO está
  no repo (com o Bruno). Falta (Bruno): Play Console, Gmail de teste com loja liberada para o revisor; opcional assetlinks.json na raiz (= repo do OrçaOn).
  As antigas `privacidade.html`/`excluir-conta.html` da raiz continuam (mural do Bruno).
- VERSÃO PARA VENDER (09/12, pasta `lojas/`, ver `lojas/LEIA-ME.md`): app separado do mural da loja do Bruno (que NÃO muda), para
  outras lojas, com projeto Firebase NOVO `mural-de-fretes-lojas` (criado 09/12, config já no `lojas/comum.js`, regras publicadas).
  Decisões do Bruno: a loja dele continua no mural atual; cada loja se cadastra sozinha ("Criar minha loja") e o dono é o administrador;
  preço R$ 49,90/mês ou R$ 499/ano com 30 dias grátis (bloqueio pelas regras: criadaEm + 30 dias ou pagoAte). `lojas/admin.html` = só o
  Bruno: lista as lojas e libera +1 mês/+1 ano. `lojas/comum.js` é cópia adaptada (col() = lojas/{LOJA}/coleção, carregarPerfil via
  membros/{gmail}, criarLoja, situacaoLoja); `lojas/index.html` e `lojas/painel.html` são cópias adaptadas (sem Telegram/Agenda/domingo/
  Colombo; normas editáveis). Painel das lojas tem a aba "❓ Como usar" (passo a passo em blocos que abrem, cada um com FOTO da tela marcada com números (`lojas/ajuda/*.jpg`, geradas por `node lojas/_teste/gerar-ajuda.js`; regerar se a tela mudar) + "💡 Exemplo"; caixas "💡 Exemplo" também no alto de cada bloco de Ajustes e em Pessoas; cartão "👋 Primeira vez aqui?" em Pessoas até o dono tocar "Já sei usar", localStorage `lojas_ajuda_vista`). Teste: `node lojas/_teste/testar-lojas.js`. Botão azul fixo no cabeçalho (13/12, `.trocar`): no mural "⚙️ Painel de Edição" (só admin, #upainel) e no painel "🚚 Mural de Fretes" (título do painel = "Painel de Edição"). Pagamento "💳 Cartão na entrega" (13/12, `cartao` em PAGAMENTOS do lojas/comum.js): caixa "💳 Cobrar R$ X no cartão", WhatsApp com linha própria do cartão; no Acerto vai para "💳 No cartão (cai na maquininha)", fora do "Para receber dele"; o chip do "Cobrado na entrega" roda Dinheiro → Pix → Cartão (`acertoPix` = true ou 'cartao', sem mudar as regras). QR CODE DO PIX (13/12): na nova entrega, com "Já pago no Pix" marcado, o botão "📲 Mostrar o QR Code do Pix" abre `mostrarPixQR` (tocar no chip NÃO abre mais sozinho, pedido do Bruno) (janela própria .pixov, não fecha o formulário) com chips da loja (`MSG.pix`) e de cada freteiro (`pixPor`, já marca quem carrega), QR + "Copiar o Pix copia e cola" com o valor do frete; `chavePix` tira a chave do texto, `pixCopiaCola` monta o código (conferido com pix-utils e lendo o QR); biblioteca `lojas/qrcode.js` (qrcode-generator 1.4.4, MIT, local);  A janela tem "📋 Copiar a chave Pix" (só a chave; celular sem +55), "Copiar o Pix copia e cola" e "💬 Mandar a chave no WhatsApp do cliente" (wa.me com o telefone do formulário, chave + nome + copia e cola). MENSAGEM DO WHATSAPP FÁCIL (13/12, painel das lojas → Ajustes): prévia de WhatsApp presa no alto (`#mprevbox`, encolhe enquanto digita, partes automáticas em amarelo com `<mark>`, chips Frete a pagar / Já pago / Para outra pessoa), 3 passos numerados (Pix, mensagem, parte do pagamento) e botões amarelos (`.tok`) que põem ETIQUETAS no cursor: o editor é `div.ed` contenteditable (os textareas #mtexto/#mcobrar/#moutro ficam escondidos e guardam o texto com {nome} etc.; `edSet`/`edGet`/`TOK_ROT`); o dono NUNCA vê chaves {}, só etiquetas amarelas (ex.: "👤 Nome do cliente") que se apagam inteiras; sem a etiqueta do pagamento aparece aviso vermelho; mensagem para outra pessoa fica em "👥 …" que abre. PAINEL DAS LOJAS COM A CARA DO PAINEL NOVO (13/12, pedido do Bruno): `lojas/painel.html` = 3-way merge (git merge-file: base painel.html,
  lojas/painel.html, painel-novo.html) + ajustes: col() no lugar de db.collection (menos `membros`), sem passo do Telegram, "Olá, <nome do dono>" (#iola),
  cartão "👋 Primeira vez aqui?" no Início, atalho "❓ Como usar" (aba ajuda continua; painel.html#ajuda abre nela), dono = LOJA_DADOS.dono no lugar de
  ADMIN_EMAIL. Teste e gerar-ajuda usam o menu de baixo (#bnav). ATENÇÃO: mudança no mural do Bruno NÃO vai sozinha para
  `lojas/` (são cópias); se for útil para as lojas, repetir lá. Falta: cobrança automática pela Play Store (Cloud Functions) e apontar
  o app da Play (`_playstore/`) para `lojas/` quando for vender.
- Câmera DENTRO do mural (18/11, Moto G35 "bugava" ao tirar foto: abrir o app da câmera fazia o Chrome ser fechado e a página
  recarregar): `obterFoto(max,q)` abre tela preta com a câmera (getUserMedia, câmera de trás), botão amarelo redondo tira a foto,
  "🖼️ Galeria" escolhe uma pronta (input #file SEM capture), "✕ Cancelar". Usada no formulário (#fbtn, +Outra foto) e na pasta
  (`pegarFoto`). Põe um passo no histórico (frCam): o voltar do celular fecha só a câmera. Sem permissão: explica o cadeado 🔒.
- "📜 Normas" no topo do mural (TODOS veem, 22/11; botão amarelo destacado e letras grandes, 18px): janela com abas "🌐 Site Colombo" (resumo da política de frete do
  colombo.com.br em `NORMAS_SITE`: até onde vai a entrega, agendamento, na hora de receber, montagem, vale para quê) e
  "🏪 Nossa loja" (`NORMAS_LOJA`, abre primeiro): escada (assina canhoto antes, paga R$ 20 por andar por item antes de subir,
  antes de subir o cliente combina tudo com o gerente (a frase "Colombo não se responsabiliza" foi tirada em 23/11); NÃO sobe por escada sofá muito grande/pesado, side by side ou produto de risco), devolução por insatisfação ou por não passar no elevador = 2 fretes, descarte cobrado no local, não levamos embalagens, só entrega
  com alguém para assinar (outra pessoa recebe = cliente faz Pix antes ou deixa o dinheiro, senão não entrega); só entrega
  depois que o cliente atende o celular; montar/desmontar para passar só pago e se souber, máquina de lavar não; não tiramos móveis do lugar (só o produto da loja) nem passamos por cima de
  bancadas/risco; TV só no pé (cobrado),
  nunca painel na parede; itens grandes (sofá, cama, side by side) = vendedor orienta o cliente antes da compra; mesa de
  mostruário = vendedor tira o tampo do pé antes. Faixa verde "🤝 Normas combinadas com o gerente Jonas" no alto da aba. O Bruno vai acrescentando.
- PAINEL NOVO (10/12, em teste, o Bruno ainda vai aprovar): `painel-novo.html` = cópia do painel.html com cara mais fácil (gerado a partir
  do painel.html: menu embaixo 🏠 Início / 👥 Equipe / 💵 Dinheiro / ⚙️ Ajustes; Início com resumo de hoje, "Deixe tudo pronto" (loja, tabela,
  Pix, equipe, Telegram) e atalhos; perguntas de uma tela (nome da loja; Pix em partes: tipo CPF/CNPJ/Celular/E-mail/Aleatória com máscara e conferência dos números, nome de quem recebe (só letras, nome e sobrenome) e banco em botões; grava `pix` = "chave (Tipo) · Nome · Banco" e `config/mensagem.pixInfo` {tipo,chave,nome,banco} com merge); cadastrar pessoa em 3 passos com cartões de função; ao EDITAR fica tudo numa tela só, com a função logo embaixo do nome;
  acerto em cartões "Fulano tem que te entregar R$ X"). O botão "Painel" do mural (index.html) já abre o painel-novo.html (10/12, pedido do Bruno); o painel.html antigo NÃO mudou e continua no ar. Se aprovado de vez, passa a ser o painel.html
  (e mudanças no painel.html feitas antes disso precisam ir para o novo também).
- 🗺️ ROTA (10/12): em "🚚 Minhas entregas" (2+ entregas, hoje ou dias seguintes, perm verMapa) botão "Montar a melhor rota no Google Maps": pega o GPS,
  acha os endereços no mapa grátis OpenStreetMap (Nominatim, 1 por segundo, guardado em localStorage `fr_geo`), ordena por grupo
  (prioridade → manhã/qualquer → tarde → "depois das"; prioridade com "depois das" fica no grupo "depois das"), caminho mais curto
  (vizinho mais perto + 2-opt) e abre o Google Maps com até 10 paradas por link (parte 2, 3...). Ordem guardada só no celular
  (`fr_rota`, vale para o dia da rota), "ver rota"/"tirar ordem". Endereço não achado vai no fim do grupo com aviso. Na lista: segurar ☰ e arrastar muda a ordem (grava `manual`), cada parada mostra "✓ achei no mapa" / "≈ achei a rua" / "⚠ não achei" + link "conferir 📍" + botão "✏️ Corrigir" (`corrigirParada`: "📍 Estou na casa do cliente agora" = GPS, ou digitar o endereço e escolher entre até 5 achados; guarda em `fr_geo` pela chave `geoChave(e)`, só neste celular; não muda a entrega; sugestões ordenadas pela distância, até 35 km; "✓ Usar assim mesmo" manda o texto para o Google, `r.txt`).
- ↕ ORDENAR (11/12): botão "↕ Ordenar: …" embaixo do título do dia (2+ entregas abertas), só neste celular (localStorage `fr_ordem`,
  `ORDENS`/`abrirOrdenar` no index.html): Por turno (normal), Por lado (flecha), Lado e turno juntos, Por bairro, Por quem carrega,
  Por pagamento (cobrar primeiro), Loja ou depósito, Por vendedor, Lançadas primeiro, Lançadas por último. Prioridade, Minhas entregas,
  Ficaram para trás e Entregues continuam no lugar de sempre. Não foi copiado para `lojas/`.
- 13/12 (pedido do Bruno: "as mesmas alterações no meu mural"): o mural do Bruno ganhou o mesmo que as lojas: botão azul fixo
  `.trocar` ("⚙️ Painel de Edição" no mural → painel-novo.html; "🚚 Mural de Fretes" no painel.html e painel-novo.html, título "Painel de Edição");
  pagamento "💳 Cartão na entrega" (`cartao` em PAGAMENTOS do comum.js, Acerto com "💳 No cartão (cai na maquininha)" e chip Dinheiro → Pix → Cartão,
  nos dois painéis); QR Code / chave Pix (`mostrarPixQR`, `qrcode.js` na raiz, só pelo botão "📲 Mostrar o QR Code do Pix"; nome de quem recebe
  = 2ª parte do texto do Pix "chave · Nome · Banco", cidade CAPAO DA CANOA); editor da mensagem com etiquetas (igual às lojas) no painel.html e
  painel-novo.html. PIX SEM NOME INVENTADO + LINK (13/12): o nome de quem recebe só aparece se estiver escrito no texto do Pix ("chave · Nome · Banco",
  `nomeDoPix`); sem nome o código usa RECEBEDOR e a mensagem não põe 👤. "💬 Mandar o link do Pix no WhatsApp" manda o link da página `pix.html`
  (raiz, serve mural e lojas; `PIX_PAGINA`) com o código depois do # (`*` vira %2A por causa do negrito do WhatsApp): a página confere o CRC,
  mostra valor, botão verde "📋 Copiar código Pix", passo a passo e QR. "💬 Mandar só o código copia e cola" manda só o código.
  CHAVES PIX NO INÍCIO DO PAINEL NOVO (13/12): o cartão "Chaves Pix (loja e freteiros)" (sempre ✓, tudo opcional) mostra uma linha por chave e abre
  `listaPix()` (loja + cada nome de "Quem carrega", "+ Pôr chave" / "✏️ Mudar" / "Tirar"); `perguntaPix(alvo,daLista)` é o mesmo passo a passo
  para a loja (grava `pix` + `pixInfo`) ou para um freteiro (grava `pixPor[nome]` + `pixInfoPor[nome]`).
  Botão "+ Cadastrar Pix de alguém da equipe" (`escolherPessoaPix`): 1) função (Freteiro = "Quem carrega", depois as FUNCS: Gerente, Vendedor,
  Entregador, Estoquista; "ninguém ainda" se vazia; "Outros" só se houver) 2) a pessoa (ativos de `usuarios` com a função) → `perguntaPix`.
  Chave gravada pelo nome (`chaveDoNome`: reaproveita chave de mesmo primeiro nome); o mural acha pelo primeiro nome (`pixDoFreteiro`).
  ATENÇÃO: o texto padrão de cobrança (`MSG_PADRAO.textoCobrar`) ainda diz "Não aceitamos cartão" (não mudei sem o Bruno pedir).
- Tema claro/escuro/automático no topo.
- Ícone e nome na tela de início do celular: "Mural de Fretes", ícone "MF" branco + faixa amarela + 🚚 em fundo azul
  (`mf-32/180/192/512.png`, `manifest.json` com display "standalone": o ícone abre numa janela própria, sem as páginas de outros sites para trás;
  se o login do Google falhar nesse modo, voltar para "browser"). Sem isso o celular
  pegava o ícone do OrçaOn (raiz do mesmo site). O cabeçalho do app continua "Frete Rápido". Nome definitivo/Play Store: o Bruno vai ver.

## Como trabalhar
- Seguir a skill `.claude/skills/frete-rapido/SKILL.md`: teste pronto (`node .claude/skills/frete-rapido/testar.js --saida <pasta>`,
  Firebase de mentira em `fakefb.js` com entregas de exemplo) e lista de conferência antes de subir.
- Antes de mexer, ler o trecho envolvido. Depois: `node --check` nos scripts e testar com Playwright usando um Firebase
  falso (sem rede): bloquear gstatic/googleapis e injetar um `window.firebase` de mentira com collection/doc/where/
  onSnapshot (com docChanges)/set (merge e FieldValue.increment)/update/delete; abrir com `file://`.
- Não dá para testar aqui: Firebase de verdade, regras no servidor, câmera, Google Maps/Waze, notificações.
  Avisar o Bruno do que não foi testado.
- Ao entregar: dizer em poucas linhas o que mudou, o que NÃO foi testado, o passo manual do Bruno (com link) e os links do mural e do painel.

## Pendências / ideias que o Bruno pode pedir
- Coluna D da planilha de fretes ("FRETE NA …") ficou cortada na foto; só a coluna "FRETE NA HORA" foi usada.
- Linha "Condomínio entre Rainha do Mar e Curumim (Centro)" na tabela ficou redundante com a caixinha (pode apagar no painel).
- Esconder também o valor de cada entrega de gerente/vendedores (hoje só o total do dia é exclusivo do Bruno).
- Mural antigo dentro do Claude (artifact) e a branch `claude/editar-mural-fretes-l4jyqr` no repositório do OrçaOn
  (cópia antiga, pasta `frete-rapido/`) podem ser apagados se o Bruno quiser.
