# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Convidados do casamento de Átila & Cíntia, acessando um link compartilhado (majoritariamente via WhatsApp, no celular), às vezes personalizado via `?convidado=Nome`. Tarefa: conhecer a história do casal, confirmar presença (RSVP), escolher um presente da lista oficial, ver fotos e deixar uma mensagem de carinho. Público secundário: os próprios noivos, que usam um "Painel dos Noivos" para moderar mensagens e, após a integração com Supabase, consultar RSVPs e pedidos centralizados.

## Product Purpose

Convite de casamento digital que substitui o convite impresso: reúne história do casal, confirmação de presença, lista de presentes com "compra" simbólica, galeria e mural de mensagens, com o objetivo de causar uma primeira impressão memorável ao abrir o link.

## Positioning

Não é um produto comercial — é um site feito sob medida para este casal específico (nomes, monograma "A ♡ C", data e local reais, tom romântico-elegante definido pelo próprio usuário), em oposição a um template genérico de convite de casamento.

## Operating Context

Navegação tipo funil: uma seção por vez (não scroll contínuo clássico), com estado de progresso salvo em `localStorage`. Acesso majoritariamente mobile. Sem autenticação de convidado. Hoje 100% client-side (sem backend): carrinho, favoritos, RSVP, mensagens e pedidos ficam só no `localStorage` do navegador de quem preencheu — não chegam aos noivos automaticamente. Uma integração com Supabase está planejada para centralizar esses dados.

## Capabilities and Constraints

- Lista oficial de 120 presentes (`src/data/gifts.ts`), transcrita de uma lista real fornecida pelo usuário — nomes, descrições e preços não podem ser inventados, removidos ou alterados.
- Pagamento hoje é apenas informativo: chave PIX ainda não configurada (`siteConfig.pix.key` vazio).
- Painel administrativo protegido por senha fixa no código-fonte (client-side) — ponto a corrigir na integração Supabase, sem mudar a experiência (mesmo campo de senha).
- Sem testes automatizados e sem backend até o momento.

## Brand Commitments

- Nomes do casal: **Átila & Cíntia**. Monograma: **"A ♡ C"**. Tagline: "Duas histórias, um só propósito: construir uma vida juntos."
- Data do casamento: 20/12/2026, 16h — Igreja Matriz, Fortaleza/CE.
- Paleta obrigatória (definida pelo usuário, binding): azul-marinho (cor principal), azul-bebê (complementar), dourado (detalhes sofisticados), off-white (áreas claras/texto), rosa (pequenos destaques emocionais), preto só quando necessário para contraste.
- Tipografia atual: Playfair Display (títulos/display), Great Vibes (script/assinatura), Jost (corpo) — usuário pediu reavaliação da combinação tipográfica, mantendo fontes elegantes nos títulos e altamente legíveis no corpo.
- Tom exigido: sofisticado, elegante, romântico, exclusivo, delicado, premium. Explicitamente **não** deve parecer template genérico, site simples ou "gerado por IA".

## Evidence on Hand

- 29 fotos reais do casal/decoração em `src/assets/photos`, 8 imagens de fundo por seção em `src/assets/backgrounds`, 1 arte de capa em `src/assets/book`.
- Lista oficial de 120 presentes com preços reais em `src/data/gifts.ts` (transcrita de foto enviada pelo usuário — não inventar itens).
- Conteúdo textual da "Nossa História" (4 capítulos, 2019–2026) já definido no código.

## Product Principles

1. Nunca inventar, remover ou alterar dados reais do casal (nomes, data, local, lista de presentes).
2. Mobile-first sempre — maioria dos convidados abre o link no celular.
3. Toda animação respeita `prefers-reduced-motion` e nunca compromete legibilidade ou performance.
4. Evoluir o visual e os dados sem remover funcionalidades existentes (RSVP, carrinho, mensagens, admin).
5. Credenciais sensíveis (senha admin real, Service Role Key do Supabase) nunca ficam expostas no frontend.

## Accessibility & Inclusion

Nenhum requisito formal declarado. O código atual já usa `aria-label`, `role="dialog"`/`aria-modal`, foco visível (`focus-visible`) e respeita `prefers-reduced-motion` — manter esse nível como piso mínimo.
