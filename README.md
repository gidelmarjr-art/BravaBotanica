# Brava Botânic

**Site e loja de um refrigerante botânico artesanal, com uma lata em 3D que acompanha a rolagem da página.**

![Tela inicial da Brava Botânic, com a lata verde em 3D à frente de uma mata](docs/imagens/inicio.webp)

> **Em desenvolvimento.** O carrinho funciona, mas ainda não há pagamento, e nenhum pedido é enviado. Avaliações, informações nutricionais, prazos e parte dos preços são exemplos e precisam ser trocados antes da publicação.

**Neste documento:** [O projeto](#o-projeto) · [O que dá para fazer](#o-que-dá-para-fazer) · [Telas](#telas) · [Tecnologias](#tecnologias) · [Como rodar](#como-rodar) · [Como funciona por dentro](#como-funciona-por-dentro) · [Como editar o conteúdo](#como-editar-o-conteúdo) · [Antes de publicar](#antes-de-publicar)

## O projeto

A Brava Botânic é uma marca de refrigerante feito com extrato natural, sem corante e sem conservante. O site apresenta a bebida e leva a pessoa até a compra, em duas páginas: a inicial e a de sabores.

A lata é a protagonista: ela aparece na abertura, atravessa a tela conforme a pessoa rola e muda de rótulo a cada sabor.

| Sabor | Ingredientes | Como é |
| --- | --- | --- |
| **Verde Botânico** | Limão siciliano e hortelã | Cítrico, seco e refrescante |
| **Âmbar Gengibre** | Gengibre fresco e casca de limão | Picante, quente e comprido |
| **Roxo Hibisco** | Flor de hibisco e limão | Floral, ácido e vivo |
| **Laranja Tangerina** | Tangerina e alecrim | Cítrico, solar e perfumado |
| **Amarelo Maracujá** | Maracujá e manjericão | Ácido, cheiroso e tropical |
| **Rosa Melancia** | Melancia e hortelã | Leve, fresco e suculento |
| **Rubro Pitanga** | Pitanga e pimenta-rosa | Frutado, com ardor no fim |
| **Preto Jabuticaba** | Jabuticaba e canela | Encorpado, escuro e quente |
| **Oliva Mate** | Erva-mate e limão siciliano | Herbal, tostado e seco |
| **Azul Cunhã** | Flor de cunhã e capim-limão | Floral, limpo e delicado |
| **Branco Coco** | Coco e limão-taiti | Macio, leve e cítrico |

A página inicial mostra os três primeiros. Os onze ficam na página de sabores, em `/sabores/`.

## O que dá para fazer

| Recurso | Na prática |
| --- | --- |
| **Conhecer os sabores** | Trocar o sabor muda o rótulo da lata, os ingredientes em volta, a cor da tela e as informações. |
| **Escolher como comprar** | Packs de 6 ou 12 latas, ou uma caixa com os três primeiros sabores. A compra pode ser única ou por assinatura mensal, com 15% de desconto. |
| **Explorar os 11 sabores** | Uma página só para eles: girar cada lata em 3D, filtrar por tipo e ver com que comida combina. |
| **Comprar pelo atalho** | Em parte da página, um cartão acompanha a rolagem com o sabor escolhido. |
| **Usar o carrinho** | Mudar quantidades e ver o total. Os itens continuam lá depois de fechar o navegador. |
| **Saber mais** | Ver a composição, ler avaliações e tirar dúvidas sobre entrega, conservação e assinatura. |

O site se adapta a celular, tablet e computador e reduz as animações para quem ativou essa preferência no aparelho. Se o 3D não puder ser exibido, uma imagem da lata aparece no lugar.

## Telas

**Sabores:** cada um tem a sua cor, o seu rótulo e os seus ingredientes.

![Lata Verde Botânico em 3D sobre fundo verde, com limão, hortelã e gelo em volta](docs/imagens/sabores.webp)

**Página de sabores:** os onze ficam na fila de selos, e a lata pode ser girada.

![Página de sabores com a lata Rubro Pitanga em 3D e a fila com os onze selos](docs/imagens/pagina-sabores.webp)

**Loja:** o preço muda conforme o pack e a forma de compra.

![Quatro produtos da loja, com a opção de assinatura mensal selecionada](docs/imagens/loja.webp)

**No celular:**

<img src="docs/imagens/celular.webp" alt="Tela inicial da Brava Botânic no celular" width="280">

## Tecnologias

| Tecnologia | Papel no projeto |
| --- | --- |
| [React 19](https://react.dev) | Interface do site, dividida em componentes |
| [TypeScript](https://www.typescriptlang.org) | Verificação de tipos, que aponta erros antes de o site ir ao ar |
| [Vite](https://vite.dev) | Servidor de desenvolvimento e geração da versão final |
| [Three.js](https://threejs.org) | Lata, ingredientes, gelo e gotas em 3D |
| CSS puro | Visual, adaptação às telas e transições |
| [Fontsource](https://fontsource.org) | Fontes Gloock e Outfit servidas junto com o site |

## Como rodar

Você precisa do [Git](https://git-scm.com) e do [Node.js](https://nodejs.org) 22.12 ou mais recente (a versão 20 também serve, a partir da 20.19).

```bash
git clone https://github.com/gidelmarjr-art/Brava-Bot-nica.git
cd Brava-Bot-nica
npm install
npm run dev
```

Depois, abra <http://localhost:5173> no navegador. Não é preciso configurar chaves, banco de dados ou variáveis de ambiente.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o site em modo de desenvolvimento |
| `npm run build` | Verifica os tipos e gera a versão final na pasta `dist` |
| `npm run preview` | Abre a versão final, depois do `build` |

**Apareceu "Found another Vite dev process"?** O site já está aberto em outro terminal. Use o endereço que aparece na mensagem, ou encerre o outro com `Ctrl + C`.

## Como funciona por dentro

```text
src/
  data.ts       Sabores, preços, textos e links
  App.tsx       Ordem das seções da página inicial
  sabores.tsx   Entrada da página de sabores
  components/   Partes da interface
  scene/        Lata, rótulos, ingredientes e cena 3D
  lib/          Carrinho e comportamentos da rolagem
  render.ts     Gerador das imagens de produto
  styles.css    Visual do site
sabores/        HTML da página de sabores
public/img/     Imagens usadas na página
docs/           Imagens deste documento
render.html     Página de apoio do gerador de imagens
```

**Principais decisões**

- **3D feito em código.** A lata, os ingredientes e os rótulos são criados pelo próprio projeto, sem baixar modelos prontos. Para mudar a cor ou o nome no rótulo, basta editar os dados do sabor.
- **Uma lata, vários usos.** As imagens dos produtos saem da mesma lata do site, com o apoio de `render.html`. Assim, a loja e a abertura mostram a mesma embalagem.
- **3D carregado à parte.** O código da cena é baixado separado do restante da página e para de ser desenhado quando sai da tela. O contador da abertura acompanha esse carregamento.
- **Sem servidor próprio.** O carrinho fica salvo no navegador da pessoa (`localStorage`).

## Como editar o conteúdo

Sabores, preços, desconto da assinatura, avaliações, dúvidas e links ficam em [`src/data.ts`](src/data.ts). Os valores estão em centavos: `8990` significa R$ 89,90. Os trechos marcados com `AMOSTRA` são exemplos que precisam de confirmação.

Ao mudar o rótulo ou a cor de uma lata, gere de novo as imagens de produto, porque as da loja são arquivos prontos. Com o site rodando, abra `/render.html` e use `await shot("pack-verde")` no console do navegador: o resultado é um PNG em texto (data URL), que deve ser convertido para WebP e salvo em `public/img/`. Os nomes são `pack-` ou `hover-` seguidos do `id` do sabor em `data.ts`, como `verde` ou `pitanga`.

## Antes de publicar

- [ ] Trocar açúcar e calorias pelos valores do laudo nutricional
- [ ] Trocar as avaliações por depoimentos reais e autorizados
- [ ] Confirmar preços, prazos de entrega e condições da assinatura
- [ ] Ligar o botão "Finalizar pedido" a um serviço de pagamento
- [ ] Criar a área "Minha Conta" e um contato para bares e mercados
- [ ] Colocar os endereços do Instagram e do TikTok
- [ ] Criar testes automatizados

## Autoria

Desenvolvido por [gidelmarjr-art](https://github.com/gidelmarjr-art).
