// Detail pages live at /website/<slug>. robots.txt disallows the filter URLs (?search, ?style, ...),
// so only the base gallery is harvested.
export default {
  name: 'landbook',
  corpus: 'production',
  origin: 'https://land-book.com',
  listings: ['https://land-book.com/'],
  rateMs: 2500,
  strategy: 'detail',
  detailPattern: '^/websites/\\d',
  linkSelector: 'a[href]',
  award_type: 'Gallery',
  notes: 'Detail pages at /websites/<id>-<slug> (plural, numeric id); single-segment slugs are author pages. Do NOT request ?param filter URLs (robots).',
};
