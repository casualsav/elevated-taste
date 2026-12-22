// Cards link straight to the external site, so outbound links are collected directly.
export default {
  name: 'godly',
  corpus: 'expressive',
  origin: 'https://godly.website',
  listings: ['https://godly.website/websites'],
  rateMs: 2500,
  strategy: 'external',
  linkSelector: 'a[href]',
  award_type: 'Curated',
  notes: 'External-link strategy: collects outbound site links from the /websites grid (x.com share links are filtered as social).',
};
