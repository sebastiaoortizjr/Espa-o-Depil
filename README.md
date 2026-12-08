# Espaço Depil — Kelly Isabel

Site institucional do **Espaço Depil**, estúdio de epilação da **Kelly Isabel**.

Apresenta os cuidados pré e pós-epilação, os procedimentos com valores, os pacotes e os canais de contato — com agendamento direto pelo WhatsApp em cada procedimento.

> Status: site pronto para revisão da cliente. Contatos reais já estão nos links (WhatsApp e Instagram). Falta só a foto da Kelly — ver [Antes de publicar](#antes-de-publicar).

## Tecnologias

- HTML, CSS e JavaScript puros — sem frameworks e sem dependências externas
- Fonte Inter hospedada no próprio site (`fonts/`)
- Layout responsivo: desktop 1440 px, tablet, celular 390 px e telas bem estreitas a partir de 160 px
- Textos em primeira pessoa, na voz da Kelly — leitura suave e acolhedora
- Cuidados opcionais: a visitante escolhe ver Pré-epilação ou Pós-epilação (nada aberto por padrão)
- Painéis "Ver mais" em cada procedimento, menu com indicador deslizante, folhas por seção e zoom no procedimento ativo no celular

## Estrutura

```
espaco-depil/
├── index.html                  # Estrutura e conteúdo da página
├── style.css                   # Layout, cores e responsividade
├── script.js                   # Menu móvel, item ativo e carrossel
├── ramas-procedimentos.svg     # Moldura botânica dos cards de procedimentos
├── fonts/
│   └── inter-latin-wght-normal.woff2
├── imagens/                    # Imagens dos 8 procedimentos (JPG, uma por card)
├── LEIA-ME.txt                 # Instruções originais do projeto
└── README.md
```

## Como abrir

Abra `index.html` no navegador. Não precisa instalar nada.

## Procedimentos

| Procedimento | Valor |
| --- | --- |
| Axilas | R$ 30,00 |
| Virilha completa | R$ 50,00 |
| Perna inteira | R$ 50,00 |
| Meia perna | R$ 30,00 |
| Braços | R$ 35,00 |
| Abdômen | R$ 30,00 |
| Costas | R$ 40,00 |
| Buço | R$ 15,00 |

As descrições curtas no `index.html` são sugestões — revisar antes de publicar.

## Pacotes

- Epilação ou depilação
- Clareamento

O texto da seção Pacotes (`index.html`, `id="pacotes"`) precisa de revisão antes de publicar.

## Antes de publicar

1. **WhatsApp:** pronto — +55 42 9942-7587 (`https://wa.me/554299427587`), com mensagem pronta por procedimento, nos pacotes e no rodapé.
2. **Instagram:** pronto — https://www.instagram.com/espa_codepil
3. **Foto da Kelly:** falta — trocar o texto “Imagem da pessoa” pela tag `<img>` indicada no comentário do HTML.
4. **Procedimentos:** cada card usa a imagem enviada pelo cliente mostrando a área depilada (em `imagens/`, uma por procedimento) — sem foto real, por ser epilação.
5. **Publicação:** o repositório é privado e o GitHub Pages não libera no plano gratuito enquanto privado. Só tornar público quando a Kelly aprovar — ver a nota no site.

## Velocidade das animações

- `style.css` (`:root`): `--t-zoom` (zoom dos cards, links e setas) e `--t-ui` (cores e detalhes). Aumente os valores para deixar mais lento.
- `script.js` (`animateValue`): duração da rolagem entre seções e do carrossel (380–900 ms conforme a distância).
- As animações decorativas (folhas, ramas) rodam iguais no desktop e no celular, por decisão de design da cliente — não há atalho de `prefers-reduced-motion` no site.

## Nome do procedimento

O nome fica **embaixo, sobre a sombra**, em destaque, junto da descrição e do preço — é a única opção do site.

## Segurança ao publicar

- O site já traz uma política de segurança de conteúdo (CSP) no HTML: só carrega arquivos do próprio site.
- Publique sempre em HTTPS (Netlify, Vercel, GitHub Pages e Cloudflare Pages já fazem isso).
- Se o serviço permitir configurar cabeçalhos, adicione:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Strict-Transport-Security: max-age=31536000`
- Não coloque scripts de terceiros (chat, pixel, analytics) sem avisar a política de privacidade (LGPD).

## Créditos

- Design e desenvolvimento: Sebastião Ortiz da Luz Junior — designer de UI/UX
- Cliente: Kelly Isabel — Espaço Depil
