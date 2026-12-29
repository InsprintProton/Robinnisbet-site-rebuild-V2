// Pages under the "Work" menu. Images are downloaded into public/assets/work by `npm run fetch-assets`.
const im = (u) => ({ f: decodeURIComponent(u.split('/').pop().split('?')[0]), u });
const NI = 'https://www.norfolkisland.net/wp-content/uploads/';
const TP = 'https://www.thephotos.co.uk/';
const IS = 'https://www.insprint.net/wp-content/uploads/2022/02/';

export const work = [
  {
    custom: true, path: '/norfolk-island-book/', title: 'Norfolk Island - South Pacific', nav: 'Norfolk Island - South Pacific',
    tile: 'Robin_Nisbet_Heade11_2000px.jpg',
  },
  {
    slug: 'the-bounty-story', title: 'The Bounty Story', nav: 'The Bounty Story', sub: 'Discovery. Drama. Destiny.',
    desc: 'The Bounty Story is a 4K cinema and lighting show on Norfolk Island, written and directed by Robin Nisbet and presented by Pinetree Tours.',
    hero: im(NI + '2024/10/Bounty-Story-Lighting-2200px.jpg'),
    lead: im(NI + '2024/10/Bounty-Story-Norfolk-Island-cutlass-Robin-Nisbet-1600px.jpg'),
    gallery: [
      im(NI + '2024/10/Bounty-Story-Norfolk-Island-Breadfruit-and-plans-joined-1200px.jpg'),
      im(NI + '2024/10/Bounty-Story-Norfolk-Island-screen-grabs3-1000px.jpg'),
      im(NI + '2024/10/Bounty-Story-Norfolk-Island-voyager-promo10b-right-Robin-Nisbet-1100px.jpg'),
    ],
    text: [
      'The Bounty Story is a modern 4K cinematic show that tells the complete Bounty saga, from eighteenth-century England to present-day Norfolk Island, in a way it has never been told before. It was written and directed by Robin Nisbet and is presented by Pinetree Tours.',
      'Follow “Voyager”, played by Amber Lipman, as she brings the past to life across three distinct acts. The film was shot in the United Kingdom, Australia and Norfolk Island in 2023 and 2024, and includes Robin’s own archival footage of the island from the past 15 years. Dozens of animated maps trace the Bounty’s journey, and the show is screened in 4K with dynamic lighting displays either side of the 3m cinema screen.',
    ],
    bullets: [
      'Discovery: the Bounty saga unfolds from eighteenth-century England to Norfolk Island today.',
      'Drama: the 1789 mutiny on HMAV Bounty and the remarkable story of the mutineers and the Pitcairn and Norfolk Island people.',
      'Destiny: the new people and unique culture born on Pitcairn, very much alive on Norfolk today.',
    ],
    after: ['At the time of writing the show screens on Sundays at 7:00pm at the Ferny Lane Theatre. Please check with Pinetree Tours for current times.'],
    ctas: [
      { text: 'Book with Pinetree Tours', url: 'https://www.pinetreetours.com/thebountystorynorfolkisland' },
      { text: 'More about the show', url: 'https://www.norfolkisland.net/the-bounty-story/' },
    ],
  },
  {
    slug: 'the-norfolk-island-story', title: 'The Norfolk Island Story', nav: 'The Norfolk Island Story', sub: 'An illustrated timeline of the island’s history',
    desc: 'The Norfolk Island Story is a colourful, fully illustrated 32-page book about Norfolk Island’s history, written and illustrated by Robin Nisbet.',
    hero: im(NI + '2025/11/Discover-Norfolk-Island-Story-illustrated-book-Robin-Nisbet-1600px.jpg'),
    lead: im(NI + '2025/11/Discover-Norfolk-Island-Story-illustrated-book-Robin-Nisbet-1600px.jpg'),
    gallery: [],
    text: [
      'The Norfolk Island Story is a colourful, fully illustrated 32-page book, written and illustrated by Robin Nisbet, that tells the history of Norfolk Island as a visual timeline.',
      'Robin blends digital illustration and graphic design, drawing on compositions from his photography, to bring the island’s chronological history to life. Fun rhyming prose flows through the book for younger readers, with fact-file boxes for anyone who wants to delve a little deeper.',
      'It is the story of the island itself rather than of any single settlement or era. Human settlement has spanned four distinct periods over the past 1000 years or so, and the book threads them together to show how they connect.',
      'The book is part of a larger filmed and animated project. It is available at selected retailers island-wide and makes a fun gift or keepsake of this fascinating island home.',
    ],
    quote: 'Steadfast in the Pacific, remote and alone. This is the story of an island home.',
    ctas: [{ text: 'Read the full article', url: 'https://www.norfolkisland.net/the-norfolk-island-story-book/' }],
  },
  {
    slug: 'edinburgh-the-photos-and-where-to-find-them', title: 'Edinburgh: The Photos and Where to Find Them', nav: 'Edinburgh: The Photos and Where to Find Them', sub: 'A photography field guide, available now',
    desc: 'A field guide to more than 60 Edinburgh photography locations with directions, parking, the best light and the shot to look for.',
    hero: im(TP + 'books/edinburgh-the-photos-3.jpg'),
    lead: im(TP + 'books/edinburgh-the-photos-1.jpg'),
    gallery: [im(TP + 'books/edinburgh-the-photos-2.jpg'), im(TP + 'books/edinburgh-the-photos-4.jpg')],
    text: [
      'Scotland’s capital in every light, from the first pre-dawn blue on the castle ramparts to golden hour across Portobello sands. Sixty-plus locations from the centre to the Lothian coast, with directions, parking, the best light and the shot to look for.',
    ],
    bullets: [
      '60+ Edinburgh locations, centre to Lothian coast',
      'Forth estuary tide data for coastal shots',
      'Festival and event shooting opportunities',
      'Rooftop, hidden and off-path viewpoints',
    ],
    ctas: [
      { text: 'Buy the guide', url: 'https://shop.thephotos.co.uk/products/edinburgh-the-photos' },
      { text: 'Preview the locations', url: 'https://www.thephotos.co.uk/browse' },
    ],
  },
  {
    slug: 'edinburgh-portrait-of-a-capital-city', title: 'Edinburgh: Portrait of a Capital City', nav: 'Edinburgh: Portrait of a Capital City', sub: 'A photo book, available now',
    desc: 'A photographic portrait of Edinburgh across the seasons by Robin Nisbet, in three editions: colour hardback, compact softcover and black and white hardback.',
    hero: im(TP + 'books/edinburgh-city-in-pictures-1.jpg'),
    lead: im(TP + 'books/edinburgh-city-in-pictures-1.jpg'),
    gallery: [im(TP + 'books/edinburgh-city-in-pictures-compact-1.jpg'), im(TP + 'books/edinburgh-city-in-pictures-black-and-white-1.jpg')],
    text: [
      'A photographic portrait of Edinburgh across the seasons, photographed by Robin Nisbet and made for the shelf and the coffee table rather than the camera bag. On thephotos.co.uk the book is listed as “Edinburgh: A City in Pictures”.',
    ],
    bullets: [
      'Colour hardback, 210 × 210 mm',
      'Compact softcover, 148 × 148 mm',
      'Black and white hardback, 210 × 210 mm',
    ],
    ctas: [
      { text: 'Colour hardback', url: 'https://shop.thephotos.co.uk/products/edinburgh-city-in-pictures' },
      { text: 'Compact softcover', url: 'https://shop.thephotos.co.uk/products/edinburgh-city-in-pictures-compact' },
      { text: 'Black and white hardback', url: 'https://shop.thephotos.co.uk/products/edinburgh-city-in-pictures-black-and-white' },
    ],
  },
  {
    slug: 'north-coast-500', title: 'North Coast 500: The Photos and Where to Find Them', nav: 'North Coast 500: The Photos and Where to Find Them', sub: 'A photography field guide, coming February 2027',
    desc: 'A field guide to the North Coast 500: every worthwhile photographic stop on Scotland’s 500-mile coastal route, with GPS coordinates, access notes and the best light.',
    hero: im(TP + 'books/north-coast-500-the-photos-1.jpg'),
    lead: im(TP + 'books/north-coast-500-the-photos-1.jpg'),
    gallery: [],
    text: [
      'Scotland’s iconic 500-mile coastal route, captured in its full drama. Every worthwhile stop along the NC500, from sea arches and white sand beaches to castle ruins and mountain passes, with the detail to make each one count.',
    ],
    bullets: [
      'Complete NC500 route coverage, north and south',
      'Coastal, highland and inland locations',
      'GPS coordinates and precise access notes',
      'Best light timing for each location',
    ],
    ctas: [
      { text: 'See all the books', url: 'https://www.thephotos.co.uk/books' },
      { text: 'Visit the shop', url: 'https://shop.thephotos.co.uk' },
    ],
  },
  {
    slug: 'discover-norfolk-magazine', title: 'Discover Norfolk Magazine', nav: 'Discover Norfolk Magazine', sub: '15 years. 39 issues. Completely free.',
    desc: 'Discover Norfolk is Robin Nisbet’s Norfolk Island visitor magazine, published since 2008 and distributed free, with hundreds of articles online at norfolkisland.net.',
    hero: im(NI + '2022/09/Robin_Nisbet_Discover_Norfolk_square_Blocks-1.jpg'),
    lead: im(NI + '2022/09/Robin_Nisbet_Discover_Norfolk_square_Blocks-1.jpg'),
    gallery: [im(NI + '2021/11/Discover_Norfolk_10Years_Robin-Nisbet-1.jpg')],
    text: [
      'Discover Norfolk is the culmination of several years of publishing magazines for the Norfolk Island tourism sector. The core objective has always been the same: to create something beautiful and lasting that reflects the Norfolk Island destination, its fascinating history, unique culture, wonderful people and natural beauty.',
      'Robin started the publication in 2008. It was never a sprint but a marathon, and it has been created over nearly 15 years by dozens of talented and passionate writers, some of whom have been there since the very beginning. Over 350,000 copies have been freely distributed, and there are now more than 200 articles online at norfolkisland.net to read, enjoy and learn from.',
    ],
    quote: 'The goal of our publications has always been to discover Norfolk’s many and varied stories, its history, culture and wonderful people, and share it with you.',
    quoteBy: 'Robin Nisbet, Editor',
    ctas: [
      { text: 'Read Discover Norfolk', url: 'https://www.norfolkisland.net' },
      { text: 'About the magazine', url: 'https://www.norfolkisland.net/about/' },
    ],
  },
  {
    slug: 'thephotos-co-uk', title: 'thephotos.co.uk', nav: 'thephotos.co.uk', sub: 'The field guide for serious photographers',
    desc: 'The Photos is a digital archive of photography locations with exact coordinates, maps, live sun data and honest shooting notes, and a companion to the book series.',
    hero: im(TP + 'coffeetable.jpeg'),
    lead: im(TP + 'photographers/robin-nisbet.jpg'),
    gallery: [im(TP + 'book-2.jpg')],
    text: [
      'The Photos is a companion to the book series of the same name: a digital archive of photography locations with everything you need to arrive prepared. That means exact coordinates, interactive maps, live sun data, shooting conditions, tidal information where needed and honest shooting notes from photographers who have actually been there.',
      'Robin’s landscape work across Scotland forms the foundation of the archive. Every location has been personally scouted, documented and shot across years of fieldwork, and the archive will grow as more photographers are invited to contribute.',
    ],
    bullets: [
      'Find the Spot: GPS coordinates, Ordnance Survey grid references, What3Words codes and interactive maps with parking locations.',
      'Read the Light: live sun direction, golden hour and blue hour timing, best months, tide data and weather.',
      'Shoot with Intention: field notes on focal lengths, compositional cues and seasonal conditions.',
    ],
    ctas: [
      { text: 'Visit thephotos.co.uk', url: 'https://www.thephotos.co.uk' },
      { text: 'Browse all locations', url: 'https://www.thephotos.co.uk/browse' },
    ],
  },
  {
    slug: 'insprint', title: 'Insprint', nav: 'Insprint', sub: 'Inspiration meets print',
    desc: 'Insprint is a boutique design and publishing agency operating from Norfolk Island and Edinburgh, founded by Robin Nisbet.',
    hero: im(IS + 'insprint-headers-AboutUs2.jpg'),
    lead: im(IS + 'Insprint_category_tall_container14B-860x1024.jpg'),
    gallery: [im(IS + 'insprint_howitstarted1CROP2-952x1024.jpg')],
    text: [
      'Insprint is a boutique agency that operates in both Norfolk Island, Australia and the United Kingdom. The brand was started to deliver print and publishing outcomes for a broad client base, and design and advertising for print is still very much at the core of what the agency does, alongside digital, web and UX design, videography, photography and digital advertising and social media content.',
      'Insprint’s founder and principal designer is Robin Nisbet, who was born and raised in Scotland and has a degree in Visual Communication from Edinburgh College of Art. The agency has worked for companies and government agencies on Norfolk Island and in Australia, and has been integral in building the Norfolk Island destination brand and its creative collateral for over ten years.',
      'Today the Australian and UK entities operate from Edinburgh, with regular trips to Norfolk Island. Insprint is also working on a number of larger book publications and continues to publish Discover Norfolk, the Norfolk Island visitor magazine it has produced since 2008.',
    ],
    quote: 'I break down the project into its component parts to identify its core goals. I then build the solution from the ground up to achieve those goals based on timeline, client budget, target demographic, environment and output.',
    quoteBy: 'Robin Nisbet, founder and principal designer',
    ctas: [
      { text: 'Visit insprint.net', url: 'https://www.insprint.net' },
      { text: 'About Insprint', url: 'https://www.insprint.net/about-us/' },
    ],
  },
].map((w) => (w.custom ? w : { ...w, path: `/work/${w.slug}/` }));
