# Vistanology Medical Studio — Progresso

Última atualização: 02/12/2026.

## Estado atual

O ecossistema Vistanology Studios reúne agora dois estúdios completos de criação de sites — **Medical Studio** (saúde e bem-estar) e **Business Studio** (negócios, serviços e autônomos) — além do **Agenda & Contratos**. Cada projeto carrega um `segment` (`health` ou `business`, schema versão 5), e todo o catálogo, o editor, a prévia, a revisão e a exportação se adaptam ao segmento escolhido. Projetos antigos migram automaticamente para `health`.

Além dos sites médicos completos, o Studio possui um modo de contato social para profissionais autônomos que atendem somente por WhatsApp e Instagram. Nesse modo, telefone fixo, e-mail e endereço ficam ocultos no editor e no site gerado, sem apagar dados previamente preenchidos.

A biblioteca reúne 236 bases prontas para edição: 200 de saúde (120 médicas completas e 80 de contato social) em quinze áreas, e 36 de negócios (24 bases completas e 12 serviços sociais) em doze setores — gastronomia, arquitetura, advocacia, educação, tecnologia, moda, beleza, fotografia, eventos, imóveis, pet e automotivo. Todo o conteúdo é fictício e específico por profissão, com quatro modelos visuais compartilhados. Os dois catálogos têm busca sem distinção de acentos, filtros por área/setor, contagem de resultados, estado vazio e revelação progressiva de 12 itens por lote. Cada projeto permite combinar estrutura do hero, formato da fotografia, apresentação dos serviços e badge opcional; essas escolhas aparecem na prévia, persistem no navegador e são preservadas na exportação HTML e JSON.

O workspace também inclui o **Vistanology Agenda & Contratos**, um MVP comercial local com clientes, agenda de reuniões, propostas, modelos de contrato, agendamento público e aceite digital demonstrativo. Todos os dados são fictícios e permanecem no navegador; não há backend, autenticação, notificações, integração com calendário ou assinatura eletrônica certificada.

A **Central Vistanology Studios** está pronta em `/`, com Medical Studio e Business Studio disponíveis, Dental Studio e Personal Studio em preparação e acesso ao Agenda & Contratos. A central apresenta os projetos salvos, calcula uma revisão objetiva de prontidão, abre diretamente o ponto correspondente no editor e oferece um explorador interativo de áreas com alternância entre os segmentos Saúde e Negócios, bases de exemplo e links diretos para criação ou filtragem. Essa versão está validada localmente; a publicação remota continua na versão anterior até uma nova autorização explícita.

O projeto está publicado em https://vistanology.github.io/vistanology-medical-studio/ pelo GitHub Pages, com o build estático no branch `gh-pages`. O código-fonte está em https://github.com/Vistanology/vistanology-medical-studio na branch `main`. Nenhum domínio personalizado ou DNS foi configurado.

## Produto implementado

- Biblioteca com quatro modelos de landing page: Editorial, Clínica, Impacto e Essencial.
- Cento e vinte presets médicos com identidade, hero, apresentação, três serviços, três diferenciais e três FAQs próprios, incluindo Cardiologia, Dermatologia, Ginecologia, Ortopedia, Neurologia, Oftalmologia, Pediatria, Psiquiatria, Nutrição, Clínica médica, Odontologia, Medicina do trabalho e cento e oito especialidades adicionais.
- Oitenta presets sociais com conteúdo específico, incluindo Personal trainer, Nutrição, Psicologia, Fisioterapia, Estética, Massoterapia, Quiropraxia, Enfermagem, Yoga, Pilates, Fonoaudiologia, Terapia ocupacional, Podologia, Dança, Acupuntura, Doula e sessenta e quatro profissões adicionais de movimento, práticas integrativas, cuidado, aprendizagem, diagnóstico, sono, saúde sexual, pesquisa e ergonomia.
- Quinze áreas de catálogo: clínica e prevenção, mulher e maternidade, crianças e adolescentes, saúde mental, movimento e reabilitação, pele/beleza/sorriso, bem-estar, aprendizagem e comunicação, cuidado e apoio familiar, empresas e carreira, diagnóstico e exames, saúde sexual e íntima, sono e ritmos, medicina integrativa e ciência e pesquisa.
- Busca por nome, profissão, clínica, área ou palavras-chave, sem distinção de acentos, com filtros combináveis, resultados anunciados para leitores de tela e lotes de 12 cartões com opção de mostrar mais.
- Composição visual configurável: hero lado a lado, centralizado ou compacto; fotografia em arco, retângulo ou quadrado; serviços em cards ou lista editorial; badge sobre a foto opcional.
- Troca de template aplica uma composição padrão coerente, sem apagar a identidade ou o conteúdo já editado.
- Campo de profissão ou especialidade com sugestões e adaptação por texto livre.
- Modo de contato completo ou social, com seletor no editor e preservação dos campos ocultos.
- CTA e contato flutuante com prioridade para WhatsApp e fallback para Instagram no modo social.
- Exemplos sociais com nomes e identidades fictícios, sem perfis ou contatos reais vinculados.
- Os presets substituem textos, serviços, perguntas, foto, cargo e paleta, mas preservam o nome do profissional e da clínica.
- Editor visual dividido em Conteúdo, Aparência, Seções e SEO.
- Edição e reordenação de serviços, diferenciais e perguntas frequentes.
- Upload e otimização local de retrato, cores, identidade rápida e seções visíveis.
- WhatsApp com número normalizado e mensagem inicial personalizada.
- Contato flutuante de WhatsApp ou telefone no site gerado.
- SEO configurável com title, description, canonical, Open Graph, Twitter Card, favicon e JSON-LD `MedicalBusiness`.
- Cartão social PNG 1200 × 630 gerado localmente com as cores e a identidade do projeto.
- Checklist de publicação no painel de SEO.
- Prévia ao vivo responsiva em desktop, tablet e mobile.
- Salvamento automático no navegador.
- Histórico local com até 12 versões por projeto, nome opcional, restauração protegida por um checkpoint automático e exclusão confirmada.
- Biblioteca de projetos salvos com duplicação, exclusão e importação JSON validada.
- Exportação de site em HTML independente, com CSS e fotografia incorporados.
- Exportação do projeto editável em JSON e rota limpa para visualização do site gerado.
- Fotografias profissionais locais do Unsplash e Pexels, tipografia auto-hospedada e créditos acessíveis.
- Identidade visual navy, off-white e dourado discreto, com hairlines, grids generosos e movimento contido.

### Central Vistanology Studios

- Escolha clara entre Medical Studio, Dental Studio, Personal Studio e Agenda & Contratos.
- Medical Studio preservado em `/medical`; Dental e Personal apresentados como em preparação, sem prometer disponibilidade inexistente.
- Explorador de áreas com as quinze categorias reais do catálogo, contagens por modo, até seis exemplos fictícios por área e criação direta de projetos.
- Links compartilháveis como `/medical?area=saude-mental#especialidades` abrem o catálogo já filtrado pela área escolhida.
- Revisão de projetos com doze checks ponderados: identidade, narrativa, CTA, fotografia, serviços, sobre, diferenciais, FAQ, contato, SEO, contraste e conversão.
- Qualidade mínima de conteúdo, validação de canais de contato, contraste AA nos fundos reais e exigência de seção visível com caminho de conversão.
- Score de 0–100, status de pronto, atenção ou incompleto, issues críticos e recomendados, e resumo dos pontos pendentes.
- Modal acessível com fechamento por Escape e links que abrem a aba correta do editor por `?aba=seo`.
- Órbita CSS, cartões editoriais assimétricos, glass hairlines e movimento discreto com suporte a `prefers-reduced-motion`.

### Business Studio

- Estúdio completo em `/business` para negócios, serviços e autônomos fora da saúde, com a mesma qualidade visual e de código do Medical Studio.
- Fábrica de presets própria e determinística (`businessPresetFactory.ts`) com copy comercial, paletas navy seguras para AA e identidades fictícias independentes do catálogo de saúde.
- Vinte e quatro bases completas (duas por setor) e doze serviços sociais, cobrindo gastronomia, arquitetura, advocacia, educação, tecnologia, moda, beleza, fotografia, eventos, imóveis, pet e automotivo.
- Doze setores navegáveis com filtros, busca sem acentos e exemplos fictícios; links compartilháveis como `/business?area=gastronomia#servicos`.
- Editor, prévia, revisão de prontidão e exportação adaptados ao segmento: rótulos de conteúdo, CTA padrão “Solicitar proposta”, JSON-LD `LocalBusiness` (ou `ProfessionalService` no modo social) e textos do site gerado sem vocabulário clínico.
- Vinte e quatro fotografias reais otimizadas (JPEG ~2,7 MB no total) em `public/images/business/`, mantendo os PNGs brutos fora do controle de versão.

### Agenda & Contratos

- Painel premium com visão geral, indicadores, próximos encontros e pipeline comercial.
- Agenda semanal com criação, edição, confirmação, conclusão, cancelamento e exclusão de reuniões.
- Central de clientes com estágio, contatos, observações e histórico de reuniões e contratos.
- Contratos e propostas com busca, filtros, edição, envio, link público e exportação JSON do workspace.
- Três modelos jurídicos operacionais com variáveis, advertência de revisão profissional e renderização consistente.
- Agendamento público em três etapas, com bloqueio de conflitos de horário e criação automática de lead.
- Página pública de revisão e aceite com validação do e-mail cadastrado e registro de concordância.
- Dados fictícios, salvamento local validado e restauração da demonstração.

### Acabamento revisado

- Hierarquia visual, espaçamento, contraste e estados de interação refinados no painel, na agenda, nos cartões, nos formulários e nas páginas públicas.
- Pipeline da visão geral conectado aos filtros de contratos por URL, com atualização consistente ao restaurar a demonstração.
- Contratos recentes apresentados em tabela no desktop e em cartões compactos abaixo de 1180 px, sem rolagem horizontal.
- Agenda com indicação acessível do dia atual, capitulação correta das datas em português e ação “Hoje” alinhada à data computada.
- Tipografia do documento contratual ampliada para leitura confortável e contraste do número do contrato corrigido.
- Agendamento com ícones distintos por serviço, campos e mensagens de erro reutilizáveis, horários indisponíveis mais claros e link de reinício compatível com subdiretório.
- Aceite protegido contra estado desatualizado do contrato, campos mobile com 16 px para evitar zoom e movimento reduzido respeitado em todos os componentes refinados.
- Prévia do editor com altura útil em mobile e tablet, sem ocultar o site atrás de um iframe de 150 px.
- Abas do editor operáveis por teclado, painéis corretamente associados e preservação do scroll e das FAQs abertas durante a edição.
- Histórico de versões com foco dirigido às confirmações, retorno à ação anterior e proteção do estado atual antes de restaurar.
- Contratos válidos até o fim do dia local, aceite bloqueado após vencimento e numeração anual protegida contra reutilização após exclusão.
- Agendamento público exige que o início do horário ainda esteja no futuro e revalida a escolha no envio.
- Menu comercial mobile com foco preso, Escape, conteúdo de fundo inerte, retorno de foco e rolagem interna em telas baixas.
- Menu do site gerado com `<details>/<summary>`, navegação por teclado e funcionamento sem JavaScript.
- WhatsApp, telefone e Instagram normalizados de forma consistente; o modo social não promete canais inválidos e o JSON-LD não recebe telefone inválido.
- Larguras internas de 294 px no editor e 320 px no site independente verificadas com marcas longas, sem overflow horizontal.

## Arquitetura

- React 19, TypeScript estrito, Vite 8, React Router 7, Vitest, Testing Library e Playwright.
- Modelo de dados centralizado e versionado em `src/data/studio.ts`.
- Schema `SiteProject` versão 4 com validação e migração automática em `src/lib/projectSchema.ts`; projetos versões 1, 2 e 3 recebem os defaults de aparência, seções, SEO, contato e conteúdo antes de entrar na biblioteca.
- Presets médicos separados em `src/data/medicalPresets.ts` e `src/data/medicalPresetsExtended.ts`; presets sociais em `src/data/socialProfessions.ts` e `src/data/socialProfessionsExtended.ts`, com taxonomia, tipos, catálogo combinado e criação de projeto centralizados em `src/data/studio.ts`.
- Fábrica de presets em `src/data/professionPresetFactory.ts`, com identidades e temas derivados de IDs estáveis para não mudarem quando a ordem das sementes for alterada.
- Controles de composição em `src/components/editor/AppearancePanel.tsx`, aplicados ao site gerado e ao HTML exportado.
- Persistência local e histórico de versões em `src/lib/projects.ts`, separados da validação de schema; registros ilegíveis são preservados em vez de sobrescritos no próximo salvamento.
- Diálogo acessível de versões em `src/components/editor/VersionHistoryDialog.tsx`, integrado ao salvamento automático do editor.
- Normalização e validação de WhatsApp, telefone, Instagram e e-mail em `src/lib/contact.ts`.
- Regras compartilhadas de SEO e contato em `src/lib/projectQuality.ts`, usadas pelo checklist do editor e pela revisão de prontidão para evitar critérios divergentes.
- Derivações compartilhadas de iniciais, slug, URL canônica e datas em `src/lib/sitePresentation.ts`; URLs de contato em `src/lib/siteContacts.ts`.
- Cálculo de contraste e foreground acessível em `src/lib/color.ts`.
- Renderização do site do cliente em `src/components/GeneratedSite.tsx`, com suporte a prévia imersiva sem `<main>` aninhado, aplicação da composição visual escolhida e menu mobile nativo.
- Estilos isolados do site gerado em `src/lib/generatedSiteStyles.ts`, incluindo layouts de hero, formatos de foto e serviços em cards ou lista.
- Exportação HTML, SEO e JSON-LD em `src/lib/exportSite.tsx`, preservando a aparência e reutilizando as regras compartilhadas de contato e apresentação; downloads de Blob centralizados em `src/lib/download.ts`.
- Geração do cartão social em `src/lib/shareCard.ts`.
- Otimização local de imagens em `src/lib/image.ts`.
- Editor em `src/pages/EditorPage.tsx`, com painéis reutilizáveis em `src/components/editor/` e salvamento automático isolado em `src/hooks/useProjectAutosave.ts`.
- Busca, filtros, contagens e paginação dos catálogos em `src/hooks/usePresetCatalog.ts`, com categoria inicial opcional para links por área; operações da biblioteca de projetos em `src/hooks/useProjectLibrary.ts`.
- Explorador interativo de áreas em `src/components/StudioAreaExplorer.tsx`, integrado à Central e ao catálogo Medical.
- Central de Studios em `src/pages/StudioHubPage.tsx`, com estilos isolados em `src/studio-hub.css`.
- Revisão objetiva de projetos em `src/lib/projectReview.ts`, compartilhada pela central e pelos testes e alinhada às regras de `projectQuality.ts`.
- Biblioteca Medical Studio em `src/pages/HomePage.tsx`.
- CSS do produto em `src/studio.css`; estilos compartilhados em `src/styles.css`, com tokens de superfície reutilizados pelos estilos comercial e da central.
- Manifesto das rotas públicas em `src/lib/publicRoutes.ts`, compartilhado pelo pré-render, sitemap e testes de rotas e acessibilidade.
- Domínio comercial, dados fictícios e modelos em `src/data/commercial.ts`.
- Persistência validada do workspace em `src/lib/commercialStorage.ts`, na chave `vistanology-commercial-v1`.
- Painel comercial em `src/pages/CommercialPage.tsx` e estilos isolados em `src/commercial.css`.
- Documento reutilizável em `src/components/commercial/ContractDocument.tsx`.
- Agendamento público em `src/pages/BookingPage.tsx` e aceite em `src/pages/ContractAcceptancePage.tsx`.
- Rotas de editor, prévia, sistemas, agendamento e contrato usam layout imersivo, sem cabeçalho e rodapé da biblioteca.
- Assets públicos usam `import.meta.env.BASE_URL`, permitindo raiz de domínio ou subdiretório.
- Imagens enviadas são redimensionadas e convertidas para WebP no próprio navegador.
- Links de contato são normalizados e metadados exportados são escapados.
- Imagens incorporadas permanecem como data URLs no HTML independente.

## Rotas públicas e fluxos

- `/` — Central Vistanology Studios, escolha de produto, projetos recentes e revisão de prontidão.
- `/medical` — biblioteca do Medical Studio, modelos, especialidades, extras, projetos salvos e importação.
- `/editor/novo` — criação de projeto e abertura do editor; aceita `template`, `especialidade`, `profissao` e `modo=social`.
- `/editor/:projectId` — edição de projeto salvo; aceita `?aba=seo` para abrir um check específico da revisão.
- `/preview/:projectId` — visualização limpa do site gerado.
- `/creditos` — atribuições de fotografias, ícones e fontes.
- `/privacidade` — funcionamento do armazenamento local, das exportações e das demonstrações comerciais.
- `/sistemas/agenda-contratos` e `/sistemas/agenda-contratos/:view` — painel comercial local.
- `/agendar` — solicitação pública de reunião com dados fictícios.
- `/contrato/:id` — revisão e aceite digital demonstrativo de contrato salvo no navegador.
- Rotas legadas de `/demos`, `/demos/:specialty`, `/studio`, `/metodologia`, `/recursos` e `/planos` redirecionam para `/medical`; `/sobre` vai para `/` e `/contato` para `/medical#contato-social`.
- Rota desconhecida — página 404 acessível com `noindex` e recuperação segura da rota original.

## GitHub Pages e domínio próprio

A publicação atual usa o branch `gh-pages` como fonte do GitHub Pages. Essa opção dispensa o escopo `workflow` do token e mantém o site estático com HTTPS. O workflow de Actions foi preservado localmente em `.research/deploy-pages.yml`, mas não faz parte da branch publicada.

### Repositório publicado

- Código-fonte: https://github.com/Vistanology/vistanology-medical-studio
- Site: https://vistanology.github.io/vistanology-medical-studio/
- Branch principal: `main`.
- Branch de publicação: `gh-pages`, com `.nojekyll` e o conteúdo de `dist/`.
- Links profundos usam a página 404 personalizada e a recuperação client-side da rota original.

### Atualizar a publicação

```bash
export PATH="/c/Users/illib/Documents/medicos/.tools/node-v24.22.1-win-x64:$PATH"
MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/vistanology-medical-studio/ VITE_SITE_URL=https://vistanology.github.io/vistanology-medical-studio npm run build
MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/vistanology-medical-studio/ npm run prerender
VITE_SITE_URL=https://vistanology.github.io/vistanology-medical-studio npm run sitemap
```

Copiar o conteúdo final de `dist/` para o branch `gh-pages`, commitar e enviar esse branch. No Git Bash do Windows, `MSYS_NO_PATHCONV=1` evita a conversão indevida de caminhos.

Incluir na descrição da próxima publicação o explorador de quinze áreas, os links para catálogos filtrados e a criação direta de projetos a partir da Central. A publicação remota só deve ser atualizada após autorização explícita.

### Domínio próprio

- O domínio real ainda não foi fornecido ou registrado.
- Quando existir, configurar o hostname em Settings → Pages e adicionar o arquivo `CNAME` ao branch `gh-pages`.
- Para subdomínio, criar um CNAME apontando para o endereço GitHub Pages do repositório.
- Para domínio raiz, usar os registros A indicados pelo GitHub Pages.
- Aguardar a verificação e ativar HTTPS antes de divulgar o endereço.

## Validação realizada

| Verificação | Resultado |
| --- | --- |
| `npm test` | 137 testes aprovados em 18 arquivos, incluindo catálogo completo, migração, versões, revisão, contraste, contato, exportação, persistência, hooks e regras compartilhadas |
| `npm run test:e2e` | 154 aprovados, 6 ignorados intencionalmente por dispositivo, 0 falhas em desktop e mobile |
| `npm run test:a11y` | 24 auditorias WCAG 2.2 AA aprovadas em desktop e mobile, incluindo histórico de versões e composição personalizada |
| Central e revisão | Escolha dos Studios, projetos recentes, modal, Escape e deep link para a aba de SEO verificados |
| Explorador de áreas | 15 opções acessíveis, contagens dos 200 presets, previews fictícios e criação direta de projetos revisados em desktop e mobile |
| Catálogo por área | Link `/medical?area=saude-mental#especialidades` abre o catálogo Medical já filtrado, com estado pressionado e rota corretos |
| Layout da central e do catálogo | Sem overflow ou sobreposição do menu em 320, 390, 631, 768, 1024 e 1440 px |
| Auditorias WCAG 2.2 AA | Central, modal, editor, Medical Studio, sistema, páginas públicas e composição personalizada em desktop e mobile, 0 violações |
| Capturas visuais | 26 capturas automatizadas revisadas em desktop e mobile, mais 6 capturas finais em 320 px da central, painel, menu, editor, histórico e site gerado |
| Rotas em desktop e mobile | 11 estados verificados, sem erros de runtime ou overflow horizontal |
| Overflow adicional | 7 rotas comerciais e públicas em 6 larguras, de 320 a 1440 px, sem overflow |
| Redirecionamentos legados | 7 redirecionamentos verificados em desktop e mobile |
| Fluxo dinâmico | Criação, edição, salvamento, recarga e prévia sem erros |
| Fluxo comercial | Cliente e reunião persistidos; contrato enviado; lead criado pelo agendamento; aceite registrado |
| Pipeline e filtros | Visão geral abre o filtro correspondente na central de contratos em desktop e mobile |
| Apresentação responsiva | Cartões compactos de contratos verificados no mobile; tabela preservada no desktop |
| Conflitos de agenda | Horários sobrepostos são bloqueados no agendamento público |
| SEO e cartão social | Metadados, canonical, JSON-LD e download PNG verificados no navegador |
| Profissões e especialidades | 200 presets — 120 médicos e 80 sociais — validados por conteúdo mínimo, SEO, contraste, categoria, ativos locais e unicidade de IDs, nomes e identidades; todos atingem 85 pontos com apenas o contato pendente |
| Estabilidade dos presets | IDs, temas e identidades permanecem iguais quando a ordem das sementes é invertida, coberto por teste de regressão |
| Regras compartilhadas | Checklist de SEO e revisão de prontidão usam os mesmos limites e validações; contato completo aceita WhatsApp, telefone ou e-mail válido, e o modo social somente WhatsApp ou Instagram |
| Persistência local | Registros inválidos são preservados ao carregar e salvar; JSON ilegível não é sobrescrito; falha na limpeza de versões restaura o projeto excluído |
| Autosave | Debounce de 450 ms, salvamento do projeto mais recente ao ocultar a página e exposição de falha de storage cobertos por testes |
| Robustez comercial | Diálogos de cliente, reunião e contrato permanecem abertos quando o salvamento falha, com mensagem de erro acessível verificada no navegador |
| Revisão editorial | As 120 novas sementes revisadas para concordância, digitação, categorização, limites de SEO e afirmações clínicas sem promessas de resultado |
| Catálogo progressivo | 12 cartões iniciais por catálogo, expansão por lote e reinício ao filtrar ou buscar verificados em desktop e mobile |
| Modo social | Criação, campos ocultos, WhatsApp, fallback de Instagram, persistência e exportação em desktop e mobile |
| Upload local | Retrato convertido para WebP e refletido na prévia |
| Exportações | HTML e JSON baixados; JSON importado novamente com sucesso; aparência preservada nos dois formatos |
| Composição visual | Hero centralizado, foto quadrada, lista editorial e badge oculto verificados na prévia, após recarga e na exportação |
| Cartão de contato | Estado sem canais preenchidos mostra “Informações de contato em edição” em vez de um cartão vazio |
| Contraste do editor | Estado selecionado dos templates ajustado para cumprir o mínimo AA sem mudar a paleta |
| `npm run build` | TypeScript e Vite aprovados na raiz e na base da URL publicada |
| `npm run prerender` | 4 páginas públicas e a 404 geradas em `dist/` nas duas bases |
| Build de produção | 14 combinações de rota e dispositivo na raiz e 8 no subdiretório, sem erros de runtime, respostas com falha, assets ausentes ou overflow |
| WCAG no subdiretório | Central e Medical Studio auditados no bundle final em desktop e mobile após movimento reduzido, 0 violações |
| Auditoria das duas bases | Raiz e subdiretório do GitHub Pages auditados separadamente; Central e Medical Studio sem violações WCAG em desktop e mobile |
| Histórico de versões | Salvamento, restauração com checkpoint, exclusão, retenção de 12 snapshots e foco acessível verificados em desktop e mobile |
| Regressões profundas | Validade de contrato, numeração após exclusão, horários passados, busca, drawer mobile, contatos e prévia sem JavaScript cobertos por testes |
| WCAG no bundle | Central e Medical Studio aprovados em desktop e mobile após o movimento de entrada; contraste estável confirmado |
| Site publicado | 20 combinações de rota e dispositivo na URL real da versão anterior, sem erros de runtime, assets ausentes ou overflow |
| Sitemap | Gerado localmente em `dist/sitemap.xml` com as quatro páginas públicas da base publicada |
| Links profundos | Fallback 404 do GitHub Pages recupera painel, agenda, clientes, contratos, modelos, agendamento, contrato e rotas legadas |
| Inspeção social | Home, oito profissões, editor, site gerado e contato em desktop e mobile |
| Sitemap | URL base válida aceita; credenciais, query e fragmento rejeitados |
| `npm audit` | 0 vulnerabilidades |
| Inspeção visual | Home, editor, site gerado, painel, agenda, clientes, contratos, modelos, agendamento e aceite em desktop e mobile |

Capturas de revisão visual: `.research/visual/`; filtros do catálogo ampliado em `.research/catalog-*.png`; comparativos do acabamento em `.research/polish/`; explorador de áreas em `.research/area-explorer-*.png`; validação adicional de produção e capturas do site publicado em `.research/commercial/`.

Bundle final do GitHub Pages aproximado: 274,87 KB JavaScript / 88,02 KB gzip no entrypoint; catálogo de presets 299,34 KB / 74,43 KB gzip; editor 250,88 KB / 76,92 KB gzip; central 30,41 KB / 9,06 KB gzip; home Medical 20,39 KB / 5,68 KB gzip; painel comercial 43,90 KB / 10,90 KB gzip; CSS da central 31,41 KB / 6,26 KB gzip; CSS principal 147,07 KB / 28,94 KB gzip; agendamento 11,27 KB / 3,75 KB gzip; aceite 5,95 KB / 2,12 KB gzip. Rotas possuem carregamento separado.

## Segurança, privacidade e acessibilidade

- Projetos, versões, contatos, fotos, clientes, reuniões e contratos ficam no navegador; não há transmissão para um servidor.
- O aceite demonstrativo não comprova identidade e não substitui assinatura eletrônica certificada.
- O JSON importado passa por validação de formato antes de entrar na biblioteca.
- O modo social não inclui telefone, e-mail ou endereço no site e no JSON-LD, mesmo quando existem valores antigos no projeto.
- Links de contato e URLs canônicas são normalizados para evitar valores inválidos.
- A exportação valida e decodifica a fotografia antes de incorporá-la ao HTML independente.
- A recuperação de deep links rejeita destinos externos, protocolos inválidos e caminhos fora da base.
- Formulários e ações possuem rótulos, foco visível, mensagens de erro associadas e estados acessíveis.
- O indicador de salvamento continua acessível a leitores de tela no editor mobile.
- Há suporte a `prefers-reduced-motion` e navegação por teclado.
- O site gerado não inclui cookies, pixels ou analytics.
- Dados de pacientes não devem ser inseridos no Studio.

## Limitações explícitas

- Não há backend, autenticação, CMS, sincronização entre dispositivos, notificações ou integração real com calendário.
- A agenda e o aceite são demonstrações locais; links públicos só encontram dados salvos no mesmo navegador.
- O modo social do Studio organiza a presença digital e os links de contato; o Agenda & Contratos é um módulo separado e ainda não está conectado a ele.
- Limpar os dados do navegador remove os projetos locais e suas versões; exportar o JSON e o HTML é necessário para manter cópias.
- O HTML exportado é uma página estática e não possui formulário com envio automático.
- Conteúdo clínico, jurídico e regulatório precisa de revisão antes da publicação de cada site real.
- Dental Studio e Personal Studio estão em preparação; não há editor ou publicação específica para esses produtos nesta versão.
- A revisão verifica preenchimento, qualidade mínima de conteúdo, contraste e conversão; não substitui validação clínica, jurídica, regulatória ou de identidade visual.
- A Central Vistanology Studios está validada localmente, mas ainda não foi publicada na URL remota.
- O sitemap foi gerado localmente e ainda precisa ser incluído na próxima publicação.
- Modelos 3D, briefing comercial e páginas da versão anterior não fazem mais parte do fluxo atual.

## Próximos passos externos

1. Publicar a Central Vistanology Studios, o catálogo ampliado, as opções de composição, a revisão de projetos, o histórico local de versões, a refatoração de manutenção e as correções de auditoria no branch `gh-pages` somente após autorização explícita, incluindo o sitemap já gerado localmente.
2. Registrar o domínio desejado, configurar o `CNAME` e apontar o DNS.
3. Revisar textos, registros profissionais, consentos e requisitos do conselho competente para cada site publicado.
4. Definir um processo de backup dos arquivos JSON e HTML exportados.
5. Para vender o Agenda & Contratos, implementar backend, autenticação, permissões, notificações, calendário, trilha de auditoria e assinatura eletrônica certificada antes de aceitar dados reais.
6. Novos commits e pushes somente quando solicitados; a autorização atual se refere à publicação já realizada.

## Como retomar

Runtime portátil em `.tools/node-v24.22.1-win-x64/`.

```bash
export PATH="/c/Users/illib/Documents/medicos/.tools/node-v24.22.1-win-x64:$PATH"
npm run dev
npm test
npm run test:e2e
npm run test:a11y
npm run build
npm run prerender
VITE_SITE_URL=https://vistanology.github.io/vistanology-medical-studio npm run sitemap
```
