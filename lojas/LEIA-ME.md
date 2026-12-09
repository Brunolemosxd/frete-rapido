# Mural de Fretes — versão para VENDER (várias lojas)

Pasta `lojas/` = app novo, separado do mural da loja do Bruno (que é o `index.html` da pasta de cima e não usa nada daqui).
Endereço: https://brunolemosxd.github.io/frete-rapido/lojas/ · painel da loja: `lojas/painel.html` · página do Bruno: `lojas/admin.html`.

## Como funciona
- Qualquer pessoa entra com o Google. Sem loja → tela "Criar minha loja" (nome + cidade) → vira DONA (administradora) e ganha
  **30 dias grátis** (`lojas/{id}.criadaEm`). Cada Gmail fica em uma loja só (`membros/{gmail}` → `lojaId`).
- Dados de cada loja em `lojas/{id}/...` (entregas, fotos, usuarios, config, historico, carteira, notasjuntas, uso, privado).
- O dono cadastra a equipe no painel (grava `lojas/{id}/usuarios/{gmail}` + `membros/{gmail}`), a tabela de bairros (começa vazia),
  as normas (Painel → Ajustes → Normas da loja; `config/normas.texto`, linha com # = título) e tudo o que o mural da loja do Bruno tem.
- Fora desta versão (por enquanto): avisos Telegram/Google Agenda (dependem do robô na conta Google do Bruno), aviso de domingo,
  normas do site Colombo, contador do plano grátis.
- **Assinatura**: R$ 49,90/mês ou R$ 499/ano. Passados os 30 dias, as REGRAS do Firebase bloqueiam a loja (não dá para burlar pelo celular);
  o dono vê "Quero assinar". O Bruno libera em `lojas/admin.html` (+1 mês / +1 ano → `pagoAte`). Cobrança automática pela
  Play Store fica para depois (precisa de Cloud Functions).

## O que o Bruno precisa fazer (uma vez)
1. https://console.firebase.google.com → **Adicionar projeto** → nome `mural-de-fretes-lojas` → pode desligar o Google Analytics → Criar.
2. **Authentication** → Começar → **Google** → Ativar → escolher o e-mail de suporte → Salvar.
   Depois: Authentication → Configurações → **Domínios autorizados** → Adicionar `brunolemosxd.github.io`.
3. **Firestore Database** → Criar banco de dados → **modo de produção** → local **southamerica-east1 (São Paulo)**.
4. Firestore → **Regras** → apagar tudo → colar o arquivo `lojas/firestore.rules` → **Publicar**.
5. ⚙ **Configurações do projeto** → Seus apps → ícone **</>** (Web) → apelido "Mural Lojas" → Registrar →
   copiar o bloco `firebaseConfig` e mandar para o Claude colocar no `lojas/comum.js` (onde está 'COLOCAR').

## Testar sem internet
`node lojas/_teste/testar-lojas.js <pasta-das-fotos>` (Firebase de mentira em `lojas/_teste/fakefb-lojas.js`:
dono em teste, vendedora, entregador, pessoa sem loja, loja vencida, loja paga, superadmin).
