// The Avenue — the shared address book.
// Every device starts from this list. Homes you add or change on the page
// itself are kept on that device only, so to put a new app on every device,
// add it here (or ask Jarvis to).
//
// sub:   which subdivision the home sits in (an id from SUBDIVISIONS)
// soon:  true for a reserved lot: a house going up, with nothing to open yet
// icon:  shield, target, play, eye, camera, spark, chart, ball, code, bolt,
//        heart, star, music, bag, book, game, pen, globe
// logo:  the app's own mark from icons.js LOGOS (falls back to icon)
// style: modern (flat roof), classic (pitched roof), tall (two storeys);
//        in a 'city' these pick the tower: glass slab, stepped, or slanted top

//
// Subdivisions, from the street in. place: 'court' is a ring of homes
// around a green before the main gate (room for one), 'city' draws its homes as
// office towers, 'enclave' gets its own wall and gate inside the gate, and no
// place means an ordinary street inside the gate.

export const SUBDIVISIONS = [
  { id: 'commons',  name: 'The Commons',  note: 'Outside the gate', place: 'court' },
  { id: 'legacy',   name: 'Legacy Row',   note: 'Work', place: 'city' },
  { id: 'personal', name: 'The Hideaway', note: 'Just for me', place: 'enclave' },
];

export const HOMES = [
  { id: 'eyeline-live',  sub: 'commons',  name: 'Eyeline Live',  url: 'https://apsframes12.github.io/Eyeline-Live/',  tagline: 'AI camera that frames the shot', logo: 'eyeline', icon: 'eye', color: '#ff9a3c', style: 'classic' },
  { id: 'legacy-arm',    sub: 'legacy',   name: 'Legacy ARM',    url: 'https://apsframes12.github.io/legacy-crm/',    tagline: 'Athletes, deals and the portal', logo: 'legacy-arm', icon: 'shield', color: '#c8ff3d', style: 'modern'  },
  { id: 'programfit',    sub: 'legacy',   name: 'ProgramFit',    url: 'https://apsframes12.github.io/programfit/',    tagline: 'Find the right program',         logo: 'programfit', icon: 'target', color: '#2e8fe0', style: 'classic' },
  { id: 'legacy-studio', sub: 'legacy',   name: 'Legacy Studio', url: 'https://apsframes12.github.io/legacy-studio/', tagline: 'Graphics, carousels and video',  logo: 'legacy-studio', icon: 'play', color: '#ff4d2e', style: 'tall'    },
  { id: 'cutroom',       sub: 'personal', name: 'Cutroom',       url: 'https://apsframes12.github.io/cutroom/',       tagline: 'Your AI video editor',           logo: 'cutroom', icon: 'play', color: '#ff3d5a', style: 'modern' },
  { id: 'bell',          sub: 'personal', name: 'Bell',          url: 'https://claude.ai/artifact/WpC92GjTvje8cwpTed9yis', tagline: 'From opening bell to closing bell', logo: 'bell', icon: 'chart', color: '#35b07a', style: 'modern' },
  { id: 'docket',        sub: 'personal', name: 'Docket',        url: 'https://apsframes12.github.io/docket/',        tagline: 'Everything on your plate',       logo: 'docket', icon: 'book', color: '#9a6bff', style: 'classic' },
  { id: 'fitcheck',      sub: 'personal', name: 'Fit Check',     url: 'https://apsframes12.github.io/fit-check/',     tagline: 'Today\'s outfit, picked for you', logo: 'fitcheck', icon: 'bag', color: '#ff8a5b', style: 'classic' },
  { id: 'github',        sub: 'personal', name: 'GitHub',        url: 'https://github.com/apsframes12',               tagline: 'All your code, in one place',    logo: 'github', icon: 'code', color: '#e6e6e6', style: 'modern' },
  { id: 'stack',         sub: 'personal', name: 'Stack',         url: 'https://apsframes12.github.io/stack/',         tagline: 'Your net worth, growing',        logo: 'stack', icon: 'chart', color: '#3ddc97', style: 'modern' },
];
