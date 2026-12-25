// The Avenue — holiday decor by date. Add a line to add a holiday.
// from / to are month-day ("MM-DD"); a range may wrap past New Year.
// decor is a look the scene knows how to draw: christmas, newyear.
export const HOLIDAYS = [
  { id: 'christmas', name: 'Christmas',   from: '11-28', to: '12-26', decor: 'christmas' },
  { id: 'newyear',   name: "New Year's",  from: '12-27', to: '02-28', decor: 'newyear' },
];

const md = d => (d.getMonth() + 1) * 100 + d.getDate();
const num = s => +s.slice(0, 2) * 100 + +s.slice(3, 5);

export function holidayOn(date = new Date()) {
  const t = md(date);
  for (const h of HOLIDAYS) {
    const a = num(h.from), b = num(h.to);
    if (a <= b ? (t >= a && t <= b) : (t >= a || t <= b)) {
      // the year a New Year's banner should show
      const year = date.getMonth() >= 10 ? date.getFullYear() + 1 : date.getFullYear();
      return { ...h, year };
    }
  }
  return null;
}
