# Mural de Fretes PARA LOJAS na Play Store: tudo pronto para enviar

Atualizado em 13/12/2026. Este app abre a **versão para vender** (`https://brunolemosxd.github.io/frete-rapido/lojas/`, projeto
Firebase `mural-de-fretes-lojas`). **O mural da loja do Bruno (`/frete-rapido/`) NÃO vai para a loja e não muda nada.**

## O que já está pronto
| Item | Onde |
|---|---|
| Pacote do app (AAB, versão 1.0, código 1) | `_playstore/pacote/MuralDeFretesLojas-1.0-versao1.aab` (já assinado com a chave de upload) |
| Endereço que o app abre | `https://brunolemosxd.github.io/frete-rapido/lojas/` |
| Nome do pacote (não muda nunca mais) | `br.com.fretelemos.muraldefretes` |
| Chave de envio (upload) | NÃO fica no GitHub. Está com o Bruno: `mural-upload.jks` + senha (a mesma de 09/12). Guardar no Google Drive. |
| Política de privacidade | https://brunolemosxd.github.io/frete-rapido/lojas/privacidade.html |
| Exclusão de conta e dados | https://brunolemosxd.github.io/frete-rapido/lojas/excluir-conta.html |
| Ícone 512×512 | `_playstore/imagens/icone-512.png` |
| Imagem de destaque 1024×500 | `_playstore/imagens/destaque-1024x500.png` |
| Fotos da tela (1080×1920, do mural das lojas) | `_playstore/imagens/tela-1 … tela-6` (geradas por `node lojas/_teste/gerar-fotos-play.js`) |
| Conta de organização | FRETE LEMOS, D-U-N-S 820409025 |

Impressão digital SHA-256 da chave de UPLOAD (para conferência):
`DF:35:5A:12:30:6B:F9:34:DE:CD:A1:23:48:68:C3:B1:57:74:8B:91:C8:7F:65:32:27:CA:B7:09:28:9F:CE:CE`

## Cobrança (decisão do Bruno em 13/12): por fora do app
- O app **não mostra preço, botão "Assinar" nem link de pagamento** (regra de pagamentos da Play: vender assinatura dentro do app
  exige o Google Play Billing).
- Cada loja tem 30 dias grátis. Quando acabam, o mural mostra "O período de teste grátis terminou. Para continuar usando, fale com o
  responsável pelo Mural de Fretes" + o e-mail de contato.
- O Bruno combina o pagamento com a loja por fora (WhatsApp/Pix) e libera em `https://brunolemosxd.github.io/frete-rapido/lojas/admin.html`.
- No Play Console o app é **Gratuito** e **sem compras no app**. Não falar de preço na ficha da loja.

## Textos da ficha da loja (copiar e colar)
**Nome do app:** Mural de Fretes

**Descrição curta (até 80 letras):**
Organize as entregas da loja: vendedores lançam, freteiros entregam, você controla.

**Descrição completa:**
O Mural de Fretes organiza as entregas (fretes) da sua loja em um só lugar, no celular de toda a equipe.

🏪 Crie a sua loja em um minuto e cadastre a equipe pelo Gmail de cada pessoa.
📋 Vendedores lançam a entrega com a foto da nota, os produtos, o endereço e o telefone do cliente.
🚚 Freteiros veem as entregas do dia separadas por turno, com os botões de WhatsApp (mensagem pronta), Google Maps e Waze.
✅ Marque entregue ou problema com um toque. Quem carregou e a hora ficam registrados.
💰 Valor do frete pela tabela de bairros e a forma de pagamento: Pix (com QR Code), dinheiro, cartão, na nota ou por conta do vendedor.
💼 Carteira do freteiro: anote cada frete recebido e veja o total do dia.
🗑️ Lixeira com o motivo de quem excluiu.
📜 Normas da loja sempre à mão para toda a equipe.
🔐 Cada pessoa entra com a conta Google e só faz o que o dono da loja liberar.
📊 Painel do dono: acerto com os freteiros, valores do mês, histórico de tudo o que foi feito e um passo a passo "Como usar".

🎁 30 dias grátis para experimentar.

**Categoria:** Empresa (Business) · **Tags:** entregas, logística
**E-mail de contato:** brunolemosxd@gmail.com · **Site:** https://brunolemosxd.github.io/frete-rapido/lojas/

## Respostas dos formulários do Play Console
**Acesso ao app (App access):** "Todo o app precisa de login". Criar um Gmail de TESTE (ex.: `muraldefretes.teste@gmail.com`),
abrir o mural das lojas com ele, tocar em **Criar minha loja** (ex.: "Loja Teste", cidade qualquer) e lançar 2 ou 3 entregas.
A loja de teste fica com 30 dias; antes de enviar, liberar +1 ano para ela no `lojas/admin.html` (assim não vence durante a revisão).
Escrever para o revisor:
"Toque em Entrar com Google e use a conta muraldefretes.teste@gmail.com, senha: (a senha do Gmail de teste). Essa conta é a dona
da loja de teste: vê o mural e, no botão Painel de Edição, o painel da loja."
(Se o Google pedir verificação em 2 etapas no Gmail de teste, desligar a verificação em 2 etapas dessa conta.)

**Anúncios:** Não, o app não tem anúncios.

**Segurança dos dados (Data safety):**
- Coleta dados? **Sim.** Compartilha com terceiros? **Não** (o Firebase é "prestador de serviço", não conta como compartilhar;
  WhatsApp/Maps/Waze só abrem quando a pessoa toca).
- Criptografado em trânsito: **Sim**. O usuário pode pedir exclusão: **Sim** (link de exclusão acima).
- Tipos de dados:
  - Informações pessoais → **Nome**, **Endereço de e-mail**, **Endereço** (do cliente), **Número de telefone** (do cliente):
    coletados, finalidade "Funcionalidade do app" e "Gerenciamento da conta"; obrigatórios.
  - Fotos e vídeos → **Fotos** (foto da nota): coletadas, "Funcionalidade do app", opcionais.
  - Informações financeiras → **Outras informações financeiras** (valor do frete e forma de pagamento): "Funcionalidade do app".
  - Atividade no app → **Outras ações** (histórico: quem lançou, mudou ou entregou): "Funcionalidade do app".
  - NÃO coleta: localização, contatos, mensagens, histórico de navegação, identificadores de publicidade.

**Exclusão de conta:** o app cria contas (cada loja se cadastra). Link de exclusão: o de cima. Dentro do app o link fica na tela
de entrar ("Excluir conta e dados") e no painel → Ajustes → Dúvidas e problemas.
Quando chegar um pedido de apagar a loja inteira: Firebase do projeto `mural-de-fretes-lojas` → Firestore → apagar o documento
`lojas/{código da loja}` (com as subcoleções) e os documentos de `membros` dessa loja. Prazo prometido: 15 dias.

**Classificação de conteúdo:** categoria "Utilitário / produtividade"; responder **Não** para violência, sexo, drogas,
jogos de azar, compras digitais, compartilhamento de localização. Interação entre usuários: Não.
**Público-alvo:** 18 anos ou mais. **App de notícias:** Não. **Apps governamentais:** Não. **Recursos financeiros:** Não.

## Passo a passo no Play Console (conta de organização da FRETE LEMOS)
1. Play Console → **Criar app** → nome "Mural de Fretes", idioma Português (Brasil), **App**, **Gratuito**.
2. **Painel → Configurar o app**: preencher acesso ao app, anúncios, classificação, público-alvo, segurança dos dados,
   política de privacidade e exclusão de conta (links acima), com os textos daqui.
3. **Ficha principal da loja**: textos acima + ícone, destaque e as 6 fotos de tela.
4. **Testes → Teste interno** → Criar versão → aceitar a **Assinatura de apps do Google Play** → enviar o arquivo
   `MuralDeFretesLojas-1.0-versao1.aab` → Salvar → Revisar → Lançar. Pôr o próprio Gmail como testador e instalar para conferir.
   (Conta de organização normalmente não precisa do teste fechado de 14 dias com 12 pessoas; se o Console pedir, ele avisa.)
5. **Tirar a barrinha do endereço** (opcional): Play Console → Configuração → **Integridade do app → Assinatura de apps**, copiar a
   "Impressão digital do certificado SHA-256" da **chave de assinatura do app**. Ela vai num arquivo
   `https://brunolemosxd.github.io/.well-known/assetlinks.json`, que fica na RAIZ do site = repositório do OrçaOn.
   Mandar a impressão digital para o Claude montar o arquivo (junto com o do OrçaOn). Modelo:
   ```json
   [{"relation":["delegate_permission/common.handle_all_urls"],
     "target":{"namespace":"android_app","package_name":"br.com.fretelemos.muraldefretes",
               "sha256_cert_fingerprints":["COLE_AQUI_A_IMPRESSAO_DA_CHAVE_DE_ASSINATURA_DO_GOOGLE"]}}]
   ```
6. Depois do teste interno: **Produção** → Criar versão (mesmo AAB) → Enviar para revisão.

## Como gerar uma versão nova do pacote (só se mudar algo do Android)
O conteúdo do mural atualiza sozinho (o app abre o site). Só precisa de AAB novo se mudar nome, ícone, endereço ou configuração Android:
aumentar `versionCode` em `_playstore/app/build.gradle`, ter o SDK (platforms;android-36, build-tools;36.0.0) e rodar em `_playstore/`:
`MF_KEYSTORE=/caminho/mural-upload.jks MF_KEYPASS=senha gradle bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`.
Se a chave de upload se perder: Play Console → Integridade do app → pedir redefinição da chave de upload.
