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
  'bell':          '<path d="M9.800 7.800C9.300 3.300 11.600.8 15.200.8c3.900 0 5.700 2.700 5 7l.7.200c.5.200.4 2.700-.7 3.100-.5 2.400-1.600 4-2.900 4.900v2.300L15 20.500l-2.300-2.200V16c-1.300-.9-2.400-2.500-2.900-4.900-1.100-.4-1.200-2.900-.7-3.100z" fill="#f5f1e3"/><path d="M10.600 6.900c.4-1.500 1.300-2.500 2.700-2.700 1.900.8 4.300.8 6.300 2.600" fill="none" stroke="#0f1411" stroke-width=".85" stroke-linecap="round"/><path d="M.8 30c.1-6.800 3.700-9.600 10-11.500L15 28l4.200-9.500c6.300 1.900 9.900 4.700 10 11.500z" fill="#f5f1e3"/><path d="M8.900 19.400l-1.500 4 2.400.400-1 1.700 4.100 4.500M21.100 19.400l1.500 4-2.400.400 1 1.700-4.100 4.500" fill="none" stroke="#0f1411" stroke-width="1" stroke-linejoin="round"/><path d="M13 19.600h4l-1.100 2 1.300 5L15 29.200l-2.200-2.600 1.300-5z" fill="#35b07a" stroke="#0f1411" stroke-width=".7"/>',
};
