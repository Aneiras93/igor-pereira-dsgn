# IGOR PEREIRA DSGN — site

Site do estúdio feito com [Astro](https://astro.build), animações em [GSAP](https://gsap.com) (ScrollTrigger) e rolagem suave com [Lenis](https://lenis.darkroom.engineering). Saída 100% estática, publicada na Vercel.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:4321
npm run build    # gera ./dist
npm run preview  # serve o build
```

## Estrutura

- `src/pages/index.astro`: monta a página com as seções.
- `src/components/`: uma seção por arquivo (Header, Hero, Projects, About, Services, Contact, Footer, Overlays).
- `src/styles/global.css`: estilos do site.
- `src/data/projects.json`: dados das missões (peças, textos, fatos).
- `src/data/en.json`: traduções PT → EN.
- `src/scripts/`: `motion.ts` (GSAP + Lenis), `i18n.ts`, `projects.ts` (página da missão e lightbox), `forms.ts`, `popup.ts`, `menu.ts`.
- `public/img/`: imagens.

## Animações

Ficam todas em `src/scripts/motion.ts` e são desligadas quando o visitante pede movimento reduzido no sistema. O texto nunca é dividido em pedaços, para a tradução PT/EN continuar funcionando.

## Seção "Da ideia ao projeto"

Os ingredientes levam sempre à mesma decolagem e à mesma arte final. Dois arquivos entram à mão:

| Arquivo | O que é |
| --- | --- |
| `public/img/launch/nave.png` | A nave: PNG com fundo transparente, nariz para cima, sem chama e sem sombra (a chama é animada pelo site). Algo como 1200 x 2000 px. |
| `public/img/launch/arte-final.webp` | A arte final que aparece na chegada. Proporção 4:5, por exemplo 1600 x 2000 px. |

Enquanto os arquivos não existem, aparecem uma nave e uma arte desenhadas em código, só como substitutas.

O ponto da janela da nave para onde o ingrediente voa fica em `--win-x` e `--win-y` (classe `.shipbox` em `src/styles/global.css`). O tamanho da chama fica em `--flame-w`.
