// Detail pages live at /sites/<slug>. robots.txt disallows /gallery/, /search-websites,
// /inspiration/search and /tag/, so only the Sites-of-the-Day listing is harvested.
export default {
  name: 'awwwards',
  corpus: 'expressive',
  origin: 'https://www.awwwards.com',
  listings: ['https://www.awwwards.com/websites/sites_of_the_day/'],
  rateMs: 3000,
  strategy: 'detail',
  detailPattern: '^/sites/[^/]+/?$',
  linkSelector: 'a[href]',
  award_type: 'Site of the Day',
  notes: 'Heavy JS; harvester autoscrolls. External URL resolved from the detail page in the capture/curate step.',
};
