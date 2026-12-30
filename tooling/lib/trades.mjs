/**
 * What a small site is for, in plain words: which exemplars suit it, what its colours are sampled from,
 * which photographs it needs, and its sections in reading order as [name, what it holds, patterns].
 * `words` name the trade outright; `weak` words count only when no strong word is present.
 */
const FACTS = 'Address, phone and hours as plain facts, tap-to-call and tap-to-map';
const FOOTER = ['Footer', 'The name once more, set as wide as the screen; address, phone and hours under it; one social link', []];

export const TRADES = [
  {
    id: 'a place to stay',
    words: 'hostel hostal hotel motel inn guesthouse lodge resort villa bnb airbnb cabin cabins glamping campsite campground retreat rental rentals accommodation posada',
    tags: { hotel: 5, hospitality: 4, travel: 3, booking: 2, photography: 1 },
    sample: 'the painted walls and doors, the water or hills outside at the hour guests arrive, hammocks, tiles, boards, plants by the entrance',
    photos: 'the view guests get on arrival; a shared table or terrace with people at it; each room with its real bed and light; one photo per activity; the road, beach or street outside',
    moves: ['the unlettered arrival photo, held nearly full height, with the booking bar sitting on its lower edge',
      'the rooms rail, cropped by both screen edges, with room photos far larger than their captions'],
    sections: [
      ['Header that keeps booking', 'Name, one menu button, and one "Check dates" control that stays on screen', ['scroll-condensing-booking-header']],
      ['Hero', 'The place, photographed. The name and one plain sentence (what it is, where it is) sit under the photo', ['caption-free-hero-crossfade', 'image-first-hero-under-transparent-header']],
      ['Rooms', 'One card per room type: photo, name, who it sleeps, what is in it, price if known', ['filtered-peek-rail']],
      ['Activities', 'What guests do there, one row each: name, time or season, one photo', ['event-row-to-card', 'oversized-title-media-row']],
      ['The place itself', 'One edge-to-edge photo, then a short paragraph on the town and the people who run it', ['fullbleed-photo-interlude']],
      ['Booking and getting there', 'How to book, check-in and check-out, how to arrive from the nearest airport or bus, phone and map', ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'food and drink',
    words: 'taqueria taco tacos restaurant cafe cafeteria coffee bakery panaderia bar pub pizzeria pizza catering caterer diner bistro brewery winery deli foodtruck burger burgers sushi ramen bbq barbecue grill icecream gelato chef kitchen patisserie juice pupuseria tavern eatery',
    tags: { restaurant: 5, food: 4, hospitality: 2, 'local-business': 2, beverage: 1, photography: 1 },
    sample: 'the food itself (char, salsa, herbs, crust, glaze), the plates and paper it is served on, the hand-painted sign, the counter tiles',
    photos: 'the best-selling dish close up, from the angle a person at the table sees it; hands making it; the counter or grill at work; the room or the street front at a busy hour',
    moves: ['the menu itself, set as big as a wall menu: dish names in the display face at 32 to 44px, prices hanging right',
      'the display face at poster size for the one dish people come for, straight under its photo'],
    sections: [
      ['Header', 'Name, open-now line with today\'s hours, one "Call" or "Order" button', ['condensing-scroll-nav']],
      ['Hero', 'One dish, very close, edge to edge. Under it: the name, what they cook, the street', ['caption-free-hero-crossfade', 'image-first-hero-under-transparent-header']],
      ['Hours and address', `${FACTS}. This comes before any story`, ['underlined-caps-info-block']],
      ['Menu', 'Real text, grouped as the kitchen groups it. Dish name left, price right, one line of what is in it. Never an image or a PDF', ['letterpress-frame-card', 'receipt-ledger']],
      ['Kitchen or room', 'One wide photo with no words on it', ['fullbleed-photo-interlude']],
      ['About', 'Three or four sentences: who cooks, where the recipes come from', ['offset-measure-column']],
      FOOTER,
    ],
  },
  {
    id: 'a health practice',
    words: 'dentist dental dentistry orthodontist doctor doctors clinic physio physiotherapist physiotherapy chiropractor therapist therapy counselor counsellor psychologist optician optometrist dermatologist pediatrician medical midwife nurse vet veterinary veterinarian acupuncture healthcare hospital',
    tags: { dental: 6, clinic: 5, healthcare: 4, health: 2, 'local-business': 2, consumer: 1, b2c: 1 },
    sample: 'the practice\'s own front door, uniform and waiting room, the daylight in it, and the neighbourhood; not the blue of every clinic',
    photos: 'the real people who will treat you, looking at the camera in daylight; the front of the building so it can be recognised; the room where you wait',
    moves: ['the two portraits cropped to tall arches at the screen edges, framing the headline',
      'the staff portraits, large and equal, with first names in the display face'],
    sections: [
      ['Header', 'Name, phone number as a link, one "Book a visit" button', ['condensing-scroll-nav']],
      ['Hero', 'One calm sentence about the visit, the booking button, and the people who will treat you', ['arch-portrait-flanked-hero']],
      ['What do you need?', 'Three or four plain answers (a check-up, something hurts, my child, first visit) that jump to the right part', ['intent-router-hero', 'editorial-text-link-directory']],
      ['Treatments', 'Plain-word names, one line each on what happens and how long it takes, opened with native details elements', ['oversized-index-row-list']],
      ['The team', 'Name, role, one human sentence each', ['split-showcase-active-list']],
      ['Cost, insurance, hours, address', `Prices or insurers named if known. ${FACTS}`, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'a personal portfolio',
    words: 'portfolio photographer photography artist painter sculptor illustrator designer architect filmmaker videographer writer author model actor cv resume ceramicist potter tattoo animator',
    first: 'portfolio cv resume',
    tags: { portfolio: 5, 'personal-site': 4, personal: 4, photography: 2, art: 2, typography: 2, photographic: 1 },
    avoid: ['b2b', '3d', 'webgl', 'web3'],
    sample: 'the work: take the ground from the quietest area of the strongest piece and the one accent from its loudest small detail',
    photos: 'the work, uncropped, at its own proportions; one honest portrait near the end, not at the top; nothing that is not theirs',
    moves: ['the name, set in one line so large that it runs off both screen edges, once, at the top',
      'the index of work: project titles at 40px or more, one per row, nothing else competing'],
    sections: [
      ['Name', 'Their name and one sentence saying what they make and where. No greeting, no job-title carousel', ['edge-bleed-wordmark-masthead', 'staggered-display-headline']],
      ['First piece', 'The strongest single work, full width, caption under it (title, year, for whom)', ['full-bleed-object-catalogue', 'fullbleed-photo-interlude']],
      ['Index of work', 'Every project as a row: title, kind, year. The row opens the piece', ['serif-list-index', 'opacity-decay-index', 'oversized-index-row-list']],
      ['Selected work', 'Four to eight pieces at uneven sizes, two columns at most on a phone', ['staggered-masonry-feed', 'tight-thumbnail-mosaic']],
      ['About', 'A short first-person paragraph, a portrait, clients or shows as a plain list', ['offset-measure-column']],
      ['Contact', 'One email address, set large, as a link', ['retracting-underline-link']],
    ],
  },
  {
    id: 'a studio or agency',
    words: 'agency agencies', weak: 'studio consultancy',
    tags: { agency: 5, 'design-studio': 4, studio: 4, portfolio: 1 },
    avoid: ['3d', 'webgl', 'web3'],
    sample: 'the studio\'s best finished job and the room it works in',
    photos: 'finished work in use by real people; one picture of the studio at work',
    moves: ['the studio name set larger than the screen, once', 'one client result told as a full-bleed picture and a single sentence'],
    sections: [
      ['Name and claim', 'What they make, for whom, in one sentence', ['edge-bleed-wordmark-masthead', 'staggered-display-headline']],
      ['Work', 'Three to six jobs, unequal sizes, each with the client and what changed', ['labeled-work-card-grid', 'case-study-split-row']],
      ['Services', 'A plain list of nouns, not cards', ['editorial-text-link-directory']],
      ['People', 'Who you will actually talk to', ['pointer-follow-preview']],
      ['Contact', 'One email, one phone number, the address', ['display-font-closing-cta']],
      FOOTER,
    ],
  },
  {
    id: 'a gym or wellness place',
    words: 'gym fitness yoga pilates crossfit trainer training wellness meditation boxing dojo karate climbing swim swimming massage spa sauna',
    tags: { fitness: 5, wellness: 5, health: 3, 'mental-health': 2, consumer: 1, photography: 1 },
    sample: 'the floor, the walls and the light of the real room, chalk, mats, wood, water',
    photos: 'members mid-movement, not posing; the empty room in its best light; the coaches',
    moves: ['the week\'s timetable, set as a large readable list with today opened', 'one full-height photo of a real class with the next start time beneath it'],
    sections: [
      ['Header', 'Name and one "Try a class" button that follows the reader', ['sticky-cta-reveal']],
      ['Hero', 'A real class in progress; under it, what it is and the next start time', ['image-first-hero-under-transparent-header']],
      ['Timetable', 'Rows by day: time, class, coach, length', ['event-row-to-card']],
      ['Which class suits me', 'Plain answers for beginners, people coming back, and regulars', ['intent-router-hero']],
      ['Coaches', 'Portrait, name, what they teach', ['photo-first-catalog-row']],
      ['Prices, hours, address', `Every price in one ruled list. ${FACTS}`, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'hair and beauty',
    words: 'salon barber barbershop hairdresser hair nails nail beauty skincare makeup cosmetics lashes brows perfume tanning grooming',
    tags: { beauty: 5, skincare: 4, luxury: 2, 'local-business': 2, dtc: 1, photography: 1 },
    sample: 'skin, hair and product colours under the shop\'s own light, the chairs, the towels, the sign',
    photos: 'finished hair or skin on real clients, close; hands working; the chair by the window',
    moves: ['one very large close-up with the shop\'s name below it', 'the price list, set with the care of a printed menu'],
    sections: [
      ['Header', 'Name and one "Book" button', ['condensing-scroll-nav']],
      ['Hero', 'One close photograph, name and street under it', ['image-first-hero-under-transparent-header']],
      ['Services and prices', 'Grouped list: service, minutes, price', ['receipt-ledger', 'letterpress-frame-card']],
      ['Recent work', 'A rail of real results', ['filtered-peek-rail']],
      ['People', 'Who does what, with a way to book each', ['photo-first-catalog-row']],
      ['Hours and address', FACTS, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'a shop',
    words: 'boutique florist flowers bookshop bookstore jewelry jewellery jeweler clothing fashion furniture ceramics toys antiques thrift vintage grocery butcher candles ecommerce', weak: 'shop store brand market products',
    tags: { retail: 5, ecommerce: 4, dtc: 4, fashion: 1, photography: 1, luxury: 1 },
    avoid: ['saas'],
    sample: 'the goods themselves and the paper, string and boxes they leave in',
    photos: 'each thing alone on one plain ground, same light, same distance; then two or three of it in someone\'s home or hands',
    moves: ['one object photographed very large on a flat ground', 'the catalogue: borderless photos in a tight grid, words tiny beneath'],
    sections: [
      ['Header', 'Name, search or menu, bag', ['image-first-hero-under-transparent-header']],
      ['Hero', 'One thing they sell, in use, with its name and price under it', ['shoppable-fullbleed-hero', 'product-spotlight-card']],
      ['What is in the shop', 'Photo, name, price. No boxes round them', ['photo-first-catalog-row', 'ruled-catalog-grid']],
      ['One thing in detail', 'What it is made of, who made it, how to look after it', ['oversized-title-media-row']],
      ['The shop', 'Who runs it and why, one photo of the real place', ['fullbleed-photo-interlude']],
      ['Visit or order', `Delivery and returns in one line each. ${FACTS}`, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'a professional practice',
    words: 'lawyer lawyers attorney solicitor legal law accountant accounting bookkeeper bookkeeping notary tax consultant realtor realestate mortgage insurance financial advisor adviser broker recruiter coach consulting',
    tags: { legal: 5, 'law-firm': 5, 'professional-services': 5, trust: 3, corporate: 2, serif: 1, editorial: 1 },
    avoid: ['developer', 'ai', 'app-ui'],
    sample: 'the building and town they practise in, the paper and ink they use; not stock navy and gold',
    photos: 'the people themselves in daylight at their own desks; the street the office is on. No gavels, handshakes or skylines',
    moves: ['the first question a client asks, set as the headline, with the answer straight under it', 'the partners\' portraits, large, with a direct phone number under each'],
    sections: [
      ['Header', 'Name, phone number, one "Ask a question" button', ['condensing-scroll-nav']],
      ['Hero', 'Who they help and with what, in one concrete sentence', ['split-stage-hero']],
      ['What they handle', 'A list of real situations in the client\'s words', ['oversized-index-row-list', 'editorial-text-link-directory']],
      ['How it goes', 'What happens first, how long it takes, what it costs', ['offset-measure-column']],
      ['People', 'Name, what they do, direct line', ['pointer-follow-preview']],
      ['Office', FACTS, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'a trade or home service',
    words: 'plumber plumbing electrician roofer roofing landscaper landscaping gardener gardening cleaner cleaning cleaners mechanic garage builder contractor construction carpenter carpentry handyman locksmith housepainter hvac moving movers removals joiner welding tiler pool carwash towing laundry pest',
    tags: { 'local-business': 6, trust: 3, consumer: 2, hardware: 1, photography: 1, b2c: 1 },
    avoid: ['saas', 'fintech'],
    sample: 'the van, the workwear, the tools and the materials (copper, slate, timber, brick)',
    photos: 'their own finished jobs, before and after from the same spot; the person who will turn up; the van',
    moves: ['the phone number, at headline size, as a link', 'one before-and-after pair at full width'],
    sections: [
      ['Header', 'Name, area covered, phone number that stays on screen', ['sticky-cta-reveal']],
      ['Hero', 'What they fix, where, how soon they can come. Phone number as the button', ['hero-inline-transaction', 'full-bleed-photo-headline']],
      ['Jobs they do', 'Plain list, with a starting price where there is one', ['oversized-index-row-list']],
      ['Finished work', 'Photo pairs with the street or town and what was done', ['case-study-split-row']],
      ['Who turns up', 'A photo, a name, licence or insurance number if known', ['spotlight-quote-card']],
      ['Area, hours, contact', FACTS, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'teaching',
    words: 'school nursery preschool daycare kindergarten tutor tutoring course courses class classes lessons teacher academy university college workshop workshops language bootcamp',
    tags: { education: 6, courses: 4, edtech: 3, b2c: 1, illustration: 1 },
    sample: 'the classroom, the materials students handle, their own work on the wall',
    photos: 'a lesson in progress, over a shoulder; something a student made; the teacher',
    moves: ['one thing a student made, shown very large', 'the course list, set as a catalogue with dates in the display face'],
    sections: [
      ['Header', 'Name and one "Visit" or "Enrol" button', ['condensing-scroll-nav']],
      ['Hero', 'Who it is for and what they will be able to do after', ['full-bleed-photo-headline']],
      ['Classes', 'Name, age or level, day, time, price', ['ruled-catalog-grid', 'event-row-to-card']],
      ['A day or a lesson', 'What really happens, hour by hour', ['oversized-title-media-row']],
      ['Teachers', 'Portrait, name, one sentence', ['photo-first-catalog-row']],
      ['Join, hours, address', FACTS, ['underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'an event or a performer',
    words: 'wedding party birthday festival conference concert band musician singer dj gig tour exhibition invitation meetup theatre theater comedian orchestra choir podcast',
    weak: 'event events music',
    tags: { event: 5, events: 5, music: 4, artist: 4, conference: 3, culture: 2, brand: 1 },
    avoid: ['pixel', 'ai'],
    sample: 'the venue at that hour, the invitation or record sleeve, the flowers or the stage light',
    photos: 'the people it is about; the venue as guests will first see it',
    moves: ['the date, set as the largest thing on the page', 'one full-height photograph with the names under it'],
    sections: [
      ['Opening', 'Names or act, date, place. Nothing else', ['caption-free-hero-crossfade']],
      ['When and where', 'Date, start time, address with a map link, how to get there', ['underlined-caps-info-block']],
      ['Programme or dates', 'Rows: time or date, what, where, ticket link', ['event-row-to-card']],
      ['About', 'A few sentences in their own voice', ['single-serif-manifesto']],
      ['Reply or tickets', 'One form or one link, stated once', ['hero-inline-transaction']],
    ],
  },
  {
    id: 'a cause or community',
    words: 'charity nonprofit church mosque synagogue temple community volunteer volunteers shelter foundation fundraiser fundraising donate donation club association',
    tags: { nonprofit: 6, charity: 6, donation: 4, fundraising: 4, trust: 2, photography: 1, community: 2 },
    avoid: ['saas'],
    sample: 'the place and the people it serves, their clothes, buildings and landscape',
    photos: 'named people it has helped or who help, eye level, in daylight; the work being done',
    moves: ['one person\'s face and one sentence of theirs, at full width', 'the giving or joining form as the hero itself'],
    sections: [
      ['Header', 'Name and one "Give" or "Join" button', ['condensing-scroll-nav']],
      ['Hero', 'What the money or time does, with the form already open', ['hero-inline-transaction']],
      ['One story', 'A single person, told briefly', ['fullbleed-photo-interlude', 'spotlight-quote-card']],
      ['What it does', 'Real figures with their year', ['rule-divided-metric-ledger']],
      ['When and where', 'Meetings, services or shifts', ['event-row-to-card', 'underlined-caps-info-block']],
      FOOTER,
    ],
  },
  {
    id: 'a piece of software',
    words: 'app apps saas software platform api startup plugin extension devtool',
    tags: { 'app-marketing': 4, saas: 3, consumer: 2 },
    sample: 'the real screen of the product and the thing its users handle all day',
    photos: 'one true screenshot, large and legible; the people who use it at their own work. Never a mock-up built from boxes',
    moves: ['the real product screen, cropped by the screen edge so it is large enough to read', 'the product\'s own first input, working, in place of a hero picture'],
    sections: [
      ['Header', 'Name and one action', ['condensing-scroll-nav']],
      ['Hero', 'What it does, for whom, in one concrete sentence', ['hero-inline-transaction', 'inline-capture-hero']],
      ['The product', 'One real screen, large', ['edge-bleed-product-crop']],
      ['What it does', 'Unequal rows, one job each', ['sticker-label-feature-list']],
      ['Price', 'The real price in a ruled list', ['rule-divided-metric-ledger']],
      ['Questions', 'What people ask before paying, opened with native details elements', ['oversized-index-row-list']],
      FOOTER,
    ],
  },
];

/** A page whose trade is not one of those above. */
export const ANY_PAGE = {
  id: 'a public page',
  tags: { photography: 3, editorial: 2, culture: 2, light: 1, brand: 1 },
  avoid: ['saas', 'ai', 'developer', 'dev-tool', 'developer-tool', 'b2b', 'fintech'],
  sample: 'the thing the page is about: its own product, material, place or people',
  photos: 'the thing itself, in use, in real light; the people behind it; nothing generic',
  moves: ['one real picture of the thing, far larger than anything else on the page', 'the headline alone, very large, with one concrete sentence under it'],
  sections: [
    ['Header', 'Name and the one action the page exists for', ['condensing-scroll-nav']],
    ['Hero', 'What it is, for whom, in one concrete sentence, with a real picture', ['image-first-hero-under-transparent-header']],
    ['What you get', 'The real items, as rows or a rail, never three equal cards', ['oversized-title-media-row']],
    ['How it works', 'What happens first, next and last, in a sentence each', ['offset-measure-column']],
    ['Proof', 'One real quote or figure, shown large', ['spotlight-quote-card']],
    ['Questions and contact', 'The facts people ask for, and one way to get in touch', ['underlined-caps-info-block']],
    FOOTER,
  ],
};

const COMPOUNDS = [[/\bpersonal (web ?)?(site|page|homepage)\b/g, 'portfolio'], [/\bfood trucks?\b/g, 'foodtruck'], [/\b(painter|painting)( and |[- ])decorat(or|ing)s?\b|\bhouse[- ]paint(er|ing)s?\b/g, 'housepainter'], [/\bbed (and|&|n) breakfast\b|\bb ?& ?b\b/g, 'bnb'], [/\bguest ?house\b/g, 'guesthouse'],
  [/\breal estate\b/g, 'realestate'], [/\bice cream\b/g, 'icecream'], [/\bpersonal train(er|ing)\b/g, 'trainer'], [/\bcar wash\b/g, 'carwash'],
  [/\bdog groom\w*/g, 'grooming'], [/\bbar exam\b/g, 'exam'], [/\bsurf (camp|house)\b/g, 'hostel'], [/\bchildminder\b/g, 'nursery']];
const set = (s) => new Set((s || '').split(' ').filter(Boolean));
const LOOKUP = TRADES.map((t) => ({ trade: t, strong: set(t.words), weak: set(t.weak), first: set(t.first) }));

/**
 * Reads the subject, not the features: "hostel with a bar: rooms, menu" is a hostel. English puts the
 * trade last in its phrase ("wedding photographer"), so the last match in the first matching phrase wins.
 */
export function findTrade(brief) {
  let text = String(brief || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  for (const [re, to] of COMPOUNDS) text = text.replace(re, to);
  const phrases = text.split(/[:;,.()!?\n]|\b(?:with|in|near|at|and|where|that|which|from|called|named|by)\b/)
    .map((p) => p.match(/[a-z]+/g) || []);
  const hit = (kind, words) => {
    for (const w of [...words].reverse()) {
      const found = LOOKUP.find((l) => l[kind].has(w) || (w.endsWith('s') && l[kind].has(w.slice(0, -1))));
      if (found) return found.trade;
    }
    return null;
  };
  for (const kind of ['first', 'strong', 'weak']) for (const p of phrases) {
    const t = hit(kind, p);
    if (t) return t;
  }
  return null;
}
