import type { BookText } from '.'

export const en: BookText = {
  language: 'English',
  pickLanguage: 'Language',
  books: { kid: 'Sunny Book', grownup: 'Tricky Book' },
  heading: (book) => `The ${book}`,
  intro: 'You are the Helper. Read this, ask questions, and tell the Fixer what to do. Three oopses and it goes SPLAT!',
  print: 'Print',
  wrongBook: (other) => `Wrong book? Open the ${other}`,
  askFixer: 'Ask the Fixer:',
  charms: { heart: 'heart', drop: 'drop', star: 'star', clover: 'clover', moon: 'moon' },
  actions: { feed: 'Feed it', tickle: 'Tickle it', sing: 'Sing to it' },
  tops: { horns: 'horns', hair: 'hair', bow: 'bow' },
  animals: { frog: 'Frog', cat: 'Cat', duck: 'Duck', cow: 'Cow' },
  snacks: { pizza: 'Pizza', banana: 'Banana', cheese: 'Cheese', donut: 'Donut' },
  wires: {
    title: 'Wires',
    ask: '“Which pictures are on the wires, from top to bottom?”',
    how: {
      kid: 'Cut just one wire.',
      grownup: 'Cut just one wire. Go down the list and stop at the first yes.',
    },
    rules: {
      anyStar: { when: 'Is there a ⭐ wire?', cut: 'Cut the ⭐ wire. (More than one? Cut the highest one.)' },
      noStar: { when: 'No ⭐ at all?', cut: 'Cut the bottom wire.' },
      manyHearts: { when: 'Two or more ❤️ wires?', cut: 'Cut the lowest ❤️ wire.' },
      noDrop: { when: 'Otherwise, no 💧 wires at all?', cut: 'Cut the second wire from the top.' },
      starLast: { when: 'Otherwise, is the bottom wire ⭐?', cut: 'Cut the top wire.' },
      otherwise: { when: 'None of those?', cut: 'Cut the lowest 💧 wire.' },
    },
    pictures: 'The pictures:',
  },
  monster: {
    title: 'Moody monsters',
    ask: { kid: '“How many eyes does it have?”', grownup: '“How many eyes, and what is on its head?”' },
    how: 'Another monster pops up after each right answer. Its color does not matter.',
  },
  echo: {
    title: 'Mixed-up animals',
    ask: {
      kid: '“Press ▶. Which animals light up, in order?”',
      grownup: '“Is there a ☀️ or a 🌙? Press ▶. Which animals light up, in order?”',
    },
    how: 'The animals are mixed up! Swap each one, then press the new ones in the same order.',
    lights: 'It lights up',
    press: 'Press',
    pressIf: (sign) => `Press if ${sign}`,
    ignoreSign: 'Ignore the ☀️ or 🌙.',
    restart: 'Oops? The tune starts again from the first animal.',
  },
  doodle: {
    title: 'Doodles',
    ask: { kid: '“What does the doodle look like?”', grownup: '“What do the two doodles look like?”' },
    how: {
      kid: 'Find the same doodle here, then press its snack.',
      grownup: 'Find both doodles, add their numbers together, then press the snack for the total.',
    },
  },
}
