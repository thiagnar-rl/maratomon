# Histórico de alterações — Forja Arcana (antigo Maratomon TCG)

Todas as mudanças do site, da mais nova para a mais antiga. Cada item corresponde a um ou mais commits no GitHub.
Site publicado: https://forja-arcana.vercel.app

---

## 08/12/2026

### TikTok oficial: @forja.arcanatcg
- Botão **"Siga no TikTok"** no rodapé de todas as páginas e no topo do Estúdio de unboxing (link com `?origem=site`).
- O @ padrão do Estúdio (placar, legenda e capa vertical) agora é **@forja.arcanatcg**.

### Estúdio de unboxing (para TikTok, Reels e Shorts)
- Nova página **`/estudio`** (link no rodapé): escolha a coleção, o produto e quanto pagou; adicione as cartas que saíram digitando o número (ou por foto da carta). Mostra o **valor de cada carta em reais** (preço do Brasil quando houver), o **total** e o **lucro ou prejuízo**.
- **Modo placar**: tela cheia vertical com o ranking das cartas e o total, para filmar no fim do vídeo.
- **Legenda automática** com gancho, as 3 melhores cartas com preço, chamada para comentar e hashtags (inclui a coleção em português e em inglês) — botão Copiar.
- **Capa do vídeo** 1080×1920 gerada na hora (cartas, total e lucro/prejuízo, com o @), para salvar ou enviar direto ao TikTok.
- Quem está logado guarda as cartas do unboxing numa pasta "Unboxings" da coleção. A sessão fica salva no aparelho até começar outra.
- **Origem do cadastro**: links com `?origem=tiktok` (ex.: no link da bio) ficam registrados na conta criada, para medir quantas contas vieram de cada rede.

## 04/12/2026

### Coleções do TCG completas e atualizadas sozinhas
- **Segunda fonte automática (Pokémon TCG API)**: quando a TCGdex (fonte principal) ainda não tem todas as cartas ou imagens de uma coleção, o site completa sozinho com a Pokémon TCG API — cartas faltando entram na lista e as imagens que faltavam aparecem, **sem precisar mexer no código a cada lançamento**. Coleções completas não fazem nenhuma chamada extra.
- **Cartas que só existem na segunda fonte** ganham página própria, com raridade, ilustrador e preços do TCGplayer e da Cardmarket.
- **Coleção lançada que a TCGdex ainda nem cadastrou** aparece mesmo assim na lista do TCG, na série certa, com logo oficial e todas as cartas.
- **Atualização mais rápida**: catálogo renovado a cada 6 h (antes 12 h) e, todo dia às 08:17, o agendamento diário renova tudo de uma vez — uma coleção nova entra no site no máximo um dia depois do lançamento.
- Se uma base pública ainda não listar todas as cartas, a página da coleção avisa quantas estão faltando, em vez de parecer completa.
- Auditoria antes da mudança: das 221 coleções, 12 estavam incompletas no site (228 cartas e 49 imagens faltando, como My First Battle, Radiant Collection, kit Lycanroc e algumas promos).

## 03/12/2026

### Login voltou a funcionar e o banco não pausa mais
- **Causa do erro ao entrar**: o Supabase (banco e contas) no plano grátis **pausa o projeto depois de 7 dias sem uso**. Com ele pausado, ninguém conseguia entrar. O projeto foi **reativado** pelo painel do Supabase; nenhum dado foi perdido.
- **Para não acontecer de novo**: nova rota `/api/manter-ativo` e um **agendamento diário da Vercel** (`vercel.json › crons`, todo dia às 08:17 de Brasília) que faz uma consulta leve ao banco. Conta como uso, então o projeto não pausa mais. Grátis no plano Hobby.
- **Mensagem mais clara**: se o servidor das contas estiver fora do ar, a tela de entrar agora diz isso, em vez de mostrar um erro técnico em inglês.

## 18/11/2026 (noite)

### Importar PDF em grade e arquivos de outros apps (18/11, 22h)
- **PDF em grade** (relatórios com várias cartas por linha, como o "Cartas que tenho" de apps de coleção): o site agora separa as colunas, entende cada carta pelo selo **"#número"**, pega o **nome da coleção** do título da seção (inclusive quando continua na página seguinte), o **idioma** (Português/Inglês…), a **versão** ([HOLO], [REV], Poké Ball…) e ignora raridade, preço, "TENHO" e "Verificado". Antes as colunas saíam misturadas numa linha só. Testado com um PDF real de 50 páginas e 246 cartas de 13 coleções: 246 lidas, todas com nome, coleção e idioma, e uma amostra de 42 cartas de todas as coleções identificada 100% certa no site publicado. Selos como "SET STAMP" e "POKEMON DAY" viram a versão da carta, não o nome.
- **Planilhas de outros apps**: coluna **"Link da Liga"** completa número/total e sigla da carta; coluna **"Status"** (Tenho/Falta) — arquivos de faltantes sugerem salvar numa **nova lista de desejos**. Testado com CSV real de 3.727 cartas.
- **Coleções de promos** ("Mega Evolution Promos", "Scarlet & Violet Promos") passam a ser encontradas.
- PDFs até 60 MB e até 6.000 cartas por importação; identificação 4× mais rápida (pedidos em paralelo, com nova tentativa automática); filtros **Todas / Conferir / Não encontradas** na revisão.

### Importar e exportar: todos os tipos de arquivo validados (18/11, noite)
- **Importar aceita e reconhece pelo conteúdo** (não só pela extensão): **Excel (.xlsx, todas as abas), CSV/TSV, PDF, imagem (print de lista ou foto de carta, inclusive HEIC do iPhone), lista da Liga Pokémon** (`1 Charizard ex (199/165) [QUALIDADE=NM] [IDIOMA=PT] [EXTRAS=foil]`) **e texto**. CSV salvo pelo Excel no Windows (acentos em Windows-1252) agora é lido certo. PDF escaneado e imagens passam pelo leitor de texto no próprio aparelho. Excel antigo (.xls) mostra como converter.
- **Cabeçalhos em português e inglês** (Nome/Name, Número/Card Number, Sigla/Set Code, Qualidade/Condition, Extras/Foil…), escala de qualidade da Liga (M/NM/SP/MP/HP/D) e linhas de tabela com coleção, idioma e condição depois do número.
- **Novo visual da importação**: área grande para escolher ou **arrastar o arquivo para qualquer lugar da página**, atalhos por tipo (Excel, CSV, PDF, Imagem, Liga, Texto) que abrem o seletor já filtrado, botão "Colar da área de transferência" e mensagens claras de erro. A escolha de arquivo agora usa o seletor nativo do navegador (mais confiável no iPhone). Dá para conferir a lista antes de entrar na conta; depois de entrar, ela volta.
- **Exportar**: Excel, CSV, PDF e Imagem em botões grandes, quadro **"Vai levar as cartas para a Liga Pokémon?"** que gera a **lista no formato da Liga** (qualidade, idioma e foil/reverse), lista de texto simples e cartão de **arquivo pronto com Salvar e Enviar** — no celular o arquivo não se perde mais por bloqueio de download.
- Testes automáticos de ponta a ponta (navegador Chrome) com cada tipo de arquivo: CSV com acentos do Windows, Excel, PDF exportado pelo site, lista da Liga, texto, arrastar e soltar, salvar na coleção e exportar Excel/CSV/PDF/Imagem/Liga.

### Minha coleção 2.0: scan, importação, exportação, link compartilhável e conquistas de TCG
- **Novo painel "Sua coleção vale"**: valor total em reais, variação em 7 dias, **"Vale hoje × Valia ao entrar × Desde que entraram"** (lucro ou prejuízo desde que cada carta entrou), quantas cópias e cartas diferentes, % com preço do Brasil, divisão por **idioma** (🇧🇷 PT, 🇺🇸 EN…), maior alta da semana, cópias sem preço pago e botão para esconder os valores (👁️).
- **Progresso por coleção (set)**: cada coleção mostra logo, sigla, **% da base** (ex.: 44/217, faltam 173) e **% com secretas**, valor e as cartas que você tem. "Ver as que faltam" abre a coleção já filtrada.
- **Marcação nas grades de cartas**: quem está logado vê "✓ x2" nas cartas que já tem, as que faltam ficam apagadinhas, e há filtros **Todas / Tenho / Faltam** (coleções e páginas de Pokémon).
- **Scan pela câmera** (`/colecao/escanear`): moldura de carta, lanterna, leitura do número (ex.: 025/165), da sigla e do nome **no próprio aparelho** (a foto não é enviada), confirmação com preço, quantidade, idioma, condição e versão, e scans em sequência com "desfazer". Também aceita foto da galeria ou digitar "Pikachu 025/165". Botão flutuante 📷 no celular.
- **Importar** (`/colecao/importar`): cole uma lista (padrão Pokémon TCG Live "4 Pikachu ex SSP 57", "1 Charizard ex (199/165) PT"…) ou envie **Excel (.xlsx), CSV ou .txt**. O site identifica cada carta, mostra outras opções quando há dúvida, deixa buscar à mão, escolher idioma/condição e somar quantidades na pasta escolhida.
- **Exportar e compartilhar**: Excel, CSV, PDF, **imagem** (cartas mais valiosas, pronta para postar) e lista de texto (com número/total ou padrão TCG Live), com ou sem preços — de toda a coleção, de uma pasta, da lista de desejos ou das **faltantes de uma coleção**. **Link compartilhável** público: a lista vai dentro do próprio link (nada fica salvo em servidor).
- **Pastas e decks**: busca, ordenação, idioma e versão por carta, **modo Selecionar** (mover em lote, trocar idioma, remover várias), e botões de escanear/importar/exportar dentro da pasta.
- **Cada carta guarda** idioma, versão (Foil, Reverse, 1ª edição…) e o **preço do dia em que entrou** (cartas antigas foram preenchidas com o histórico de preços).
- **22 novas conquistas de coleção TCG** (aba "Coleção TCG" em Minha jornada e faixa no painel): cópias (1 a 1.000), cartas diferentes, coleções, 25/50/75/100% de uma base, master set, valor (R$ 100 a R$ 10.000), idiomas, primeiro deck, alertas, primeiro scan, scanner turbo e primeira importação — com aviso de "Conquista desbloqueada!".
- **Banco de dados**: migração `supabase/007_colecao_pro.sql` (colunas `language`, `variant`, `added_brl`), já aplicada.
- **Novas rotas**: `/api/tcg/identify` (acha a carta por número/total, sigla ou nome, em inglês e português), `/api/tcg/sets` e `/api/tcg/sets/[id]`, `/api/colecao/imagem`.
- **Segurança**: Next.js atualizado de 16.0.10 para **16.4.6**, que corrige falhas graves (inclusive execução remota de código) publicadas para as versões anteriores.

## 18/11/2026

### Conquistas, sequência de dias, Pokédex, alertas de preço e valor da coleção (tudo numa publicação só)
- **Conquistas no anime** (`/minha-jornada#conquistas`): 51 medalhas em 4 grupos — episódios (1, 10, 50, 100, 250, 500, 1000 e todos), sequência de dias (3, 7 e 30 seguidos), cada uma das 28 temporadas completas (com a arte do Pokémon da temporada) e cada série completa. Medalhas bloqueadas mostram barra de progresso.
- **Sequência de dias 🔥:** o site guarda em que dias a pessoa marcou episódios (usa a data `watched_at` que já existia no banco, sem mudar tabelas). Mostra a sequência atual, o recorde e um chip 🔥 no topo do site.
- **Aviso "Conquista desbloqueada!"** aparece no canto da tela quando a pessoa ganha uma medalha nova (na primeira visita só registra as que já tinha, sem chuva de avisos).
- **Pokédex** (`/pokemon`, novo item no menu): os 1025 Pokémon com busca por nome/número e filtro por região.
- **Página de cada Pokémon** (`/pokemon/pikachu` etc.): tipo, geração, altura, peso, descrição; **todas as cartas dele** com preço em reais, filtros e ordenação; destaque da **mais cara e da mais barata**; **episódios do anime** com o nome dele no título e as temporadas em que é destaque. Tem título, descrição, imagem de compartilhamento e dados estruturados para o Google, e entrou no `sitemap.xml`. As páginas são geradas na primeira visita (não na publicação), para não gastar espaço na Vercel. O número da Pokédex na página da carta agora leva para a página do Pokémon.
- **Alerta de preço:** botão **"🔔 Avisar quando baixar"** na página de cada carta. A pessoa escolhe o preço (sugestão: 10% abaixo do preço de hoje) e a carta vai para a lista de desejos com esse preço-alvo (a lista é criada sozinha se não existir). Quem não tem conta é convidado a criar uma. Um **sino 🔔 com contador** aparece no topo do site quando alguma carta chega no preço (confere no máximo a cada 30 minutos). Aviso por e-mail fica para quando o site tiver domínio próprio.
- **Valor da coleção em reais com preço do Brasil:** a coleção agora usa o menor preço do MYP Cards quando a carta está à venda no Brasil (antes usava o internacional convertido). Mostra **quanto a coleção subiu ou caiu em 7 dias** (▲/▼ em R$ e %), quantas cartas têm preço do Brasil e a variação de cada carta. Nova seção **"🔔 Alertas de preço"** em `/colecao#alertas`.
- **Mais rápido:** os preços da coleção eram buscados uma carta por vez; agora vêm em lotes de 60 numa chamada só.

### Economia de espaço na Vercel (plano grátis)
- **Aviso recebido:** "75% of Deployment Storage used" (limite grátis de 10 GB). No plano Hobby não há cobrança: se passar do limite, a Vercel apaga publicações antigas e pode travar novas publicações até liberar espaço.
- **Causa:** cada publicação gerava as 1.361 páginas de episódios na hora da montagem (~145 MB de ~177 MB por publicação), e ontem foram muitas publicações seguidas.
- **Correções:**
  - os episódios agora são montados **na primeira visita** e guardados por 1 dia (`generateStaticParams` vazio + `revalidate`). Cada publicação caiu de **~177 MB para ~32 MB** (−82%);
  - novo `vercel.json` com `ignoreCommand`: commits que só mexem em documentação (`CHANGELOG.md`, `README.md`, `LEGAL.md`, `*.cmd`) **não geram publicação**;
  - **política de retenção na Vercel** (Settings › Build and Deployment › Deployment Retention Policy): publicações canceladas, com erro e de pré-produção ficam **1 dia**; de produção, **1 semana** (antes: 30 dias). A publicação atual do site nunca é apagada. Uso no momento da mudança: 8,16 GB de 10 GB.
- **Política para toda a conta da Vercel (thiagnar-rl):** a mesma retenção (1 dia para canceladas, com erro e pré-produção; 1 semana para produção) foi aplicada também nos projetos `thamarasantanaadvocacia` e `thamara-santana-advocacia`. No `thamarasantanaadvocacia` também foi ligado o "Ignored Build Step" para pular publicações de commits só de documentação (`*.md`, `*.cmd`). Regra para os próximos projetos: retenção curta, sem publicação para mudanças só de documentação, páginas geradas sob demanda e mudanças agrupadas (sem commits de teste).
- Arquivos: `src/app/episodios/[slug]/page.tsx`, `vercel.json` (novo).

## 17/11/2026

### Anime dublado dentro do site (sem ir para o YouTube)
- O usuário não quer que ninguém saia do site: **removido o botão "Assistir dublado no app do YouTube"** (entrada logo abaixo).
- **Novo player** (`src/components/youtube-dub-player.tsx`): usa a API do player do YouTube e, nos vídeos com várias dublagens, **procura a faixa de áudio em português e troca sozinho**, no celular e no computador; quando consegue, desliga a legenda automática e mostra o selo "🇧🇷 Dublado" no canto do vídeo. Tenta por ~6 s (as faixas aparecem depois que o vídeo começa) e confirma de novo quando o vídeo volta a tocar.
- Importante: a troca de faixa usa funções internas do player do YouTube (não documentadas). Se o YouTube não permitir em algum aparelho, o vídeo toca normalmente e aparece o aviso "Ficou em inglês?" — no computador com o caminho ⚙ › Faixa de áudio › Português; no celular, a orientação de recarregar ou usar o computador. Nenhum link manda para o YouTube.
- Diagnóstico: abrindo um episódio com `?audio=diag` no endereço, aparece no rodapé do vídeo o que o player do YouTube oferece naquele aparelho (funções de áudio e faixas disponíveis) — para confirmar no celular se a troca de dublagem é permitida.
- Arquivos: `src/components/youtube-dub-player.tsx` (novo), `src/components/watch-panel.tsx`.

### Anime no celular: opção de assistir dublado (substituído pela entrada acima)
- **Problema:** no celular, os episódios do canal oficial Pokémon TV tocavam em inglês (às vezes com legenda), sem opção de trocar para português. Esses vídeos têm várias dublagens, mas o YouTube não deixa sites escolherem a faixa de áudio, e o player embutido no celular não mostra o menu "Faixa de áudio" (só no computador).
- **Correção:** em celular e tablet (tela de toque), nos episódios com várias dublagens, aparece o aviso "Está em inglês ou legendado?" com o botão **Assistir dublado no app do YouTube**. O app do YouTube toca o mesmo vídeo oficial em português (ou pelo menu ⚙ › Faixa de áudio › Português). No computador continua a dica de trocar pela engrenagem do próprio player.
- Observação: este botão abre fora do site só nesse caso (vídeo com várias dublagens, no celular), porque é o único jeito de ouvir dublado ali.
- Arquivo: `src/components/watch-panel.tsx`.

### Painel do mercado: cada marketplace na própria moeda
- **Problema:** o painel convertia os preços dos EUA (dólar) e da Europa (euro) para real pela cotação, sem frete nem impostos de importação — a comparação com o preço do Brasil ficava distorcida.
- **Agora:** sem conversão. Botões **Brasil R$ · EUA US$ · Europa €** escolhem o marketplace do gráfico, e cada um aparece na sua moeda: Brasil (MYP Cards) em real, TCGplayer em dólar e Cardmarket em euro. A tabela mostra as três colunas lado a lado, cada uma na sua moeda; clicar no título da coluna troca o gráfico e ordena por ela. A coluna de variação passou a se chamar "Europa 30 dias" (é a do Cardmarket).
- Removido o seletor antigo R$/US$/€ que convertia tudo.
- O painel aparece na guia TCG e na página Mercado (mesmo componente), então as duas mudaram juntas. Nenhuma outra guia foi alterada.
- Arquivos: `src/components/tcg/market-dashboard.tsx`, `src/components/tcg/market-live.tsx`.

### Correção: "Mais valiosas" abria em Cards em Alta/Queda
- **Problema:** o link "Mais valiosas" (e "Câmbio do dia") do menu Mercado levava ao topo da página, onde ficam os Cards em Alta/Queda. Como o painel do mercado carrega em segundo plano, a seção pedida ainda não existia quando a página abria, e o navegador não rolava até ela.
- **Correção:** quando o painel termina de carregar, a página rola sozinha até a seção do link (`#valiosas`, `#painel`, `#cambio`, `#altas`, `#baixas`). Também funciona clicando de novo no menu com a página já aberta.
- Arquivo: `src/components/tcg/market-live.tsx` (`useScrollToHash`).

### Cards mais caros do Brasil (todas as coleções) e Brasil no painel do mercado
- **Problema:** "Cards mais caros do dia" só considerava as cartas acompanhadas pelo site (coleções recentes + clássicos), então faltavam cartas caras de verdade, como o **Mew R/RGB** (30th Celebration, R$ 13.000 no Brasil).
- **Varredura dos marketplaces brasileiros:** o MYP Cards tem uma lista pública de Pokémon que pode ser ordenada do mais caro para o mais barato (`/pokemon?sort=-preco`, permitida no robots.txt). A Liga Pokémon continua bloqueando acesso automático (verificação anti-robô) e sem API, por isso não é lida.
- **Novo ranking "Cards mais caros do dia":** os cards mais caros **à venda no Brasil agora**, de qualquer coleção (as 3 primeiras páginas do MYP, ~120 cartas), com:
  - filtros **Sem graduadas** (ligado por padrão) e **Só português e inglês**;
  - etiquetas **Graduada** e **Outro idioma**, unidades à venda e o preço internacional quando a carta está no catálogo;
  - botão "Ver mais"; a carta abre a página dela no site (ou a oferta no MYP Cards quando não está no catálogo).
- As cartas desse ranking que existem no catálogo entram também no mercado (Cards em Alta/Queda e filtros).
- **Painel do mercado:** nova barra e coluna **Brasil (MYP Cards)** ao lado de TCGplayer e Cardmarket; a ordenação por valor usa o preço do Brasil.
- **Correção junto:** ao publicar, a leitura do MYP Cards falhou durante a montagem do site e o mercado ficou guardado **sem preços do Brasil** por 15 minutos. Agora:
  - leituras do MYP Cards só são guardadas quando dão certo (falhou → a próxima visita tenta de novo);
  - se o MYP não responder, o mercado não é guardado assim; o site mostra o mercado internacional (cache de 5 min) até o Brasil voltar;
  - as páginas do TCG e do Mercado são montadas na hora (o cálculo pesado continua em cache de 15 min, entregando o último resultado enquanto atualiza).
- Arquivos: `src/lib/tcg/mypcards.ts` (`mypTopExpensive`, `linkToCatalog`), `src/lib/tcg/market.ts` (`top`), `src/components/tcg/br-top-cards.tsx` (novo), `src/components/tcg/market-live.tsx`, `src/components/tcg/market-dashboard.tsx`, `src/app/api/tcg/mercado/route.ts`.

### Novo endereço: forja-arcana.vercel.app
- O site passou a ser **https://forja-arcana.vercel.app** (domínio adicionado no projeto da Vercel, ligado à produção).
- O endereço antigo **maratomon.vercel.app redireciona** para o novo (redirecionamento permanente 308), então links já compartilhados continuam funcionando.
- No código, o endereço oficial (`PRODUCTION_URL` em `src/lib/site.ts`) é usado no ar para o mapa do site, o robots e as imagens de compartilhamento; identificação do site nas leituras de notícias e do MYP Cards atualizada.
- **Supabase (login):** Site URL trocado para o endereço novo e `https://forja-arcana.vercel.app/**` adicionado às URLs de redirecionamento, para os links de senha e de conta voltarem ao endereço certo.
- O nome do projeto na Vercel e o repositório no GitHub continuam "maratomon" (não aparecem para quem usa o site).

### Correção: guia TCG não abria (demorava ~16 s)
- **Problema:** a página do TCG (e a do Mercado) recalculava o mercado inteiro a cada visita — mais de 300 cartas, câmbio, histórico e as páginas do MYP Cards —, levando cerca de 16 segundos. No celular, parecia que o link não abria. A causa: a gravação do histórico de preços usava `cache: "no-store"`, o que fazia a página deixar de sair do cache.
- **Correção:**
  - o mercado agora é calculado **uma vez a cada 15 minutos** e guardado em cache (`unstable_cache`); as visitas recebem o resultado pronto;
  - a gravação do histórico não usa mais `no-store`;
  - a página abre na hora e o painel do mercado carrega logo em seguida, com um esqueleto animado no lugar (`<Suspense>`);
  - novo `src/app/tcg/loading.tsx`: ao clicar em qualquer página do TCG aparece um carregamento imediato.
- Arquivos: `src/lib/tcg/market.ts`, `src/lib/tcg/history.ts`, `src/components/tcg/market-section.tsx` (novo), `src/app/tcg/page.tsx`, `src/app/tcg/mercado/page.tsx`, `src/app/tcg/loading.tsx` (novo).

### Logo do site: monograma da Forja Arcana
- **Correção da marca:** os logos base são o **monograma** (o "A" com a carta da runa no hexágono), o **escudo**, o **minimalista** e o **minimalista escuro**. O site usa **o monograma**.
- **Trocado o selo do martelo pelo monograma** no cabeçalho, ícone da aba, ícone do celular, imagem de compartilhamento e em todo lugar onde o selo aparecia (home, notícias, entrar, conta, convite de conta, cartas sem imagem).
- **Arquivos em `public/brand/`:** `forja-arcana-monograma.png`, `-escudo.png`, `-minimalista.png`, `-minimalista-escuro.png` e `forja-arcana-simbolo.png` (hexágono recortado, fundo transparente). Saíram os arquivos do selo do martelo (`-logo`, `-logo-transparente`, `-horizontal`, `-icone`, `-selo`).

### Nova marca: Forja Arcana
- **Nome do site:** "Maratomon TCG" passa a ser **Forja Arcana** em todo o site (títulos das páginas, cabeçalho, conta, termos, sobre, mercado — "Índice Forja" —, lista de compras, histórico de preços e README).
- **Logo:** o selo da carta com a runa sendo forjada pelo martelo, com a faixa "TCG · NERD". No cabeçalho: selo + "FORJA ARCANA" em serifa (fonte Noto Serif), nas cores do logo (roxo e dourado; no tema escuro, creme e dourado). Faixa do topo em roxo → laranja → dourado.
- **Ícones:** ícone da aba (`src/app/icon.png`, o círculo do selo), ícone do iPhone/atalho (`src/app/apple-icon.png`) e imagem de compartilhamento (`src/app/opengraph-image.png`, o logo horizontal). O `icon.svg` antigo foi removido.
- **Mascote:** o fantasminha foi substituído pelo selo em todos os lugares (home, notícias, entrar, conta, convite de conta e cartas sem imagem). Removido `src/components/mascot.tsx`; novo `src/components/brand-mark.tsx`.
- **Arquivos da marca** em `public/brand/`: `forja-arcana-logo.png`, `-logo-transparente.png`, `-horizontal.png`, `-icone.png`, `-selo.png` (selo recortado, fundo transparente) e `-simbolo.png` (círculo). Os SVGs do Maratomon foram removidos.
- **Mantido de propósito:** o endereço `maratomon.vercel.app`, o repositório `thiagnar-rl/maratomon` e as chaves internas de progresso salvas no navegador (para ninguém perder o que já assistiu).

### Preços do Brasil (MYP Cards) no site todo
- **Varredura dos marketplaces brasileiros:**
  - **MYP Cards** (maior marketplace de card games do Brasil): as páginas públicas de edições e de produto podem ser lidas (permitidas no robots.txt) → **integrado**.
  - **Liga Pokémon:** bloqueia acesso automático com verificação anti-robô e não tem API pública → não dá para ler; continua só o link para a carta lá.
  - **Mercado Livre, Shopee, Magalu:** vendem cartas misturadas com kits e lotes, sem identificação confiável da carta (coleção e número) → não usados.
- **Preço principal do site** agora é o **menor anúncio no Brasil (MYP Cards)** quando a carta está à venda lá; sem oferta no Brasil, a média internacional (TCGplayer + Cardmarket). Cada preço nas grades mostra a etiqueta **BR** ou **INT**.
- **Página da carta:** destaque "Menor preço no Brasil" com médio, último vendido e internacional; na tabela de marketplaces, nova linha **🇧🇷 Brasil · MYP Cards** (menor / médio / maior oferta), último vendido, mediana de 30 dias e botão "Ver ofertas no MYP Cards".
- Cards em Alta/Queda e mais caros do dia usam o preço do Brasil quando houver.
- **Como funciona:** a carta é achada pela sigla da coleção e o número (ex.: `pokemon_pfl_129/094`). As grades usam 1 leitura por coleção (página da edição, que lista as cartas mais procuradas); a página da carta lê a ficha do produto. Tudo com cache de 6 horas (lista de edições: 24 h). Se o MYP Cards ficar fora do ar ou bloquear, o site volta sozinho para o preço internacional.
- O histórico de preço continua gravando o preço internacional, para o gráfico não misturar fontes.
- Arquivos: `src/lib/tcg/mypcards.ts` (novo), `src/app/api/tcg/prices/route.ts`, `src/lib/tcg/market.ts`, `src/lib/tcg/types.ts` (`BrPrice`, `abbreviation`), `src/app/tcg/cartas/[id]/page.tsx`, `src/components/tcg/marketplace-prices.tsx`, `src/components/tcg/card-tile.tsx`, `src/components/tcg/movers-board.tsx`.
- Houve uma rota temporária de diagnóstico (`/api/tcg/br-teste`) para confirmar que o servidor lê o MYP Cards e conferir a leitura; já foi removida.
- Ajustes: leitura do preço médio e do número de ofertas mais robusta (entidades HTML); o "maior" do Brasil só aparece quando as ofertas visíveis passam da média (a página do MYP mostra só as primeiras ofertas).

### Preço com base nos marketplaces (site todo)
- **Antes:** o preço em reais era só o preço de mercado do TCGplayer (EUA) convertido; sem ele, a tendência do Cardmarket.
- **Agora:** o preço do site é a **média dos marketplaces** — preço de mercado do TCGplayer e tendência do Cardmarket, em reais pela cotação do dia. Vale para a página da carta, grades, coleções, busca, Cards em Alta/Queda e mais caros do dia.
- **Nova seção na página da carta:** "Preço de venda nos marketplaces", no formato menor / médio / maior (verde, laranja, vermelho), com a média geral, uma linha por marketplace e versão (Normal, Holo, Reverse) e "Vendas recentes" do Cardmarket (ontem, 7 e 30 dias).
- O "maior anúncio" do TCGplayer só entra quando é até 3× o preço médio (evita valores irreais como US$ 999).
- **Variação de 7 e 30 dias** agora compara a tendência do Cardmarket com as médias de venda (antes usava a média de um único dia, que oscilava demais — ex.: Dawn mostrava −38,7%).
- Raridade da página da carta em português.
- Observação: a Liga Pokémon bloqueia acesso automático e não tem API pública, então os preços dela não podem ser lidos pelo site. No gráfico de histórico, o valor em reais pode dar um salto hoje por causa da mudança de cálculo.
- Arquivos: `src/lib/tcg/prices.ts` (`marketplaceQuote`), `src/components/tcg/marketplace-prices.tsx` (novo), `src/app/tcg/cartas/[id]/page.tsx`, `src/lib/tcg/market.ts`, `src/components/tcg/movers-board.tsx`, `src/components/tcg/priced-card-grid.tsx`.

### Correção: filtro de coleção mostrava poucas coleções
- **Problema:** as cartas clássicas (Charizard da Coleção Básica etc.) ficavam fora do limite de cartas acompanhadas, e o filtro mostrava só 6 coleções.
- **Correção:** os clássicos entram primeiro; o mercado passou a acompanhar as 8 coleções mais recentes (antes 6), com limite de 320 cartas (antes 240).
- O filtro lista todas as coleções acompanhadas, ordenadas pela quantidade de cartas. As que não têm carta na lista atual (ex.: nenhuma subiu no período) aparecem apagadas com 0.
- Observação: o mercado acompanha as cartas mais disputadas, não as 221 coleções inteiras. Para ver qualquer coleção, use **Coleções** no menu.
- Arquivos: `src/lib/tcg/market.ts`, `src/components/tcg/card-filters.tsx`, `src/components/tcg/movers-board.tsx`.

### TCG: variação em reais nos Cards em Alta e em Queda
- Cada card mostra, além da porcentagem, quanto subiu ou caiu em reais (ex.: ▲ 49,5% · +R$ 38).
- Na grade, o valor em reais aparece embaixo do preço.
- O resumo mostra quanto os 50 cards subiram ou caíram somados no período ("+R$ 758 na semana").
- Arquivos: `src/lib/tcg/prices.ts` (`priceDelta`, `formatDelta`), `src/components/tcg/movers-board.tsx`, `src/components/tcg/card-tile.tsx`.

### TCG: filtro por coleção
- Nova seção **Coleção** nos filtros, com quantidade de cartas e busca quando há mais de 8 coleções.
- Combina com os outros filtros; não aparece dentro da página de uma única coleção.
- Arquivos: `src/components/tcg/card-filters.tsx`, `src/lib/tcg/types.ts` (`CardMeta.set`), `src/lib/tcg/prices.ts`.

### TCG: mercado ao vivo no topo da guia
- Removido o banner "Pokémon TCG" (Eevee e Umbreon com a busca). A busca continua no menu **Cartas**.
- A guia TCG abre com: Cards em Alta/Queda → Painel do mercado (dólar, euro, Índice Maratomon, cartas subindo/caindo hoje, gráfico TCGplayer × Cardmarket) → Cards mais caros do dia (top 12).
- Tudo se atualiza sozinho a cada 5 minutos e quando a aba volta a ficar visível.
- A página `/tcg/mercado` mostra o mesmo conteúdo.
- Arquivos: `src/components/tcg/market-live.tsx` (novo), `src/app/tcg/page.tsx`, `src/app/tcg/mercado/page.tsx`.

### Mercado: correções na variação do dia
- A variação do dia passou a usar o preço da carta em dólar/euro (antes misturava a variação do câmbio e todas as cartas apareciam com o mesmo %).
- Variações acima de 75% em um único dia são descartadas (venda isolada ou erro de anúncio).
- Dólar e euro mostram a variação do dia também quando a cotação vem da fonte reserva (Frankfurter).
- Arquivos: `src/lib/tcg/market.ts`, `src/lib/tcg/api.ts`.

### TCG: Cards em Alta e em Queda + filtros no estilo das lojas
- Lista dos 50 cards que mais subiram ou caíram, com período **Dia / Semana / Mês**, lista ou grade, selo "AO VIVO" e botão "Atualizar agora".
- Resumo com três somas: menor anúncio, valor de mercado e preço médio alto.
- Carteira acompanhada ampliada para até 240 cartas (raras das 6 coleções mais recentes + clássicos).
- Filtros na lateral (gaveta no celular): **Raridade** e **Energia** em botões com quantidade e nomes em português, além de Preço, Versão e Ilustrador. Filtros ativos aparecem como etiquetas com ×.
- Nova API `/api/tcg/mercado` para a atualização automática.
- Arquivos: `src/components/tcg/card-filters.tsx` e `movers-board.tsx` (novos), `src/lib/tcg/labels.ts` (novo), `src/lib/tcg/market.ts`, `src/components/tcg/priced-card-grid.tsx`. Removido `multi-select.tsx`.

---

## 11/11/2026

- **Filtros combináveis e ordem de preço:** "Maior → menor" / "Menor → maior" e vários filtros ao mesmo tempo; faixas de preço marcadas em sequência não se perdem.
- **Guias Filmes e Jogos removidas** (`/filmes` e `/jogos` redirecionam).
- **Logo:** volta o mascote original (fantasminha roxo segurando uma carta) com o selo TCG em destaque.
- **Carta:** volta o efeito holográfico ao passar o mouse (o giro 360° foi desfeito).
- **Filtros por raridade, versão, ilustrador e preço** nas cartas.
- **Termômetro Brasil** sem atalhos para a Liga Pokémon.
- **TCG:** subguias (Coleções, Cartas, Mercado, Minha área), preço do dia embaixo de cada carta, página completa da carta com histórico de preços e painel do mercado.
- **Progresso dos episódios** só conta com conta conectada; convite para criar conta.
- **Contas** só com e-mail e senha (perfil, endereços, segurança, excluir conta). Confirmação de e-mail em espera até a compra do domínio.

## 10/11/2026

- **TCG:** imagens das cartas e capas das coleções que faltavam (inclui kits de treinador, promos, energias e TCG Pocket via Scrydex); 3 logos quebrados corrigidos.
- **Home de notícias** com fontes oficiais, nova marca com mascote e episódios assistidos dentro do site.
- **Episódios:** 531 vídeos oficiais (temporadas 1 a 11) tocam no site; títulos em português e dica de áudio dublado.
- **Coleção:** Radar BR, lista de desejos com preço-alvo, lista de compras e valor da coleção em reais.
- **Nome Maratomon TCG** e segunda fonte de cotação.
- **Plataforma de fãs:** visual Pokémon, TCG e coleção.
- Criação do Maratomon: checklist dos episódios dublados; Supabase com publishable key.

---

## Como este arquivo é mantido
Toda alteração no site entra aqui no mesmo commit em que é feita, com data, o que mudou para quem usa o site e os principais arquivos.
