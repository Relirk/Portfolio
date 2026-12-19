# Portfólio

Site pessoal de Francisco Olvera, feito com [Next.js](https://nextjs.org/) e publicado como site estático no Firebase Hosting.

## Rodando localmente

Requer Node.js 20.12 ou superior.

```bash
cd frontend
npm install
npm run dev
```

O site abre em <http://localhost:3000>.

## Comandos

Todos rodam dentro de `frontend/`.

| Comando             | O que faz                                  |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Servidor de desenvolvimento                |
| `npm run build`     | Gera o site estático em `out/`             |
| `npm run preview`   | Serve a pasta `out/` para conferir o build |
| `npm run thumbs`    | Gera as miniaturas das capas e as imagens de compartilhamento |
| `npm run cv`        | Gera o currículo em PDF a partir de `scripts/cv.html` |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | Verificação de tipos                       |
| `npm test`          | Testa o build em Chrome, Firefox, Safari, Android e iPhone |
| `npm run deploy`    | Faz o build e publica no Firebase Hosting  |

Os testes rodam sobre a pasta `out/`, então faça o build antes. Na primeira vez, instale os navegadores com `npx playwright install`.

## Publicação

Cada push na `master` roda lint, build e testes no GitHub Actions e, se tudo passar, publica o site em <https://franciscoolvera.com>. Um pull request ganha um endereço de prévia.

Para publicar da própria máquina, use `npm run deploy`, que precisa da CLI do Firebase: `npm install -g firebase-tools` e depois `firebase login`.

## Adicionando um projeto

1. Coloque a capa em `frontend/public/assets/projects/`, de preferência em WebP com até 1200 px de largura.
2. Adicione o projeto na categoria certa em `frontend/src/data/projects.json`. A lista é exibida na ordem do arquivo.
3. Rode `npm run thumbs` para criar a miniatura de 640 px da capa e a imagem que aparece ao compartilhar o link.

O projeto ganha sozinho uma página em `/projects/`, com o endereço tirado do título, e entra no `sitemap.xml`. Mudar o título muda o endereço da página.

Campos obrigatórios: `id` (único), `title` e `cover_image`. Opcionais: `cover_focus` (posição horizontal do assunto principal da capa, de 0 a 1, para os cortes verticais), `preview` (vídeo curto e sem som em WebM, guardado em `frontend/public/assets/previews/`, que toca sobre a capa), `creation_date` (`AAAA-MM-DD`, `AAAA-MM` sem o dia ou `AAAA/AAAA` para um período), `description` (HTML), `github_url`, `cdn_url`, `google_play_url`, `apple_store_url` e `apk_download`. Os botões do modal só aparecem para os links preenchidos.

## Onde mexer

| O quê                                  | Arquivo em `frontend/src/`                     |
| -------------------------------------- | ---------------------------------------------- |
| Cores e fontes                         | `app/globals.css` e `app/layout.tsx`           |
| Classes e skills                       | `data/projects.ts`                             |
| Trajetória                             | `data/career.ts`                               |
| Contatos e currículo                   | `constants.ts`                                 |
| Desenhos em pixel (ícones e itens 3D)  | `lib/sprites.ts`                               |
| Cena 3D dos itens (WebGL2 puro)        | `lib/voxel-stage.ts`                           |
| Física do carrossel da home            | `lib/deck.ts`                                  |
| Página de cada projeto                 | `app/projects/[slug]/page.tsx`                 |
| Jogo escondido: regras e tela          | `lib/runner.ts` e `components/arcade/`         |
| Jogo escondido: música e efeitos       | `lib/chiptune.ts` (notas) e `lib/sound.ts`     |
| Página de projetos, uma seção por arquivo | `sections/projects/`                        |
| Movimento contínuo do anel e das filas | `lib/flow.ts` e `lib/drag.ts`                  |

Um desenho novo em `lib/sprites.ts` vira ícone e objeto 3D sem mais nenhum passo: cada letra é um pixel da paleta.

O jogo escondido abre ao clicar no controle do rodapé ou ao quebrar os seis itens 3D do topo da home. A música e os efeitos são gerados por código, sem arquivos de áudio; o botão de som ou a tecla M desliga tudo, e a escolha fica salva.

As animações respeitam a opção "reduzir movimento" do sistema.
