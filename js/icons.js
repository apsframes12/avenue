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
  'fitcheck':      '<g fill="none" stroke="#ff8a5b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M13.1 9.6a1.9 1.9 0 1 1 1.9 1.9v1.4"/><path d="M15 12.9 6.9 18.4a1.1 1.1 0 0 0 .6 2h15a1.1 1.1 0 0 0 .6-2z"/></g><rect x="11.6" y="22.6" width="6.8" height="1.1" rx=".55" fill="#e9c77b"/>',
  'docket':        '<g transform="translate(-1.2 0)"><path d="M10.1 8V22h5.3c3.9 0 6.9-3 6.9-7s-3-7-6.9-7z" fill="none" stroke="#6f8cff" stroke-width="2.1" stroke-linejoin="round"/><rect x="12.7" y="11.9" width="5.4" height="1.1" rx=".55" fill="#f4f1ea" opacity=".92"/><rect x="12.7" y="14.5" width="6.9" height="1.1" rx=".55" fill="#f4f1ea" opacity=".55"/><rect x="12.7" y="17.1" width="4.1" height="1.1" rx=".55" fill="#f4f1ea" opacity=".3"/><circle cx="20.2" cy="8.1" r="1" fill="#e9c77b"/></g>',
  'stack':         '<rect x="5" y="20" width="20" height="5" rx="1.8" fill="#3ddc97"/><rect x="7.2" y="13" width="15.6" height="5" rx="1.8" fill="#3ddc97" opacity=".72"/><rect x="9.4" y="6" width="11.2" height="5" rx="1.8" fill="#3ddc97" opacity=".45"/>',
  'eyeline':       '<rect x="4.5" y="4.5" width="21" height="21" rx="5.5" fill="none" stroke="#ff5a3c" stroke-width="3"/><rect x="10" y="10" width="10" height="10" rx="2" fill="#ff5a3c"/>',
  'jarvis':        '<path d="M2 30c.4-5 2.8-7.4 7-8.4l4-1h4l4 1c4.2 1 6.6 3.4 7 8.4z" fill="#1d222c"/><path d="M13 20.6h4l-2 6.4z" fill="#eef1f6"/><path d="M14.2 21.6h1.6l.4 5.4-1.2 1.4-1.2-1.4z" fill="#1f4fa8"/><rect x="13.4" y="17.4" width="3.2" height="3.4" rx=".8" fill="#3a4250"/><path d="M15 2.4c5 0 8 2.8 8 7.4v3.2c0 3.6-2.6 5.6-8 5.6s-8-2-8-5.6V9.8c0-4.6 3-7.4 8-7.4z" fill="#3a404c"/><path d="M15 7.4c4.4 0 6.6 1 6.8 2.8.2 1.4 0 2.6-.5 3.4-.6 1-2.8 1.8-6.3 1.8s-5.7-.8-6.3-1.8c-.5-.8-.7-2-.5-3.4.2-1.8 2.4-2.8 6.8-2.8z" fill="#050a14"/><g fill="#4cc9ff"><rect x="10.2" y="10.6" width=".9" height="1.6" rx=".45"/><rect x="11.7" y="9.9" width=".9" height="3" rx=".45"/><rect x="13.2" y="9.2" width=".9" height="4.4" rx=".45"/><rect x="14.7" y="8.7" width=".9" height="5.4" rx=".45"/><rect x="16.2" y="9.3" width=".9" height="4.2" rx=".45"/><rect x="17.7" y="10" width=".9" height="2.8" rx=".45"/><rect x="19.2" y="10.7" width=".9" height="1.4" rx=".45"/></g><path d="M12 4.6l3 1.4 3-1.4M15 3v3" fill="none" stroke="#4cc9ff" stroke-width=".5" stroke-linecap="round" opacity=".8"/>',
  'bell':          '<g transform="translate(.750 1.500) scale(.95)"><path d="M12.300 14.500h5.400v5.500h-5.400z" fill="#f5f1e3"/><path d="M12.300 15.800c1.600 1.300 3.800 1.300 5.400 0v1.500c-1.500 1.500-3.900 1.500-5.400 0z" fill="#000" opacity=".22"/><path d="M11.500 8.300H9.900c-1-.2-1.300.5-1.100 1.600.2 1.100.7 1.900 1.500 1.900h1.700zM18.500 8.300h1.600c1-.2 1.300.5 1.100 1.600-.2 1.100-.7 1.900-1.500 1.900H18z" fill="#f5f1e3"/><path d="M9.900 7.200c0-3.700 2-5.400 5.100-5.400s5.100 1.700 5.100 5.400c0 5-2 9.300-5.100 9.300S9.900 12.200 9.900 7.200z" fill="#f5f1e3"/><path d="M9.800 9.700C9 8 8.400 6 8.700 4.200 9.200 1.300 11.900-.2 15.400-.2c4 0 6.300 1.900 6.200 5.200 0 1.700-.6 3.300-1.300 4.700l-.7-.1c.1-1.500-.1-2.700-.7-3.700-.4-.7-.9-1.100-1.500-1.300-1.600.8-3.400.9-5.200.1-.6.300-1.100.8-1.400 1.500-.4 1-.5 2.100-.4 3.500z" fill="#6b4a30"/><path d="M11 4.700c.4-2 1.900-3.300 4.200-3.600M12.700 4.300c.5-1.500 1.900-2.400 4.200-2.500M14.700 4.700c.6-1.100 1.900-1.800 4-1.600M17.200 4.500c.7-.5 1.600-.7 2.800-.4" fill="none" stroke="#a07a55" stroke-width=".42" stroke-linecap="round"/><path d="M10.900 18.600L15 17.900l4.100.7L16.500 30h-3z" fill="#ffffff"/><path d="M12.200 17.300l-1.900 1.500 2.300 3.200L15 19.700l2.400 2.300 2.300-3.200-1.900-1.500L15 19.500z" fill="#ffffff" stroke="#b9c2bb" stroke-width=".25" stroke-linejoin="round"/><path d="M13.900 19.900h2.200l.5 1.300-.7.900 1 5.400L15 30l-1.900-2.500 1-5.400-.7-.9z" fill="#8a1f33"/><path d="M10.400 18.200C4.300 20 1 22.800.8 30.500h13.600zM19.600 18.200c6.100 1.800 9.400 4.600 9.600 12.300H15.600z" fill="#0f4b35" stroke="#2f8a63" stroke-width=".5" stroke-linejoin="round"/><path d="M10.400 18.200l-2.200 4.200 2.200.5-1 1.500 5 6.100zM19.600 18.200l2.200 4.200-2.200.5 1 1.500-5 6.100z" fill="#165f43" stroke="#2f8a63" stroke-width=".5" stroke-linejoin="round"/></g>',
};
