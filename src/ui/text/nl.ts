import type { BookText } from '.'

export const nl: BookText = {
  language: 'Nederlands',
  pickLanguage: 'Taal',
  // Named after the emoji on the cover, because the Fixer's screen shows the English name.
  books: { kid: 'Zonnebloemboek', grownup: 'Uilenboek' },
  heading: (book) => `Het ${book}`,
  intro: 'Jij bent de Helper. Lees dit, stel vragen en vertel de Monteur wat die moet doen. Drie keer oeps en het gaat SPLETS!',
  print: 'Printen',
  wrongBook: (other) => `Verkeerd boek? Open het ${other}`,
  askFixer: 'Vraag de Monteur:',
  charms: { heart: 'hart', drop: 'druppel', star: 'ster', clover: 'klaver', moon: 'maan' },
  actions: { feed: 'Geef eten', tickle: 'Kietel', sing: 'Zing een liedje' },
  tops: { horns: 'hoorns', hair: 'haar', bow: 'strik' },
  animals: { frog: 'Kikker', cat: 'Kat', duck: 'Eend', cow: 'Koe' },
  snacks: { pizza: 'Pizza', banana: 'Banaan', cheese: 'Kaas', donut: 'Donut' },
  wires: {
    title: 'Draden',
    ask: '“Welke plaatjes zitten er op de draden, van boven naar beneden?”',
    how: {
      kid: 'Knip maar één draad door.',
      grownup: 'Knip maar één draad door. Ga de lijst van boven naar beneden af en stop bij het eerste ja.',
    },
    rules: {
      anyStar: { when: 'Is er een draad met ⭐?', cut: 'Knip de draad met ⭐ door. (Meer dan één? Knip de bovenste.)' },
      noStar: { when: 'Helemaal geen ⭐?', cut: 'Knip de onderste draad door.' },
      manyHearts: { when: 'Twee of meer draden met ❤️?', cut: 'Knip de onderste draad met ❤️ door.' },
      noDrop: { when: 'Anders: helemaal geen draad met 💧?', cut: 'Knip de tweede draad van boven door.' },
      starLast: { when: 'Anders: zit er een ⭐ op de onderste draad?', cut: 'Knip de bovenste draad door.' },
      otherwise: { when: 'Niets van dit alles?', cut: 'Knip de onderste draad met 💧 door.' },
    },
    pictures: 'De plaatjes:',
  },
  monster: {
    title: 'Monsters met kuren',
    ask: { kid: '“Hoeveel ogen heeft het?”', grownup: '“Hoeveel ogen heeft het, en wat zit er op zijn hoofd?”' },
    how: 'Na elk goed antwoord komt er een nieuw monster. De kleur maakt niet uit.',
  },
  echo: {
    title: 'Dieren in de war',
    ask: {
      kid: '“Druk op ▶. Welke dieren lichten op, in welke volgorde?”',
      grownup: '“Zie je een ☀️ of een 🌙? Druk op ▶. Welke dieren lichten op, in welke volgorde?”',
    },
    how: 'De dieren zijn in de war! Ruil elk dier om en druk dan op de nieuwe dieren, in dezelfde volgorde.',
    lights: 'Dit licht op',
    press: 'Druk op',
    pressIf: (sign) => `Bij ${sign} druk op`,
    ignoreSign: 'De ☀️ of 🌙 doet niet mee.',
    restart: 'Oeps? Het wijsje begint weer bij het eerste dier.',
  },
  doodle: {
    title: 'Krabbels',
    ask: { kid: '“Hoe ziet de krabbel eruit?”', grownup: '“Hoe zien de twee krabbels eruit?”' },
    how: {
      kid: 'Zoek hier dezelfde krabbel en druk op het hapje dat erbij hoort.',
      grownup: 'Zoek beide krabbels, tel hun getallen bij elkaar op en druk op het hapje dat bij het totaal hoort.',
    },
  },
}
