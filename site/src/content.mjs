export const site = {
  name: 'Robin Nisbet',
  tagline: 'Fine art landscape photography',
  url: process.env.SITE_URL || 'https://www.robinnisbet.com',
  instagram: 'https://www.instagram.com/robinnisbet1',
  instagramHandle: '@robinnisbet1',
};

// Add a url for each partner you want linked in the footer.
export const partners = [
  { name: 'Insprint', url: '' },
  { name: 'Discover Norfolk', url: 'https://www.discovernorfolk.com.au' },
  { name: 'Helmsfolk', url: '' },
];

// Page images live in public/assets (run `npm run fetch-assets` once to download them).
export const img = {
  heroImages: 'Robin_Nisbet_Header2_2000px.jpg',
  heroAbout: 'Robin_Nisbet_Panoramic_Calton_Hill_Sunset_crags_Scotland_2000px.jpg',
  heroBook: 'Robin_Nisbet_Heade11_2000px.jpg',
  heroContact: 'Robin_Nisbet_Header7_2000px.jpg',
  homeBand: 'Robin_Nisbet_Panoramic_Corpach_Ben_Nevis_Scotland_2000px.jpg',
  homeEilean: 'Insprint-site-457x350-icons-RN_Eilean.jpg',
  homeCamera: 'Robin_Nisbet-hands-camera-Sharp-1500px-12.jpg',
  signature: 'RN_signature500px.png',
  portraitEdinburgh: 'rob-portrait-bw.jpg',
  portraitSeacliff: 'Rob-Seacliff-Portrait_SQ1150px.jpg',
  instagram: 'robinnisbet1_Instagram5.jpg',
  bookCover: 'Norfolk-Book-visualFINAL-COVER.jpg',
  bookPages1: 'Norfolk-book-Pages6.jpg',
  bookPages2: 'Norfolk-book-Pages9.jpg',
};

export const copy = {
  photo: {
    legal: 'All images and designs are the copyright property of Robin Nisbet, Insprint IDP Limited and 2899 Australia Pty Ltd. No reproduction for any purpose without prior written permission.',
  },
  home: {
    title: 'Robin Nisbet | Fine art landscape photography',
    description: 'Fine art landscape photography by Robin Nisbet, a Scottish-born photographer who has lived in Scotland, Australia and the South Pacific.',
    intro: 'Robin is a Scottish born photographer that has lived in Scotland, Australia and the South Pacific. This site is a showcase of his fine art landscape photography work. Robin uses natural light, composition and camera techniques to create striking and vibrant imagery and tell visual stories within the frame.',
    panelA: 'The work found on these pages are from the time Robin has spent in Australia, Norfolk Island and Scotland over the past 15–20 years. Enjoy looking around.',
    panelB: 'Using the art form of photography to tell visual stories is at the heart of Robin’s work. His vibrant and illustrative images bring landscapes from both sides of the globe to life.',
    bandTitle: 'Capturing nature’s beauty through photography',
    goodImageTitle: 'What makes a good image?',
    goodImage: [
      'Robin’s work centres around a core belief that a really good image needs to draw the viewer into its frame, and to do this it needs to have a beginning, a middle, and an ending in some form. Responding to what’s in front of the camera, composing the shot and choosing the moment of capture to create that visual narrative is an incredibly complex, nuanced and infinitely variable thing.',
      'The moment may take place in a millisecond or it may take several minutes, it may be an off-chance moment or it may take days, weeks, months or even years of planning. Using the art form to tell a visual story is the essence of photography and while 99% of people taking photos don’t necessarily recognise that, it’s essentially what they are hoping to achieve.',
    ],
    quote: 'Photography has taken me to a great many places and has become part of a lifelong journey. To be able to travel to spectacular locations and capture nature’s beauty is a wonderful privilege and one I never take for granted.',
  },
  images: {
    title: 'Images | Robin Nisbet',
    description: 'Browse Robin Nisbet’s landscape photography by format, place and style.',
    intro: 'Love colour? Filter the collection by format, place or style.',
  },
  about: {
    title: 'About | Robin Nisbet',
    description: 'Robin Nisbet is a Scottish photographer, designer, illustrator, filmmaker and publisher who lives and works in Scotland and on Norfolk Island in the South Pacific.',
    sub: 'Photographer. Designer. Illustrator. Publisher. Filmmaker.',
    bio: [
      'Robin Nisbet is a Scottish photographer, designer, illustrator, filmmaker and publisher who lives and works in Scotland and on Norfolk Island in the South Pacific Ocean. Robin’s design agency has worked extensively for tourism bodies, museums and government departments, as well as various travel stakeholders to promote Norfolk Island throughout Australia and New Zealand.',
      'He has also worked extensively in advertising South Pacific destinations such as Lord Howe Island and the Cook Islands for tourism agencies and travel wholesalers. His images have been used in several books, hundreds of newspaper and magazine publications, and countless digital advertising campaigns.',
      'Robin has edited and published Discover Norfolk, his Norfolk Island visitor magazine, since 2008 and has freely distributed over 350,000 publications.',
    ],
    // Testimonials carousel (About page). Add real quotes here: { text, name }. Currently Robin's own words used on the site.
    testimonials: [
      { text: 'I wanted to create a book that any one of us could pick up time and again, and be absorbed by a showcase of images that encapsulate a vibrant island, a community resolute and committed, and a relentless and perpetual natural beauty.', name: 'Robin Nisbet' },
      { text: 'Photography has taken me to a great many places and has become part of a lifelong journey. To be able to travel to spectacular locations and capture nature’s beauty is a wonderful privilege and one I never take for granted.', name: 'Robin Nisbet' },
    ],
    bioLink: { text: 'www.norfolkisland.net', url: 'https://www.norfolkisland.net' },
    whyTitle: 'Why photography?',
    why: 'We often don’t choose the things we love to do, they choose us. As an art form, I have come and gone from photography over the years, however the need to capture and preserve has always been there and it always brings me back. Today, photography for me is almost a form of meditation and to stand alone with my cameras in wonderful locations and capture a spectacular moment in time is truly rewarding and cathartic. In other work I have done in design, publishing and brand development, trends move, designs change, logos change, brand campaigns come and go, but a really good photograph is forever.',
    quote2: 'I’m not necessarily trying to replicate what someone else will see if they stand where I am standing to take a photo because that’s not why I take photographs. My aim is to use the camera to convey what you might feel if you were to stand there. And that is fundamentally different.',
    instagramText: 'Make sure to follow Robin Nisbet’s Instagram profile and work.',
    bookNote: 'Robin’s first photo book, Norfolk Island: South Pacific, features over 500 images taken over 20 years in a 220mm x 220mm hardback.',
  },
  book: {
    title: 'Norfolk Island Book | Robin Nisbet',
    description: 'Norfolk Island: South Pacific, a 220mm x 220mm hardback photo book by Robin Nisbet featuring over 500 images taken over 20 years.',
    heading: 'Norfolk Island: South Pacific',
    by: 'By Robin Nisbet',
    intro: 'Norfolk Island lies 1400 kms east of the Australian mainland in the South Pacific. A unique and remote island haven with a varied and colourful history, and many fascinating stories to tell. Norfolk Island, its people, history, culture, landscapes and natural beauty are mesmerising. Featuring over 500 images taken over 20 years, this book chronicles Norfolk Island in modern times – always beautiful, steadfast, steeped in tradition, and resolute in the face of a changing world.',
    callout: 'Norfolk Island like you’ve never seen it before',
    available: 'Available now',
    spec: 'Featuring over 500 images taken over 20 years, this 220mm x 220mm hardback photo book showcases beautiful Norfolk Island – a jewel in the South Pacific.',
    quote: [
      'This book is the result of 20 years taking photographs of Norfolk Island, its people, traditions and cultures. I have done my very best to respectfully document the Norfolk Island destination for many years and this body of work is the product of that journey. While it seems on the face of things to be a solo journey, it most certainly – and wonderfully – was not.',
    ],
    body: 'The imagery used as a basis for this publication was taken over a significant period through Robin’s landscape photography work, work for the publications he has created since 2008 and also through tourism promotion work and personal imagery. It is a book for anyone. It encompasses the Norfolk Island destination through striking imagery of the island’s landscapes, people, traditions, heritage areas, buildings and contemporary culture. Additionally there are over 10,000 words threaded through the publication’s 50+ sections featuring over 500 images.',
  },
  contact: {
    title: 'Contact | Robin Nisbet',
    description: 'Get in touch with Robin Nisbet about prints, the Norfolk Island book or commissions.',
    sub: 'Drop us a line',
    text: 'Contact us here or connect online. Make sure to follow Robin Nisbet’s Instagram profile and work:',
  },
};
