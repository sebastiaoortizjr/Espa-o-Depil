# Espaço Depil — Kelly Isabel

Site institucional do **Espaço Depil**, estúdio de epilação da **Kelly Isabel**.

Apresenta os cuidados pré e pós-epilação, os procedimentos com valores, os pacotes e os canais de contato — com agendamento direto pelo WhatsApp em cada procedimento.

> Status: estrutura pronta. Falta preencher os dados da cliente antes de publicar — ver [Antes de publicar](#antes-de-publicar).

## Tecnologias

- HTML, CSS e JavaScript puros — sem frameworks e sem dependências externas
- Fonte Inter hospedada no próprio site (`fonts/`)
- Layout responsivo: desktop 1440 px, tablet, celular 390 px e telas bem estreitas a partir de 160 px

## Estrutura

```
espaco-depil/
├── index.html                  # Estrutura e conteúdo da página
├── style.css                   # Layout, cores e responsividade
├── script.js                   # Menu móvel, item ativo e carrossel
├── ramas-procedimentos.svg     # Moldura botânica dos cards de procedimentos
├── fonts/
│   └── inter-latin-wght-normal.woff2
├── imagens/                    # Imagens dos procedimentos (a adicionar)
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

1. **WhatsApp:** em `script.js`, preencher `WHATSAPP_NUMBER` com 55 + DDD + número (só números). Vale para todos os botões.
2. **Instagram:** trocar `https://instagram.com/` pelo perfil da cliente.
3. **Foto da Kelly:** trocar o texto “Imagem da pessoa” pela tag `<img>` indicada no comentário do HTML.
4. **Imagens dos procedimentos:** colocar em `imagens/`, proporção 4:5 (~640×800 px), WebP até ~80 KB cada. Ver o comentário no `index.html`.
5. **Revisar** as descrições dos procedimentos e o texto da seção Pacotes.

## Velocidade das animações

- `style.css` (`:root`): `--t-zoom` (zoom dos cards, links e setas), `--t-fade-out` e `--t-fade-in` (bolha do menu) e `--t-ui` (cores e detalhes). Aumente os valores para deixar mais lento.
- `script.js` (`NAV_SPRING`): velocidade da bolha do menu. Quanto menor o `omega`, mais lento ela desliza. `zeta` 1 = sem balanço; menor que 1 = balança um pouco no final.
- `script.js` (`animateValue`): duração da rolagem entre seções e do carrossel.

## Nome do procedimento: embaixo ou no topo

Padrão do site: o nome fica **embaixo, sobre a sombra**, junto da descrição e do valor.

Para colocá-lo no **topo da imagem**, adicione a classe `title-top` em `<div class="procedure-track">` no `index.html`.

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
