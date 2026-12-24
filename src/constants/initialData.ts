import type {
  WebsiteSettings,
  Program,
  ChildProfile,
  Announcement,
  Donor,
  Partner,
  GalleryItem,
  LeadershipMember,
  ShowcaseSlide,
} from '../types/index.ts';

export const initialSettings: WebsiteSettings = {
  foundationName: 'Rusizi Kids Foundation',
  abbreviation: 'RKF',
  slogan: 'FROM RUSIZI TO THE WORLD.',
  mission:
    'To nurture and develop the talents of children aged 5–17 by providing opportunities, training, support, and platforms for creative expression.',
  vision:
    'By 2030, ensure every vulnerable child living in difficult conditions across Rusizi District enjoys a healthy, dignified life and quality education at a dedicated, well-equipped RKF school and talent center—connecting their talents from Rusizi to the world.',
  purpose:
    'Founded on July 12, 2025, to protect vulnerable children during school holidays and nurture the talents of youth aged 5–17 toward a dignified life and quality education.',
  location: 'Rusizi District, Western Province, Rwanda',
  officialEmail: 'amissabora@gmail.com',
  officialPhones: ['+250 798 465 782', '+250 794 928 953', '+250 738 845 502'],
  socialLinks: {
    tikTok: 'https://www.tiktok.com/@rusizikidsfoundation',
    youTube: 'https://www.youtube.com/@RUSIZIKIDSNEWGENERATIONDANCE',
    facebook: 'https://web.facebook.com/profile.php?id=61592402924108&sk=reels_tab',
    linkedIn: 'https://www.linkedin.com/in/rusizi-kids-foundation-a88877437/',
    instagram: 'https://www.instagram.com/rusizikidsfoundation/',
    whatsAppGroup: 'https://chat.whatsapp.com/FysXKjXF5GG3eW5kSPy044',
  },
  primaryLogo: '/logo.png',
  emblemLogo: '/logo.png',
  announcementTicker: 'Registration open for Youth Talent Academy 2026 · Dance, Film, Fashion & Music',
  holidayThemeMode: 'auto',

  // Hero Section
  heroBadgeText: 'Rusizi, Rwanda · Talent Incubation Foundation',
  heroHeadlineLine1: 'FROM RUSIZI',
  heroHeadlineHighlight: 'TO THE WORLD.',
  heroDescription:
    'Rusizi Kids Foundation develops, nurtures, and promotes the extraordinary creative talents of children aged 5–17 in dance, film, music, fashion, and education.',
  heroCta1Text: 'Join RKF Today',
  heroCta1Page: 'join',
  heroCta2Text: 'Support Our Children',
  heroCta2Page: 'donors',
  heroImage: '/rkf-group-photo.jpg',
  heroCaptionTitle: 'Rusizi Kids Foundation (RKF) Children and Leadership Team in Rusizi, Rwanda',
  heroCaptionText:
    'Over 60 young dancers, actors, and creators coming together with our dedicated leadership team for artistic training, teamwork, and cultural pride.',

  // Impact Statistics
  stats: [
    { id: 'stat-1', number: '120+', label: 'Children Nurtured', highlight: false },
    { id: 'stat-2', number: '8', label: 'Talent Disciplines', highlight: true },
    { id: 'stat-3', number: '5–17', label: 'Age Group Focus', highlight: false },
    { id: 'stat-4', number: '100%', label: 'Verified Guardian Consent', highlight: true },
  ],

  // About Section & Page
  aboutStoryHeadline: 'Founded on July 12, 2025: From 5 Children to Nearly 100 Young Stars',
  aboutStoryParagraphs: [
    'Rusizi Kids Foundation (RKF) was officially founded on July 12, 2025, by Founder and President Lili Shine (legal name: Uwase Mandela). She noticed that many children in Rusizi District had nowhere safe to go during school holidays and risked wandering the streets idle. To protect them and nurture their potential, she launched RKF as a safe, structured sanctuary for creative arts and mentorship.',
    'RKF began humbly with just 5 children on day one and has grown steadily step-by-step to empower nearly 100 vulnerable and talented children aged 5 to 17 across Rusizi. In July 2026—one year after its grassroots launch—Rusizi Kids Foundation was granted official government operating recognition and certification.',
    'Today, RKF operates transparently as a grassroots, community-driven initiative without major external corporate sponsors yet, welcoming global donors, partners, and supporters to join the mission. By 2030, our goal is to ensure that every vulnerable child living in difficult conditions across Rusizi District enjoys a healthy, dignified life and has access to quality education at a dedicated, well-equipped RKF school and talent center.',
  ],
  aboutCoreValues: [
    {
      id: 'val-1',
      title: 'Talent Empowerment',
      desc: 'Believing in the boundless artistic and intellectual potential of every child from Rusizi, regardless of socioeconomic background.',
    },
    {
      id: 'val-2',
      title: 'Child Safeguarding & Dignity',
      desc: 'Ensuring zero tolerance for abuse, verified parental consent for all public appearances, and safe emotional and physical spaces.',
    },
    {
      id: 'val-3',
      title: 'Rwandan Cultural Heritage',
      desc: 'Preserving Itorero traditional dances, storytelling, drumming, and patriotic values as an anchor of identity.',
    },
    {
      id: 'val-4',
      title: 'Academic & Talent Synergy',
      desc: 'Requiring all enrolled children to attend school, with after-school tutoring and book supplies provided by our partners.',
    },
    {
      id: 'val-5',
      title: 'Civic Responsibility (Umuganda)',
      desc: 'Instilling community solidarity, hygiene, environmental tree planting, and positive peer leadership across Rusizi.',
    },
  ],
  aboutCommunityContext: 'Western Province, Rusizi District, Rwanda',
  aboutHeroImage: '/rkf-group-photo.jpg',
  aboutProtectionPledge:
    'Rusizi Kids Foundation strictly adheres to Rwandan child protection laws (Law N° 71/2018 relating to the protection of the child). We obtain written guardian consent before any photo publication or public artistic performance.',
  faqs: [
    {
      id: 'faq-1',
      question: 'When was Rusizi Kids Foundation (RKF) founded and who is the founder?',
      answer:
        'Rusizi Kids Foundation (RKF) was founded on July 12, 2025, by Founder & President Lili Shine (legal name: Uwase Mandela). Seeing many children in Rusizi District with nowhere safe to go during school holidays and at risk of wandering the streets idle, she launched RKF with 5 children on day one. RKF has grown steadily to empower nearly 100 children and received official government operating recognition in July 2026.',
    },
    {
      id: 'faq-2',
      question: 'What is Rusizi Kids Foundation’s Vision 2030?',
      answer:
        'By the year 2030, Rusizi Kids Foundation aims to ensure that every vulnerable child living in difficult conditions across Rusizi District enjoys a healthy, dignified life and has access to quality education at a dedicated, well-equipped RKF school and talent center.',
    },
    {
      id: 'faq-3',
      question: 'What creative, educational, and welfare programs does RKF offer?',
      answer:
        'RKF empowers youth aged 5–17 across 7 creative and vocational programs—Acting, Singing, Dancing, Modeling, Fashion, Traditional Dance (Rwandan Itorero), and Media (Videography & Photography)—paired with school tuition assistance, uniforms, tutoring, medical care, food aid, and monthly Umuganda civic service.',
    },
    {
      id: 'faq-4',
      question: 'How much does it cost for a child to join, and are orphans welcome?',
      answer:
        'Joining Rusizi Kids Foundation is 100% free of tuition for eligible children aged 5–17. Every child is warmly welcomed—including single-parent children, orphans, and unaccompanied youth aged 12–17 who can self-register for dedicated welfare follow-up under Rwandan Child Protection Law N° 71/2018.',
    },
    {
      id: 'faq-5',
      question: 'Does RKF have corporate sponsors yet, and how can supporters partner with us?',
      answer:
        'RKF is currently a grassroots, community-driven initiative without major external corporate sponsors yet, warmly welcoming global donors, partners, and supporters to join the mission. Contact Founder & President Lili Shine (Uwase Mandela) and the RKF leadership team at amissabora@gmail.com or +250 798 465 782 / +250 794 928 953 / +250 738 845 502, or support directly via MTN MoMo (*182*1*1*0798465782#) and Airtel Money (+250 738 845 502).',
    },
  ],

  // Contact & Office
  contactOfficeHours: 'Monday – Saturday: 8:00 AM – 5:30 PM (CAT)',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=-2.4877552,28.8997162+(Rusizi%20Kids%20Foundation)&t=&z=16&ie=UTF8&iwloc=&output=embed',
  googleMapsShareUrl: 'https://maps.app.goo.gl/MugsUVjyLabnKDBD9',

  // Footer Details
  footerMissionBlurb:
    'Rusizi Kids Foundation (RKF) is a dedicated talent incubation nonprofit in Rusizi, Rwanda. We develop, nurture, support, and promote children and youth through dance, film, music, fashion, and education.',
  footerSafeguardingNote: 'Strict Child Protection & Privacy Safeguards Enforced',
  footerCopyrightText: 'Rusizi Kids Foundation (RKF). All rights reserved.',

  // Navigation Items
  navItems: [
    { id: 'home', label: 'Home', visible: true },
    { id: 'about', label: 'About Us', visible: true },
    { id: 'programs', label: 'Our Programs', visible: true },
    { id: 'children', label: 'Our Children', visible: true },
    { id: 'news', label: 'News & Events', visible: true },
    { id: 'donors', label: 'Donors & Partners', visible: true },
    { id: 'gallery', label: 'Gallery', visible: true },
    { id: 'contact', label: 'Contact Us', visible: true },
  ],

  // Post-Registration WhatsApp Confirmation (Age & Registration-Type Routing)
  registrationWhatsAppUrl: 'https://chat.whatsapp.com/FMzmMgtxMQmGj6ziAeVhMg',
  registrationWhatsAppTitle: 'Registration Submitted Successfully!',
  registrationWhatsAppSubtitle: 'Thank you for registering your child with Rusizi Kids Foundation.',
  registrationWhatsAppMessage: 'Stay connected with rehearsal schedules, updates, and announcements by joining our official Parents & Guardians WhatsApp Group.',
  registrationWhatsAppButtonText: 'Join Parents & Guardians WhatsApp Group',
  adultWhatsAppTitle: 'Welcome to Rusizi Kids Foundation!',
  adultWhatsAppSubtitle: 'Your application has been received by our Rusizi Kids Foundation team.',
  adultWhatsAppMessage: 'Connect with RKF coordinators, mentors, and fellow community members by joining our official General & Youth Community WhatsApp Group.',
  adultWhatsAppButtonText: 'Join RKF General & Youth Community WhatsApp Group',

  // Donation & Payment Methods
  donationMomoUssdCode: '*182*1*1*0798465782#',
  donationMomoPhone: '+250 798 465 782',
  donationAirtelPhone: '+250 738 845 502',
  donationAccountName: 'Rusizi Kids Foundation',
  donationBankName: '',
  donationBankAccountNumber: '',
  donationBankAccountName: '',
  donationBankSwiftCode: '',
};

export const initialShowcaseSlides: ShowcaseSlide[] = [
  {
    id: 'slide-group',
    image: '/rkf-group-photo.jpg',
    category: 'Youth Assembly & Leadership',
    title: 'Rusizi Kids Foundation (RKF) Children and Leadership Team in Rusizi, Rwanda',
    subtitle: 'Over 60 young dancers, actors, creators, and dedicated mentors united in Rusizi',
    caption:
      'Rusizi Kids Foundation brings together talented children aged 5–17 and our dedicated leadership team to nurture creativity, education, and cultural pride.',
    ageRange: 'Ages 5–17',
  },
  {
    id: 'slide-1',
    image: '/assets/aistudio/New_Recording_35_583fbbcd.jpeg',
    category: 'Traditional Rwandan Itorero',
    title: 'Heritage, Rhythm & Cultural Pride',
    subtitle: 'Preserving Rwandan traditions through authentic kitenge attire and grace',
    caption:
      'Our young traditional dancers embody centuries of Rwandan cultural expression, learning intricate choreography, rhythm, and stage discipline in Rusizi.',
    ageRange: 'Ages 7–15',
  },
  {
    id: 'slide-2',
    image: '/assets/aistudio/New_Recording_14_17ffd186.jpeg',
    category: 'New Generation Urban Dance',
    title: 'Dynamic Youth Movement & Passion',
    subtitle: 'From local rehearsals to regional stages',
    caption:
      'The New Generation dance ensemble channels raw energy, synchronized modern choreography, and teamwork, proving that talent from Rusizi knows no borders.',
    ageRange: 'Ages 10–17',
  },
  {
    id: 'slide-3',
    image: '/assets/aistudio/New_Recording_31_1a5b87d9.jpeg',
    category: 'Cultural Folk Arts',
    title: 'The Graceful Traditional Trio',
    subtitle: 'Mastering elegance, posture, and traditional storytelling',
    caption:
      'With handmade traditional regalia and coordinated storytelling movements, our children celebrate the rich cultural tapestry of the Western Province.',
    ageRange: 'Ages 8–14',
  },
  {
    id: 'slide-4',
    image: '/assets/aistudio/New_Recording_2_2317054a.jpeg',
    category: 'Junior Talent Academy',
    title: 'Inspiring the Next Generation',
    subtitle: 'Building stage confidence from early childhood',
    caption:
      'Nurturing children from age 5 with supportive mentorship, rhythmic play, and creative movement that builds lifelong self-esteem and joyful fellowship.',
    ageRange: 'Ages 5–10',
  },
  {
    id: 'slide-5',
    image: '/assets/aistudio/New_Recording_47_6a9ce814.jpeg',
    category: 'Film & Dramatic Acting',
    title: 'Creative Dramatic Expression',
    subtitle: 'Developing storytellers, actors, and voice',
    caption:
      'Through scene study, character improvisation, and film workshops, children learn empathetic communication, camera presence, and expressive courage.',
    ageRange: 'Ages 9–16',
  },
  {
    id: 'slide-6',
    image: '/assets/aistudio/New_Recording_33_8b30aaf5.jpeg',
    category: 'Fashion & Kitenge Runway',
    title: 'Cultural Heritage in Motion',
    subtitle: 'Confidence, posture, and pride in Rwandan craftsmanship',
    caption:
      'Showcasing Rwandan textile heritage on the runway. Our youth build poise, stage presence, and creative styling under expert mentorship.',
    ageRange: 'Ages 8–16',
  },
  {
    id: 'slide-7',
    image: '/assets/aistudio/New_Recording_61_be2a8f89.jpeg',
    category: 'Singing & Youth Choir',
    title: 'Harmonies of Hope from Rusizi',
    subtitle: 'Vocal training and uplifting musical ensemble',
    caption:
      'Singing with clarity, harmony, and joy. Our music program develops pitch control, breath training, and heartfelt performance skills.',
    ageRange: 'Ages 6–15',
  },
  {
    id: 'slide-8',
    image: '/assets/aistudio/New_Recording_78_59ee1a8e.jpeg',
    category: 'Holistic Mentorship & Life Skills',
    title: 'Character, Discipline & Community',
    subtitle: 'Guiding whole-child development alongside creative arts',
    caption:
      'Every artistic discipline is paired with academic monitoring, community service values, and positive role models dedicated to each child’s bright future.',
    ageRange: 'Ages 5–17',
  },
];

export const initialPrograms: Program[] = [
  {
    id: 'prog-dance',
    title: 'Modern & Urban Dance',
    category: 'Dance',
    description:
      'Cultivating rhythm, physical coordination, team synchronization, and choreography. Our dance academy enables young dancers from Rusizi to master Afrobeat, hip-hop, and modern creative dance styles.',
    image: '/assets/aistudio/New_Recording_14_17ffd186.jpeg',
    activities: [
      'Choreography training twice weekly',
      'Stage presence & rhythm workshops',
      'Regional festival showcases in Western Province',
      'Video production & digital performance portfolios',
    ],
    achievements: [
      'Over 45 children mastered advanced group choreography',
      'Featured at district cultural celebrations & youth festivals',
      'Formed the renowned New Generation Dance crew',
    ],
    schedule: 'Tuesdays & Saturdays, 3:30 PM - 5:30 PM',
    featured: true,
  },
  {
    id: 'prog-trad-dance',
    title: 'Traditional Rwandan Dance (Itorero)',
    category: 'Traditional Dance',
    description:
      'Honoring Rwanda’s rich cultural heritage through traditional dance, drumming, and song. Children learn cultural values, grace, discipline, and the patriotic pride of Rwandan traditions.',
    image: '/assets/aistudio/New_Recording_35_583fbbcd.jpeg',
    activities: [
      'Traditional Umushagiriro and Intore dance coaching',
      'Ingoma (traditional drumming) and rhythm training',
      'Cultural storytelling and heritage appreciation',
      'Community Umuganura and civic celebrations',
    ],
    achievements: [
      'Preserved traditional Rwandan folk dance across 30+ young boys and girls',
      'Handcrafted authentic kitenge and fiber dance regalia',
      'Performed for local leadership and district cultural showcases',
    ],
    schedule: 'Wednesdays & Saturdays, 2:00 PM - 4:00 PM',
    featured: true,
  },
  {
    id: 'prog-film',
    title: 'Film & Acting',
    category: 'Film & Acting',
    description:
      'Empowering children to tell their own stories through screen acting, voice projection, script reading, and short film production. We build confidence, poise, and expressive communication.',
    image: '/assets/aistudio/New_Recording_78_59ee1a8e.jpeg',
    activities: [
      'On-camera acting technique & character study',
      'Script reading, dialogue rehearsal & memory exercises',
      'Behind-the-scenes basics: directing, sound, and lighting',
      'Production of community-positive short films & skits',
    ],
    achievements: [
      'Produced 4 youth educational skits on education and youth health',
      'Trained 25 young actors in confident speech and dramatic expression',
    ],
    schedule: 'Fridays & Sundays, 3:00 PM - 5:00 PM',
    featured: true,
  },
  {
    id: 'prog-fashion',
    title: 'Fashion & Modeling',
    category: 'Fashion & Modeling',
    description:
      'Fostering self-esteem, posture, and poise through runway walking, garment presentation, and sustainable styling. Youth learn creative design appreciation and confident personal presence.',
    image: '/assets/aistudio/New_Recording_74_dc1cfdc1.jpeg',
    activities: [
      'Runway gait, posture, and balance training',
      'Creative styling with African kitenge prints and modern wear',
      'Photography posing and portfolio building',
      'Confidence-building seminars and etiquette',
    ],
    achievements: [
      'Staged 2 annual Rusizi youth runway showcases',
      'Empowered girls and boys with strong public speaking and poise',
    ],
    schedule: 'Saturdays, 10:00 AM - 12:30 PM',
    featured: true,
  },
  {
    id: 'prog-singing',
    title: 'Singing & Vocal Music',
    category: 'Singing & Music',
    description:
      'Nurturing musicality, vocal range, harmonies, and songwriting. Children explore solo and choral performance, recording studio readiness, and inspiring musical expression.',
    image: '/assets/aistudio/New_Recording_72_391aff38.jpeg',
    activities: [
      'Vocal warmups, breathing technique & ear training',
      'Choir harmonies and solo vocal coaching',
      'Original songwriting rooted in positive social messages',
      'Acoustic rehearsals and live stage performance',
    ],
    achievements: [
      'Composed 3 foundation anthems including "From Rusizi to the World"',
      'Formed youth vocal ensemble performing across Western Province',
    ],
    schedule: 'Thursdays & Sundays, 4:00 PM - 6:00 PM',
    featured: false,
  },
  {
    id: 'prog-talent-dev',
    title: 'Talent Incubation & Mentorship',
    category: 'Talent Development',
    description:
      'Holistic talent identification, personal development plans, one-on-one coaching, and connecting gifted children with regional and national creative opportunities.',
    image: '/assets/aistudio/New_Recording_5_d9b9ef4d.jpeg',
    activities: [
      'Talent scouting clinics across Rusizi sectors',
      'Individual progress tracking and artistic mentorship',
      'Masterclasses with visiting Rwandan and international artists',
      'Audition preparation for festivals and competitions',
    ],
    achievements: [
      'Scouted and enrolled 120+ gifted children since inception',
      'Maintained 100% active retention in creative mentorship pathways',
    ],
    schedule: 'Flexible weekday mentorship hours',
    featured: false,
  },
  {
    id: 'prog-edu',
    title: 'Educational & Life Skills Activities',
    category: 'Educational Activities',
    description:
      'Talent goes hand-in-hand with academic excellence. We provide homework tutoring, English and Kinyarwanda reading clubs, digital literacy basics, and moral education.',
    image: '/assets/aistudio/New_Recording_47_6a9ce814.jpeg',
    activities: [
      'After-school homework assistance & reading corners',
      'English conversation practice and public speaking',
      'Child rights, hygiene, and mental wellbeing sessions',
      'School supply distribution and bursary support',
    ],
    achievements: [
      'Assisted 80+ enrolled children with school materials and tuition support',
      '94% school attendance rate maintained among foundation members',
    ],
    schedule: 'Monday to Thursday, 5:00 PM - 6:30 PM',
    featured: false,
  },
  {
    id: 'prog-community',
    title: 'Community Projects & Umuganda',
    category: 'Community Projects',
    description:
      'Instilling civic responsibility and patriotism. Our children and mentors actively participate in monthly Umuganda cleanups, environmental greening, and community solidarity in Rusizi.',
    image: '/assets/aistudio/New_Recording_2_2317054a.jpeg',
    activities: [
      'Youth-led community cleanliness drives and tree planting',
      'Anti-drug abuse and healthy lifestyle peer campaigns',
      'Visiting elderly community members and vulnerable families',
      'Charity street performances for community unity',
    ],
    achievements: [
      'Completed 14 community sanitation and tree planting actions in Rusizi',
      'Awarded District certificate of appreciation for youth civic leadership',
    ],
    schedule: 'Last Saturday of every month (Umuganda)',
    featured: false,
  },
];

export const initialChildren: ChildProfile[] = [
  {
    id: 'child-1',
    publicName: 'Amani K.',
    age: 14,
    talentCategory: 'Dance',
    description:
      'Passionate Afrobeat and hip-hop lead dancer with remarkable stage charisma and timing. Guides younger dancers through warmup routines.',
    activities: ['Dance Academy Lead', 'Choreography Assistant'],
    achievements: ['Won 1st place in Rusizi Youth Cultural Dance showcase 2025'],
    photo: '/assets/aistudio/New_Recording_8_fc9ac978.jpeg',
    consentVerified: true,
    joinYear: 2023,
  },
  {
    id: 'child-2',
    publicName: 'Honorine M.',
    age: 11,
    talentCategory: 'Traditional Dance',
    description:
      'Graceful traditional dancer gifted in the Rwandan Umushagiriro dance. Expresses authentic poise and deep cultural storytelling.',
    activities: ['Itorero Ensemble', 'Cultural Singing'],
    achievements: ['Lead performer for Western Province Heritage Day'],
    photo: '/assets/aistudio/New_Recording_35_583fbbcd.jpeg',
    consentVerified: true,
    joinYear: 2024,
  },
  {
    id: 'child-3',
    publicName: 'David U.',
    age: 15,
    talentCategory: 'Film & Acting',
    description:
      'Charismatic young actor and aspiring filmmaker with expressive vocal range and keen comedic and dramatic storytelling timing.',
    activities: ['Film Club', 'Scriptwriting', 'Youth Skit Leader'],
    achievements: ['Starred in RKF anti-drug community short film "Bright Horizon"'],
    photo: '/assets/aistudio/New_Recording_78_59ee1a8e.jpeg',
    consentVerified: true,
    joinYear: 2023,
  },
  {
    id: 'child-4',
    publicName: 'Divine I.',
    age: 13,
    talentCategory: 'Fashion & Modeling',
    description:
      'Poised model showcasing traditional and contemporary Rwandan designs with dignity, high self-discipline, and confident stage demeanor.',
    activities: ['Runway Club', 'Public Speaking'],
    achievements: ['Featured in the Rusizi Eco-Fashion Exhibition'],
    photo: '/assets/aistudio/New_Recording_74_dc1cfdc1.jpeg',
    consentVerified: true,
    joinYear: 2024,
  },
  {
    id: 'child-5',
    publicName: 'Cedric B.',
    age: 16,
    talentCategory: 'Singing & Music',
    description:
      'Vocal soloist and rhythm drummer with clear harmonies and an inspiring ability to connect with live audiences.',
    activities: ['Vocal Ensemble', 'Drumming Circle'],
    achievements: ['Co-wrote RKF foundation theme song'],
    photo: '/assets/aistudio/New_Recording_72_391aff38.jpeg',
    consentVerified: true,
    joinYear: 2023,
  },
  {
    id: 'child-6',
    publicName: 'Gloria N.',
    age: 9,
    talentCategory: 'Talent Development',
    description:
      'Energetic young talent engaged in early dance and rhythm exploration. Shows exceptional learning agility and bright enthusiasm.',
    activities: ['Junior Dance Group', 'Creative Arts Reading Club'],
    achievements: ['Completed Junior Talent Discovery Milestone with honors'],
    photo: '/assets/aistudio/New_Recording_70_82695bc5.jpeg',
    consentVerified: true,
    joinYear: 2025,
  },
];

export const initialAnnouncements: Announcement[] = [
  {
    id: 'ann-homeland-experience-2026',
    title: 'Support Rusizi Kids Foundation at the Homeland Experience Competition! 🏆🔥',
    badge: 'Upcoming Competition • December 26, 2026',
    description:
      "Calling all RKF fans, parents, and supporters! On December 26, 2026, our talented youth will take the stage to compete in the 'Homeland Experience' competition. Come cheer for our stars, stand with us, and help us bring victory home to Rusizi! From Rusizi to the World.",
    kinyarwandaMessage:
      "Bakunzi ba Rusizi Kids Foundation (RKF), turabamenyesha ko ku itariki ya 26/12/2026 abana bacu bazitabira amarushanwa akomeye yitwa 'Homeland Experience'! Turabasaba mwese kuza kudushyigikira no kudutera ingabo mu bitugu kugira ngo twongere tubereke ubuhanga bw'abana b'i Rusizi!",
    image: '/assets/aistudio/image_48202fa9.png',
    publicationDate: '2026-12-23',
    eventDate: '2026-12-26',
    expiresAt: '2026-12-27T00:00:00+02:00',
    category: 'Upcoming Events',
    published: true,
    featuredBanner: true,
  },
  {
    id: 'ann-exam-results-ny2027',
    title: 'CONGRATULATIONS TO OUR RKF STARS & HAPPY NEW YEAR 2027! 🎓🎉',
    badge: 'Congratulations & Happy New Year 2027',
    description:
      "Today, our children received their school exam results—and the entire Rusizi Kids Foundation (RKF) leadership couldn't be prouder! You proved that dedication in the classroom shines just as brightly as your talents in dance, acting, singing, fashion, and media. Congratulations to every single child! To our beloved children, parents, coaches, and global fans who stood with us throughout 2026: wishing you all a Merry Christmas and a blessed, prosperous New Year 2027! From Rusizi to the World.",
    kinyarwandaMessage:
      "CONGRATULATIONS BANA BACU BEZA! Ubuyobozi bwa Rusizi Kids Foundation (RKF) bwatewe ishema n'amanota meza mwabonye ku ishuri! Tubifurije mwebwe bana bacu, ababyeyi, n'abafana bacu bose Noheli Nziza n'Umwaka Mushya Muhire wa 2027.",
    image: '/assets/aistudio/New_Recording_68_2dab5d6c.jpeg',
    publicationDate: '2026-12-18',
    category: 'Academic Support & Encouragement',
    published: true,
    featuredBanner: true,
  },
  {
    id: 'ann-exam-success-2026',
    title: 'Wishing Our RKF Stars the Very Best in Their Upcoming Exams!',
    description:
      'At Rusizi Kids Foundation (RKF), we believe that nurturing talent goes hand in hand with academic excellence. As our young dancers, actors, singers, models, fashion designers, and media creators sit for their upcoming school exams, the entire RKF leadership, coaches, and community wish every single child confidence, focus, and great success. You have worked hard both on stage and in the classroom—now go shine bright! From Rusizi to the World.',
    image: '/assets/aistudio/New_Recording_68_2dab5d6c.jpeg',
    publicationDate: '2026-12-08',
    category: 'Academic Support & Encouragement',
    published: true,
    featuredBanner: false,
  },
  {
    id: 'ann-1',
    title: 'Call for Registrations: 2026 Young Talent Cohort in Rusizi',
    description:
      'Rusizi Kids Foundation is now receiving applications for children aged 5 to 17 passionate about dance, acting, singing, modeling, and creative arts. Parents and legal guardians are invited to register online or visit our center.',
    image: '/assets/aistudio/New_Recording_69_2dab5d6c.jpeg',
    publicationDate: '2026-03-01',
    category: 'Recruitment',
    eventDate: '2026-04-15',
    registrationLink: '#join',
    published: true,
  },
  {
    id: 'ann-2',
    title: 'Upcoming Rusizi Youth Dance & Cultural Showcase',
    description:
      'Join us for an electrifying outdoor performance featuring the New Generation Dance Crew, Itorero traditional dancers, and our young musicians at the Rusizi Community grounds. Free entry for all families!',
    image: '/assets/aistudio/New_Recording_5_d9b9ef4d.jpeg',
    publicationDate: '2026-03-10',
    category: 'Upcoming Events',
    eventDate: '2026-04-26',
    published: true,
  },
  {
    id: 'ann-3',
    title: 'Community Clean-Up & Environmental Greening Initiative',
    description:
      'In partnership with local authorities, RKF members and youth carried out monthly community service in Rusizi town, demonstrating environmental stewardship and civic pride.',
    image: '/assets/aistudio/New_Recording_2_2317054a.jpeg',
    publicationDate: '2026-02-28',
    category: 'Completed Activities',
    published: true,
  },
  {
    id: 'ann-4',
    title: 'Quarterly Parents & Caregivers Meeting',
    description:
      'Reviewing our children’s academic progress, artistic milestones, and safeguarding measures. We invite all parents and guardians to discuss the upcoming semester calendar.',
    image: '/assets/aistudio/New_Recording_47_6a9ce814.jpeg',
    publicationDate: '2026-02-15',
    category: 'Parent Announcements',
    eventDate: '2026-03-29',
    published: true,
  },
];

export const initialDonors: Donor[] = [
  {
    id: 'donor-1',
    name: 'Rusizi Friends of the Arts',
    photo: '/assets/aistudio/New_Recording_33_8b30aaf5.jpeg',
    role: 'Official Sponsor',
    description:
      'A dedicated collective of local diaspora and community leaders empowering young artists in Western Province.',
    contribution:
      'Sponsored traditional kitenge dance costumes, sound speakers, microphones, and healthy rehearsal snacks for 60+ children.',
    contributionDate: '2026',
    supportedProjects: ['Modern Dance Costumes', 'Sound & Recording Gear'],
    websiteUrl: 'https://rusizikidsfoundation.org',
    featuredHomepage: true,
    tier: 'Official Sponsor',
  },
  {
    id: 'donor-2',
    name: 'Rwanda Youth Empowerment Supporters',
    photo: '/assets/aistudio/New_Recording_47_6a9ce814.jpeg',
    role: 'Individual Donor',
    description:
      'Compassionate benefactors investing directly in academic continuity alongside creative talent development.',
    contribution:
      'Funded annual primary & secondary school tuition fees, exercise books, and after-school tutoring materials for 35 children.',
    contributionDate: '2025–2026',
    supportedProjects: ['Educational Bursary Fund', 'Homework Learning Hub'],
    featuredHomepage: true,
    tier: 'Individual Donor',
  },
  {
    id: 'donor-3',
    name: 'Global Kigali-Rusizi Bridge Fund',
    photo: '/assets/aistudio/New_Recording_5_d9b9ef4d.jpeg',
    role: 'Patron',
    description:
      'Supporting regional mobility so rural youth performers can showcase their heritage across Rwanda.',
    contribution:
      'Covered bus transport, stage logistics, and meal allowances for RKF children attending regional youth talent festivals.',
    contributionDate: 'February 2026',
    supportedProjects: ['Festival Travel Logistical Fund'],
    featuredHomepage: true,
    tier: 'Patron',
  },
];

export const initialPartners: Partner[] = [
  {
    id: 'partner-1',
    organizationName: 'Rusizi District Youth & Cultural Center',
    photo: '/assets/aistudio/New_Recording_69_2dab5d6c.jpeg',
    role: 'Community Partner',
    description:
      'Local civic institution fostering safe creative rehearsal spaces and youth civic engagement in Rusizi.',
    contribution:
      'Provided safe weekly rehearsal grounds, stage facilities, and co-hosted district Umuganura & Youth Day cultural showcases.',
    contributionDate: '2024–2026',
    supportedActivities: ['Rehearsal Venue Space', 'District Event Programming'],
    websiteUrl: 'https://rusizi.gov.rw',
    featuredHomepage: true,
  },
  {
    id: 'partner-2',
    organizationName: 'Western Province Creative Artists Coalition',
    photo: '/assets/aistudio/New_Recording_76_a54427fb.jpeg',
    role: 'Community Partner',
    description:
      'Collective of Rwandan choreographers, actors, and vocalists mentoring grassroots youth talent.',
    contribution:
      'Conducted hands-on film acting clinics, vocal coaching workshops, and regional dance choreography masterclasses.',
    contributionDate: '2025–2026',
    supportedActivities: ['Artist Masterclasses', 'Casting Auditions'],
    featuredHomepage: true,
  },
  {
    id: 'partner-3',
    organizationName: 'Rwanda National Talent Network',
    photo: '/assets/aistudio/New_Recording_2_2317054a.jpeg',
    role: 'Official Sponsor',
    description:
      'National arts platform connecting Western Province youth performers to broader cultural stages.',
    contribution:
      'Co-sponsored video production coverage, community Umuganda showcase stages, and national festival invitations.',
    contributionDate: '2026',
    supportedActivities: ['National Showcase Access', 'Talent Advocacy'],
    featuredHomepage: true,
  },
];

export const initialGallery: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Traditional Itorero Dancers in Kitenge Regalia',
    category: 'Traditional Dance',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_35_583fbbcd.jpeg',
    caption: 'Preserving Rwandan heritage with rhythm, brooms, and authentic handmade kitenge costumes.',
    consentVerified: true,
    date: '2026-02-18',
  },
  {
    id: 'gal-2',
    title: 'New Generation Dance Crew Night Performance',
    category: 'Dance',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_14_17ffd186.jpeg',
    caption: 'RKF youth dance ensemble wearing branded foundation shirts after a thrilling street performance.',
    consentVerified: true,
    date: '2026-01-20',
  },
  {
    id: 'gal-3',
    title: 'Sober Generation Outdoor Movement Showcase',
    category: 'Dance',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_61_be2a8f89.jpeg',
    caption: 'Promoting a healthy, positive, drug-free lifestyle through energetic dance and positive youth culture.',
    consentVerified: true,
    date: '2026-02-10',
  },
  {
    id: 'gal-4',
    title: 'Community Cleanliness & Health Action in Rusizi',
    category: 'Community Projects',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_2_2317054a.jpeg',
    caption: 'Youth foundation members participating in volunteer civic sanitation and community solidarity.',
    consentVerified: true,
    date: '2026-01-30',
  },
  {
    id: 'gal-5',
    title: 'Full Foundation Assembly at Rusizi Center',
    category: 'Events',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_69_2dab5d6c.jpeg',
    caption: 'Over 60 registered children and youth gathering for the seasonal talent orientation.',
    consentVerified: true,
    date: '2026-02-05',
  },
  {
    id: 'gal-6',
    title: 'Youth Mentoring & Leadership Session on the Terrace',
    category: 'Training',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_78_59ee1a8e.jpeg',
    caption: 'Mentors discussing character, discipline, and artistic ambitions overlooking the hills of Rusizi.',
    consentVerified: true,
    date: '2026-02-14',
  },
  {
    id: 'gal-7',
    title: 'Creative Runway & Fashion Modeling Group',
    category: 'Fashion',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_74_dc1cfdc1.jpeg',
    caption: 'Young models building self-confidence, stage posture, and creative expression.',
    consentVerified: true,
    date: '2026-02-12',
  },
  {
    id: 'gal-8',
    title: 'Junior Discovery Cohort (Ages 5–11)',
    category: 'Training',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_70_82695bc5.jpeg',
    caption: 'Our youngest talents embarking on their creative development journey in a safe, caring space.',
    consentVerified: true,
    date: '2026-02-01',
  },
  {
    id: 'gal-9',
    title: 'Basketball Court Gathering & Rehearsal Briefing',
    category: 'Events',
    mediaType: 'image',
    url: '/assets/aistudio/New_Recording_5_d9b9ef4d.jpeg',
    caption: 'Combining sports, teamwork, and performing arts on the community court.',
    consentVerified: true,
    date: '2026-01-15',
  },
];

export const initialLeadership: LeadershipMember[] = [
  {
    id: 'lead-1',
    name: 'DANEX Editor',
    role: 'Vice President, Video Director & Fashion Coach',
    photo: '/assets/aistudio/New_Recording_69_2dab5d6c.jpeg',
    bio: 'Serves as Vice President of Rusizi Kids Foundation while leading film production, visual storytelling, and fashion coaching. Dedicated to mentoring young talents in modeling, stage confidence, and creative media production from Rusizi to the world.',
    email: 'amissabora@gmail.com',
  },
  {
    id: 'lead-2',
    name: 'Mr Money',
    role: 'Dance Coach & Child Welfare Officer',
    photo: '/assets/aistudio/New_Recording_14_17ffd186.jpeg',
    bio: 'Leads dance training and choreography while overseeing child welfare, discipline, and personal development at Rusizi Kids Foundation. Committed to fostering respect, teamwork, and a safe, supportive environment where every child thrives.',
    email: 'amissabora@gmail.com',
  },
  {
    id: 'lead-3',
    name: 'Lili Shine (Uwase Mandela)',
    role: 'Founder, President & Head of Training Operations',
    photo: '/assets/aistudio/New_Recording_78_59ee1a8e.jpeg',
    bio: 'Founder & President of Rusizi Kids Foundation (legal name: Uwase Mandela). On July 12, 2025, she launched RKF starting with 5 children to protect Rusizi youth during school holidays, growing the foundation to nearly 100 children and earning official government operating recognition in July 2026.',
    email: 'amissabora@gmail.com',
  },
  {
    id: 'lead-4',
    name: 'Heavy Brand',
    role: 'Foundation Secretary & Accountant',
    photo: '/assets/aistudio/New_Recording_47_6a9ce814.jpeg',
    bio: 'Manages official documentation, meeting records, and administrative correspondence while overseeing financial accounting, budgeting, and transparent resource management for Rusizi Kids Foundation.',
    email: 'amissabora@gmail.com',
  },
];
