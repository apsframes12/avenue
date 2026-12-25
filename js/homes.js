// The Avenue — the shared address book.
// Every device starts from this list. Homes you add or change on the page
// itself are kept on that device only, so to put a new app on every device,
// add it here (or ask Jarvis to).
//
// sub:   which subdivision the home sits in (an id from SUBDIVISIONS)
// icon:  shield, target, play, eye, camera, spark, chart, ball, code, bolt,
//        heart, star, music, bag, book, game, pen, globe
// logo:  the app's own mark from icons.js LOGOS (falls back to icon)
// style: modern (flat roof), classic (pitched roof), tall (two storeys)

export const SUBDIVISIONS = [
  { id: 'legacy',   name: 'Legacy Row',   note: 'Work' },
  { id: 'personal', name: 'The Hideaway', note: 'Just for me' },
];

export const HOMES = [
  { id: 'legacy-arm',    sub: 'legacy',   name: 'Legacy ARM',    url: 'https://apsframes12.github.io/legacy-crm/',    tagline: 'Athletes, deals and the portal', logo: 'legacy-arm', icon: 'shield', color: '#c8ff3d', style: 'modern'  },
  { id: 'programfit',    sub: 'legacy',   name: 'ProgramFit',    url: 'https://apsframes12.github.io/programfit/',    tagline: 'Find the right program',         logo: 'programfit', icon: 'target', color: '#2e8fe0', style: 'classic' },
  { id: 'legacy-studio', sub: 'legacy',   name: 'Legacy Studio', url: 'https://apsframes12.github.io/legacy-studio/', tagline: 'Graphics, carousels and video',  logo: 'legacy-studio', icon: 'play', color: '#ff4d2e', style: 'tall'    },
  { id: 'eyeline-live',  sub: 'personal', name: 'Eyeline Live',  url: 'https://apsframes12.github.io/Eyeline-Live/',  tagline: 'AI camera that frames the shot', logo: 'eyeline', icon: 'eye', color: '#ff9a3c', style: 'classic' },
  { id: 'bell',          sub: 'personal', name: 'Bell',          url: 'https://claude.ai/artifact/WpC92GjTvje8cwpTed9yis', tagline: 'From opening bell to closing bell', logo: 'bell', icon: 'chart', color: '#35b07a', style: 'modern' },
];
