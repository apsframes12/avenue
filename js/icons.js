// 24x24 line icons, drawn with stroke="currentColor".
export const ICONS = {
  shield: '<path d="M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/>',
  play:   '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.2v5.6l4.6-2.8z" fill="currentColor"/>',
  eye:    '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  spark:  '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  chart:  '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  ball:   '<ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-35 12 12)"/><path d="M9.5 14.5l5-5M10.5 11l2.5 2.5M12 9.5l2.5 2.5"/>',
  code:   '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  bolt:   '<path d="M13 2L5 13h6l-1 9 8-11h-6z"/>',
  heart:  '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.6 4.2 4.2 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  star:   '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>',
  music:  '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  bag:    '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>',
  book:   '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/>',
  game:   '<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M8 10v4M6 12h4"/><circle cx="15.5" cy="11" r=".8" fill="currentColor"/><circle cx="17.5" cy="13" r=".8" fill="currentColor"/>',
  pen:    '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  globe:  '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
};
export const ICON_NAMES = Object.keys(ICONS);

// Each app's own mark, as drawn in that app (30x30 viewBox, for a dark tile).
export const LOGOS = {
  'legacy-arm':    '<path d="M4 3h7v17h12l-3 7H4z" fill="#fff"/><path d="M15 3h11l-4 9h-7z" fill="#c8ff3d"/>',
  'legacy-studio': '<path d="M4 3h7v17h12l-3 7H4z" fill="#fff"/><path d="M15 3h11l-4 9h-7z" fill="#ff4d2e"/>',
  'programfit':    '<g transform="translate(-1 -1)"><path d="M8 6h11l5 5v5l-5 5h-5v6H8z" fill="#fff"/><path d="M14 11h4l1 1v3l-1 1h-4z" fill="#0b0b0c"/><path d="M19 22h6l-3 5h-6z" fill="#2E8FE0"/></g>',
  'eyeline':       '<rect x="4.5" y="4.5" width="21" height="21" rx="5.5" fill="none" stroke="#ff5a3c" stroke-width="3"/><rect x="10" y="10" width="10" height="10" rx="2" fill="#ff5a3c"/>',
  'bell':          '<path d="M15 5a7.500 7.500 0 0 0-7.500 7.500c0 5-1.500 6.900-2.500 8.100h20c-1-1.200-2.500-3.100-2.500-8.100A7.500 7.500 0 0 0 15 5zM15 5V3" fill="none" stroke="#f5f1e3" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.500 24.200a3.700 3.700 0 0 0 7 0" fill="none" stroke="#35b07a" stroke-width="2.800" stroke-linecap="round"/>',
};
