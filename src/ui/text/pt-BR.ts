import type { BookText } from '.'

export const ptBR: BookText = {
  language: 'Português (Brasil)',
  pickLanguage: 'Idioma',
  // Named after the emoji on the cover, because the Fixer's screen shows the English name.
  books: { kid: 'Livro do Girassol', grownup: 'Livro da Coruja' },
  heading: (book) => book,
  intro: 'Sua missão é ajudar! Leia o livro, faça perguntas e diga o que fazer a quem está consertando. Três erros e… SPLASH!',
  print: 'Imprimir',
  wrongBook: (other) => `Livro errado? Abra o ${other}`,
  askFixer: 'Pergunte a quem está consertando:',
  charms: { heart: 'coração', drop: 'gota', star: 'estrela', clover: 'trevo', moon: 'lua' },
  actions: { feed: 'Dê comida', tickle: 'Faça cócegas', sing: 'Cante' },
  tops: { horns: 'chifres', hair: 'cabelo', bow: 'laço' },
  animals: { frog: 'Sapo', cat: 'Gato', duck: 'Pato', cow: 'Vaca' },
  snacks: { pizza: 'Pizza', banana: 'Banana', cheese: 'Queijo', donut: 'Donut' },
  wires: {
    title: 'Fios',
    ask: '“Quais figuras estão nos fios, de cima para baixo?”',
    how: {
      kid: 'Corte só um fio.',
      grownup: 'Corte só um fio. Siga a lista de cima para baixo e pare no primeiro sim.',
    },
    rules: {
      anyStar: { when: 'Tem algum fio com ⭐?', cut: 'Corte o fio com ⭐. (Mais de um? Corte o que está mais em cima.)' },
      noStar: { when: 'Nenhuma ⭐?', cut: 'Corte o último fio, o de baixo.' },
      manyHearts: { when: 'Dois ou mais fios com ❤️?', cut: 'Corte o fio com ❤️ que está mais embaixo.' },
      noDrop: { when: 'Se não: nenhum fio com 💧?', cut: 'Corte o segundo fio, contando de cima.' },
      starLast: { when: 'Se não: o último fio, o de baixo, tem ⭐?', cut: 'Corte o primeiro fio, o de cima.' },
      otherwise: { when: 'Nada disso?', cut: 'Corte o fio com 💧 que está mais embaixo.' },
    },
    pictures: 'As figuras:',
  },
  monster: {
    title: 'Monstros temperamentais',
    ask: { kid: '“Quantos olhos ele tem?”', grownup: '“Quantos olhos ele tem, e o que tem na cabeça?”' },
    how: 'A cada resposta certa aparece outro monstro. A cor dele não importa.',
  },
  echo: {
    title: 'Bichos trocados',
    ask: {
      kid: '“Aperte ▶. Quais bichos acendem, e em que ordem?”',
      grownup: '“Tem um ☀️ ou uma 🌙? Aperte ▶. Quais bichos acendem, e em que ordem?”',
    },
    how: 'Os bichos estão trocados! Troque cada um pelo seu par e aperte os novos na mesma ordem.',
    lights: 'Acende',
    press: 'Aperte',
    pressIf: (sign) => `Com ${sign}, aperte`,
    ignoreSign: 'Ignore o ☀️ ou a 🌙.',
    restart: 'Errou? A música recomeça do primeiro bicho.',
  },
  doodle: {
    title: 'Rabiscos',
    ask: { kid: '“Como é o rabisco?”', grownup: '“Como são os dois rabiscos?”' },
    how: {
      kid: 'Ache o mesmo rabisco aqui e aperte o lanche dele.',
      grownup: 'Ache os dois rabiscos, some os números e aperte o lanche do total.',
    },
  },
}
