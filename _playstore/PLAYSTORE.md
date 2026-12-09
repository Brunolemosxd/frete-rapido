# Mural de Fretes na Play Store — tudo pronto para enviar

Preparado em 09/12/2026. **Nada disso muda o mural que a loja usa hoje**: são arquivos novos (esta pasta e as páginas
`privacidade.html` e `excluir-conta.html`). O app da loja abre o mesmo site de sempre.

## O que já está pronto
| Item | Onde |
|---|---|
| Pacote do app (AAB, versão 1.0, código 1) | `_playstore/pacote/MuralDeFretes-1.0-versao1.aab` |
| Nome do pacote (não muda nunca mais) | `br.com.fretelemos.muraldefretes` |
| Chave de envio (upload) | NÃO fica no GitHub. Foi entregue ao Bruno: `mural-upload.jks` + senha. Guardar no Google Drive. |
| Política de privacidade | https://brunolemosxd.github.io/frete-rapido/privacidade.html |
| Exclusão de conta | https://brunolemosxd.github.io/frete-rapido/excluir-conta.html |
| Ícone 512×512 | `_playstore/imagens/icone-512.png` |
| Imagem de destaque 1024×500 | `_playstore/imagens/destaque-1024x500.png` |
| Fotos da tela (1080×1920) | `_playstore/imagens/tela-1 … tela-6` |
| Projeto Android | `_playstore/` (Gradle, AGP 8.11.1, targetSdk 36, androidbrowserhelper 2.5.0) |

Impressão digital SHA-256 da chave de UPLOAD (para conferência):
`DF:35:5A:12:30:6B:F9:34:DE:CD:A1:23:48:68:C3:B1:57:74:8B:91:C8:7F:65:32:27:CA:B7:09:28:9F:CE:CE`

## Textos da ficha da loja (copiar e colar)
**Nome do app:** Mural de Fretes

**Descrição curta (até 80 letras):**
Organize as entregas da loja: vendedores lançam, freteiros entregam, você controla.

**Descrição completa:**
O Mural de Fretes organiza as entregas (fretes) da sua loja em um só lugar, no celular de toda a equipe.

📋 Vendedores lançam a entrega com a foto da nota, os produtos, o endereço e o telefone do cliente.
🚚 Freteiros veem as entregas do dia separadas por turno e pelo lado da cidade, com os botões de WhatsApp (mensagem pronta), Google Maps e Waze.
✅ Marque entregue ou problema com um toque. Quem carregou e a hora ficam registrados.
💰 Valor do frete pela tabela de bairros, com a forma de pagamento: Pix, dinheiro, na nota ou por conta do vendedor.
💼 Carteira do freteiro: anote cada frete recebido e veja o total do dia.
🗑️ Lixeira com o motivo de quem excluiu.
📜 Normas da loja sempre à mão para toda a equipe.
🔐 Cada pessoa entra com a conta Google e só faz o que o administrador liberar.
📊 Painel do administrador: acerto com os freteiros, valores do mês, histórico de alterações e avisos pelo Telegram.

Uso interno: só entra quem foi cadastrado pelo administrador da loja.

**Categoria:** Empresa (Business) · **Tags:** entregas, logística
**E-mail de contato:** brunolemosxd@gmail.com · **Site:** https://brunolemosxd.github.io/frete-rapido/

## Respostas dos formulários do Play Console
**Acesso ao app (App access):** "Todo o app precisa de login". Dar ao revisor um Gmail de TESTE cadastrado no painel
(ex.: criar `muraldefretes.teste@gmail.com`, cadastrar em Painel → Pessoas como Vendedor) e escrever:
"Toque em Entrar com Google e use a conta muraldefretes.teste@gmail.com, senha: (a senha do Gmail de teste)."

**Anúncios:** Não, o app não tem anúncios.

**Segurança dos dados (Data safety):**
- Coleta dados? **Sim.** Compartilha com terceiros? **Sim** (Telegram, só se o administrador ligar os avisos).
- Criptografado em trânsito: **Sim**. O usuário pode pedir exclusão: **Sim** (link de exclusão de conta acima).
- Tipos de dados:
  - Informações pessoais → **Nome**, **Endereço de e-mail**, **Endereço** (do cliente), **Número de telefone** (do cliente):
    coletados, finalidade "Funcionalidade do app" e "Gerenciamento da conta"; obrigatórios.
  - Fotos e vídeos → **Fotos** (foto da nota): coletadas, "Funcionalidade do app", opcionais.
  - Informações financeiras → **Outras informações financeiras** (valor do frete e forma de pagamento): "Funcionalidade do app".
  - NÃO coleta: localização, contatos, mensagens, histórico de navegação, identificadores de publicidade.

**Classificação de conteúdo:** categoria "Utilitário / produtividade"; responder **Não** para violência, sexo, drogas,
jogos de azar, compras digitais (enquanto não houver cobrança), compartilhamento de localização. Interação entre usuários: Não.
**Público-alvo:** 18 anos ou mais. **App de notícias:** Não. **Apps governamentais:** Não. **Recursos financeiros:** Não.

## Passo a passo no Play Console (quando a conta da FRETE LEMOS estiver aprovada)
1. Play Console → **Criar app** → nome "Mural de Fretes", idioma Português (Brasil), **App**, **Gratuito** (ver "Cobrança" abaixo).
2. **Painel → Configurar o app**: preencher acesso ao app, anúncios, classificação, público-alvo, segurança dos dados,
   política de privacidade (link acima) e exclusão de conta (link acima), com os textos daqui.
3. **Ficha principal da loja**: textos acima + ícone, destaque e as 6 fotos de tela.
4. **Testes → Teste interno** → Criar versão → aceitar a **Assinatura de apps do Google Play** → enviar o arquivo
   `MuralDeFretes-1.0-versao1.aab` → Salvar → Revisar → Lançar. Adicionar a equipe como testadores para conferir.
5. **Tirar a barrinha do endereço** (opcional, mas deixa o app com cara de app): em Play Console → Configuração →
   **Integridade do app → Assinatura de apps**, copiar a "Impressão digital do certificado SHA-256" da **chave de assinatura do app**.
   Ela vai num arquivo `https://brunolemosxd.github.io/.well-known/assetlinks.json` — esse endereço é a RAIZ do site, que é o
   repositório do OrçaOn. Opções: (a) pôr o arquivo lá listando os dois apps (OrçaOn também vai precisar dele), ou (b) comprar
   um domínio só do mural. Decidir com o Bruno antes. Modelo do arquivo:
   ```json
   [{"relation":["delegate_permission/common.handle_all_urls"],
     "target":{"namespace":"android_app","package_name":"br.com.fretelemos.muraldefretes",
               "sha256_cert_fingerprints":["COLE_AQUI_A_IMPRESSAO_DA_CHAVE_DE_ASSINATURA_DO_GOOGLE"]}}]
   ```
6. Depois do teste interno: **Produção** → Criar versão (mesmo AAB) → Enviar para revisão.

## Como gerar uma versão nova do pacote (só se mudar algo do Android)
O conteúdo do mural atualiza sozinho (o app abre o site). Só precisa de AAB novo se mudar nome, ícone ou configuração Android:
aumentar `versionCode` em `_playstore/app/build.gradle`, ter o SDK (platforms;android-36, build-tools;36.0.0) e rodar em `_playstore/`:
`MF_KEYSTORE=/caminho/mural-upload.jks MF_KEYPASS=senha gradle bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`.
Se a chave de upload se perder: Play Console → Integridade do app → pedir redefinição da chave de upload.

## Cobrança: 1 mês grátis e depois pago (pedido do Bruno em 09/12/2026)
Ainda NÃO feito. Para isso funcionar de verdade:
1. **Assinatura com teste grátis no Google Play** (Play Console → Monetizar → Assinaturas): criar o plano com
   "Teste sem custo financeiro" de 1 mês. O Google cobra sozinho depois do teste e fica com 15%.
2. **O app precisa conferir se a pessoa pagou** (Google Play Billing pela Digital Goods API dentro do app), e o ideal é conferir
   também no servidor para ninguém burlar — isso usa Cloud Functions do Firebase.
3. **Quem paga é outra loja**: hoje o mural é de UMA loja só (a do Bruno). Para vender, cada loja precisa ter os dados separados,
   o próprio administrador e a própria tabela de bairros. O jeito seguro é fazer essa versão "para vender" num **projeto Firebase
   separado**, sem tocar no mural da loja do Bruno.
