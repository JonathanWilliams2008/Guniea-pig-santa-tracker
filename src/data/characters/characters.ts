import type { Character } from '../../types';

/**
 * The initial character roster. Add more characters here (and an asset in
 * the manifest) without touching any component or the tracking engine.
 */
export const characters: Character[] = [
  {
    id: 'santa-guinea-pig',
    name: 'Santa Guinea Pig',
    role: 'Head of Christmas Operations, North Pole Hutch',
    biography:
      "Once a humble hutch-dweller with a passion for hoarding hay, Santa Guinea Pig now leads the world's most ambitious overnight delivery operation. He insists the beard is real. It is, in fact, extremely fluffy fur.",
    funFacts: [
      'Can fit an implausible number of presents into cheek pouches "for safekeeping."',
      'Refuses to travel without a thermos of warm dandelion tea.',
      'Has never once used a chimney correctly on the first try.',
    ],
    personality: 'Jolly, easily distracted by vegetables, fiercely loyal to his reindeer crew.',
    imageAssetKey: 'characters.santa',
    displayOrder: 0,
    isActive: true,
  },
  {
    id: 'biscuit',
    name: 'Biscuit',
    role: 'Chief Sleigh-Puller',
    biography:
      'Biscuit has pulled the sleigh for eleven consecutive years and treats every flight like a personal fitness challenge. Famously competitive about wind speed.',
    funFacts: ['Keeps a running personal best for fastest Pacific crossing.', 'Allergic to being told to slow down.'],
    personality: 'Determined, a little smug about antler size.',
    imageAssetKey: 'characters.reindeerBiscuit',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'clover',
    name: 'Clover',
    role: 'Hay Navigator',
    biography:
      "Clover charts the route by smell alone, claiming she can detect a good hay supply from twenty thousand feet. She has never once been wrong, allegedly.",
    funFacts: ['Insists on a mid-flight snack break every single trip.', 'Keeps snacks hidden in at least four separate locations.'],
    personality: 'Calm, snack-motivated, suspiciously well-prepared.',
    imageAssetKey: 'characters.reindeerClover',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'pepper',
    name: 'Pepper',
    role: 'Weather Forecaster',
    biography:
      "Pepper predicts storms by the twitch of his whiskers, a method with a surprisingly strong track record. He takes full credit for every clear night sky.",
    funFacts: ['Owns a tiny pair of sunglasses for daytime legs of the journey.', 'Once rerouted the whole sleigh around a single cloud he didn\'t like the look of.'],
    personality: 'Dramatic, weather-obsessed, secretly a big softie.',
    imageAssetKey: 'characters.reindeerPepper',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'nibbles',
    name: 'Nibbles',
    role: 'Snack Logistics Officer',
    biography:
      'Nibbles is responsible for provisioning every reindeer snack break, a job she takes with the gravity of a national security briefing.',
    funFacts: ['Maintains a spreadsheet of hay quality by country.', 'Has strong, frequently shared opinions about carrot freshness.'],
    personality: 'Organised, opinionated, allergic to running out of snacks.',
    imageAssetKey: 'characters.reindeerNibbles',
    displayOrder: 4,
    isActive: true,
  },
];
