import type { SiteDataPayload } from '../src/utils/cloudSync.ts';
import { ROUTE_CONFIGS, resolveRoute, SITE_BASE_URL } from '../src/utils/routing.ts';

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(text: string): string {
  return escapeHtml(text);
}

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

function toAbsoluteUrl(url: string | undefined, baseUrl: string): string {
  if (!url) return `${baseUrl}/rkf-group-photo.jpg`;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('data:')) return `${baseUrl}/rkf-group-photo.jpg`;
  return `${baseUrl}${url.startsWith('/') ? url : `/${url}`}`;
}

export function generateDynamicLlmsTxt(
  data: SiteDataPayload,
  baseUrl: string = SITE_BASE_URL
): string {
  const s = data.settings;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const updatedDate = (data.publishedAt || new Date().toISOString()).slice(0, 10);

  const statsLines = (s.stats || [])
    .map((st) => `- **${st.label}:** ${st.number}`)
    .join('\n');

  const programLines = (data.programs || [])
    .map(
      (p, idx) =>
        `${idx + 1}. **${p.title}** (${p.category}): ${p.description}${
          p.schedule ? ` *Schedule: ${p.schedule}.*` : ''
        }`
    )
    .join('\n');

  const leaderLines = (data.leadership || [])
    .map((m) => `- **${m.name}** — ${m.role}${m.bio ? `: ${m.bio}` : ''}`)
    .join('\n');

  const nowMs = Date.now();
  const publishedAnnouncements = (data.announcements || []).filter((a) => {
    if (a.published === false) return false;
    if (a.expiresAt) {
      const exp = Date.parse(a.expiresAt);
      if (!Number.isNaN(exp) && nowMs >= exp) return false;
    }
    return true;
  });
  const upcomingEvents = publishedAnnouncements.filter(
    (a) => a.category === 'Upcoming Events' || Boolean(a.eventDate)
  );
  const eventLines =
    upcomingEvents.length > 0
      ? upcomingEvents
          .map(
            (a) =>
              `- **${a.title}** (${a.eventDate || a.publicationDate} · ${a.category}): ${a.description}`
          )
          .join('\n')
      : '- Ongoing weekly talent rehearsals and monthly Umuganda community service in Rusizi District.';

  const newsLines =
    publishedAnnouncements.length > 0
      ? publishedAnnouncements
          .slice(0, 8)
          .map((a) => `- **${a.title}** (${a.publicationDate} · ${a.category}): ${a.description}`)
          .join('\n')
      : '- Open community talent registration for children aged 5–17.';

  const childrenLines =
    (data.children || []).length > 0
      ? data.children
          .slice(0, 12)
          .map(
            (c) =>
              `- **${c.publicName}** (Age ${c.age}, ${c.talentCategory}, joined ${c.joinYear}): ${c.description}`
          )
          .join('\n')
      : '- Enrolled children are showcased publicly only after documented written guardian consent under Rwandan Law N° 71/2018.';

  const faqLines = (s.faqs || [])
    .map((f) => `**${f.question}**\n${f.answer}`)
    .join('\n\n');

  const donorLines = (data.donors || [])
    .map((d) => `- **${d.name}** (${d.tier || d.role || 'Sponsor'}): ${d.contribution || d.description}`)
    .join('\n');

  const partnerLines = (data.partners || [])
    .map(
      (p) =>
        `- **${p.organizationName}** (${p.role || 'Partner'}): ${p.contribution || p.description}`
    )
    .join('\n');

  return `# ${s.foundationName} (${s.abbreviation})

> ${s.slogan} — Nurturing Youth Talents Globally. Official community-driven youth empowerment NGO founded July 12, 2025 in ${s.location}.

*Last Synced from Cloud CMS: ${data.publishedAt || updatedDate}*

## Organization Overview

- **Organization Name:** ${s.foundationName} (${s.abbreviation})
- **Tagline / Motto:** Nurturing Youth Talents Globally · *${s.slogan}*
- **Founding Date:** July 12, 2025 (2025-07-12)
- **Official Legal Recognition:** Granted official government operating recognition/certificate in **July 2026** (one year after grassroots launch)
- **Founder & President:** **Lili Shine** (legal name: **Uwase Mandela**)
- **Location:** ${s.location}
- **Official Website:** ${cleanBase}/
- **Growth Milestone:** Started humbly with **5 children** on day one and grew steadily step-by-step to empower **nearly 100 vulnerable and talented children**.
- **Partnerships & Current Status:** Grassroots, community-driven initiative without major external corporate sponsors yet, warmly welcoming global donors, partners, and supporters to join the mission.
- **Vision 2030:** By the year 2030, Rusizi Kids Foundation aims to ensure that every vulnerable child living in difficult conditions across Rusizi District enjoys a healthy, dignified life and has access to quality education at a dedicated, well-equipped RKF school and talent center.
- **Mission:** ${s.mission}
- **Vision:** ${s.vision}
- **Purpose:** ${s.purpose}
- **Safeguarding Pledge:** ${s.aboutProtectionPledge || 'Strict adherence to Rwandan Child Protection Law N° 71/2018.'}

## Origin Story & Verified History (July 12, 2025 – Vision 2030)

${(s.aboutStoryParagraphs || []).map((p) => `- ${p}`).join('\n')}

## Live Impact Metrics

${statsLines || '- **Target Youth Age:** 5–17'}

## Core Creative, Vocational & Educational Programs (${(data.programs || []).length})

${programLines || '- Acting, Singing, Dancing, Modeling, Fashion, Traditional Dance, Media, and Educational Support.'}

## Upcoming Events & Schedule

${eventLines}

## Recent Announcements & News

${newsLines}

## Leadership Team (${(data.leadership || []).length})

${leaderLines}

## Featured Youth Talents (${(data.children || []).length} Verified Profiles)

${childrenLines}

## Donors & Community Partners

${donorLines ? `### Donors & Sponsors\n${donorLines}\n` : ''}
${partnerLines ? `### Strategic & Community Partners\n${partnerLines}\n` : ''}

## Official Contact & Support Channels

- **Official Email:** ${s.officialEmail}
- **Official Phone / WhatsApp:** ${(s.officialPhones || []).filter(Boolean).join(' | ')}
- **MTN MoMo Support:** ${s.donationMomoUssdCode || '*182*1*1*0798465782#'} (${s.donationMomoPhone || '+250 798 465 782'})
- **Airtel Money Support:** ${s.donationAirtelPhone || '+250 738 845 502'}
- **Parents WhatsApp Group (Ages 5–17):** ${s.registrationWhatsAppUrl || 'https://chat.whatsapp.com/FMzmMgtxMQmGj6ziAeVhMg'}
- **General & Youth (18+) WhatsApp Group:** ${s.socialLinks?.whatsAppGroup || 'https://chat.whatsapp.com/FysXKjXF5GG3eW5kSPy044'}
- **Social Channels:** YouTube (${s.socialLinks?.youTube}), TikTok (${s.socialLinks?.tikTok}), Instagram (${s.socialLinks?.instagram}), Facebook (${s.socialLinks?.facebook}), LinkedIn (${s.socialLinks?.linkedIn})

## Public Pages

- [Home](${cleanBase}/)
- [About Us & Story](${cleanBase}/about)
- [Programs](${cleanBase}/programs)
- [Leadership Team](${cleanBase}/leadership)
- [Our Children](${cleanBase}/children)
- [News & Events](${cleanBase}/news)
- [Support & Donate](${cleanBase}/donate)
- [Media Gallery](${cleanBase}/gallery)
- [Register / Join RKF](${cleanBase}/join)
- [Contact Us](${cleanBase}/contact)

## Frequently Asked Questions (Factual Answers)

${faqLines}
`;
}

export function generateDynamicSitemapXml(
  data: SiteDataPayload,
  baseUrl: string = SITE_BASE_URL
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const lastMod = (data.publishedAt || new Date().toISOString()).slice(0, 10);

  const heroImg = toAbsoluteUrl(data.settings?.heroImage, cleanBase);
  const logoImg = toAbsoluteUrl(data.settings?.primaryLogo, cleanBase);
  const aboutImg = toAbsoluteUrl(data.settings?.aboutHeroImage, cleanBase);

  const routeUrls = [
    { loc: '/', changefreq: 'daily', priority: '1.0', image: heroImg, title: `${data.settings.foundationName} Team and Children` },
    { loc: '/about', changefreq: 'weekly', priority: '0.9', image: aboutImg, title: `About ${data.settings.foundationName}` },
    { loc: '/programs', changefreq: 'weekly', priority: '0.9', image: toAbsoluteUrl(data.programs?.[0]?.image, cleanBase), title: 'Youth Talent Programs' },
    { loc: '/leadership', changefreq: 'weekly', priority: '0.8', image: toAbsoluteUrl(data.leadership?.[0]?.photo, cleanBase), title: 'Leadership and Dedicated Team' },
    { loc: '/children', changefreq: 'weekly', priority: '0.8', image: toAbsoluteUrl(data.children?.[0]?.photo || data.showcaseSlides?.[2]?.image, cleanBase), title: 'Talented Children Showcase' },
    { loc: '/news', changefreq: 'daily', priority: '0.85', image: toAbsoluteUrl(data.announcements?.[0]?.image, cleanBase), title: 'News and Upcoming Events' },
    { loc: '/donate', changefreq: 'weekly', priority: '0.9', image: logoImg, title: `Support ${data.settings.foundationName}` },
    { loc: '/gallery', changefreq: 'weekly', priority: '0.8', image: toAbsoluteUrl(data.gallery?.[0]?.url, cleanBase), title: 'Media Gallery' },
    { loc: '/join', changefreq: 'monthly', priority: '0.9', image: heroImg, title: `Join ${data.settings.foundationName}` },
    { loc: '/contact', changefreq: 'monthly', priority: '0.8', image: logoImg, title: `Contact ${data.settings.foundationName}` },
    { loc: '/privacy', changefreq: 'yearly', priority: '0.4' },
    { loc: '/terms', changefreq: 'yearly', priority: '0.4' },
    { loc: '/llms.txt', changefreq: 'daily', priority: '0.6' },
  ];

  const entries = routeUrls
    .map((entry) => {
      const imageBlock = entry.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image)}</image:loc>\n      <image:title>${escapeXml(entry.title || data.settings.foundationName)}</image:title>\n    </image:image>`
        : '';
      return `  <url>
    <loc>${escapeXml(`${cleanBase}${entry.loc}`)}</loc>
    <lastmod>${escapeXml(lastMod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageBlock}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${entries}
</urlset>
`;
}

export function injectDynamicSeoIntoHtml(
  rawHtml: string,
  pathname: string,
  data: SiteDataPayload,
  baseUrl: string = SITE_BASE_URL
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const route = resolveRoute(pathname);
  const canonicalUrl = `${cleanBase}${route.path === '/' ? '/' : route.path}`;
  const s = data.settings;

  const pageTitle =
    route.path === '/'
      ? `${s.foundationName} (${s.abbreviation}) | Nurturing Youth Talents Globally`
      : route.title;
  const pageDescription =
    route.path === '/'
      ? `${s.foundationName} (${s.abbreviation}) is a youth empowerment organization in ${s.location} nurturing young talents globally in Acting, Singing, Dancing, Modeling, Fashion, Traditional Dance, and Media.`
      : route.description;
  const pageImage = route.image.startsWith(SITE_BASE_URL)
    ? route.image.replace(SITE_BASE_URL, cleanBase)
    : route.image;

  const ngoSchema = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: s.foundationName,
    alternateName: s.abbreviation,
    url: `${cleanBase}/`,
    foundingDate: '2025-07-12',
    founder: {
      '@type': 'Person',
      name: 'Uwase Mandela (Lili Shine)',
      alternateName: ['Lili Shine', 'Uwase Mandela'],
      jobTitle: 'Founder & President',
    },
    slogan: s.slogan,
    description: pageDescription,
    logo: toAbsoluteUrl(s.primaryLogo, cleanBase),
    image: [
      toAbsoluteUrl(s.heroImage, cleanBase),
      ...ROUTE_CONFIGS.slice(0, 4).map((r) => r.image.replace(SITE_BASE_URL, cleanBase)),
    ],
    knowsAbout: (data.programs || []).map((p) => p.title),
    member: (data.leadership || []).map((m) => ({
      '@type': 'Person',
      name: m.name,
      jobTitle: m.role,
    })),
    areaServed: {
      '@type': 'Place',
      name: s.location,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Rusizi',
      addressRegion: 'Western Province',
      addressCountry: 'RW',
    },
    email: s.officialEmail,
    telephone: s.officialPhones?.[0] || '+250 798 465 782',
    contactPoint: (s.officialPhones || [])
      .filter((p) => Boolean(p && p.trim()))
      .map((phone) => ({
        '@type': 'ContactPoint',
        telephone: phone.trim(),
        contactType: 'customer support',
        areaServed: 'RW',
      })),
    sameAs: [
      s.socialLinks?.tikTok,
      s.socialLinks?.youTube,
      s.socialLinks?.facebook,
      s.socialLinks?.linkedIn,
      s.socialLinks?.instagram,
    ].filter(Boolean),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (s.faqs || []).map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    dateModified: data.publishedAt,
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: pageImage,
      width: route.imageWidth,
      height: route.imageHeight,
    },
    image: [pageImage, toAbsoluteUrl(s.primaryLogo, cleanBase)],
    isPartOf: {
      '@type': 'WebSite',
      name: s.foundationName,
      url: `${cleanBase}/`,
    },
  };

  const eventsHtml = (data.announcements || [])
    .filter((a) => {
      if (a.published === false) return false;
      if (a.expiresAt) {
        const exp = Date.parse(a.expiresAt);
        if (!Number.isNaN(exp) && Date.now() >= exp) return false;
      }
      return true;
    })
    .slice(0, 6)
    .map(
      (a) =>
        `<li><strong>${escapeHtml(a.title)}</strong> (${escapeHtml(
          a.eventDate || a.publicationDate
        )} — ${escapeHtml(a.category)}): ${escapeHtml(a.description)}</li>`
    )
    .join('\n            ');

  const programsHtml = (data.programs || [])
    .map(
      (p) =>
        `<li><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.category)}): ${escapeHtml(
          p.description
        )}</li>`
    )
    .join('\n            ');

  const leadersHtml = (data.leadership || [])
    .map((m) => `<li><strong>${escapeHtml(m.name)}</strong> — ${escapeHtml(m.role)}</li>`)
    .join('\n            ');

  const statsHtml = (s.stats || [])
    .map((st) => `<li><strong>${escapeHtml(st.number)}</strong> ${escapeHtml(st.label)}</li>`)
    .join('\n            ');

  const faqsHtml = (s.faqs || [])
    .map(
      (f) =>
        `<dt>${escapeHtml(f.question)}</dt>\n            <dd>${escapeHtml(f.answer)}</dd>`
    )
    .join('\n            ');

  const staticRootHtml = `
      <main class="max-w-4xl mx-auto px-6 py-12 space-y-8 text-[#F9F5F0]">
        <header class="space-y-3">
          <h1>${escapeHtml(s.foundationName)} (${escapeHtml(s.abbreviation)}) — Nurturing Youth Talents Globally</h1>
          <p>Founded on July 12, 2025 by Founder &amp; President Lili Shine (Uwase Mandela). Started with 5 children during school holidays, grown to nearly 100 children, officially recognized in July 2026. ${escapeHtml(s.mission)} Located in ${escapeHtml(s.location)}.</p>
          <p><strong>Vision 2030:</strong> ${escapeHtml(s.vision)}</p>
          <ul>
            ${statsHtml}
          </ul>
        </header>

        <section aria-labelledby="static-programs-heading">
          <h2 id="static-programs-heading">Programs &amp; Educational Support</h2>
          <ul>
            ${programsHtml}
          </ul>
        </section>

        <section aria-labelledby="static-events-heading">
          <h2 id="static-events-heading">Latest Announcements &amp; Upcoming Events</h2>
          <ul>
            ${eventsHtml}
          </ul>
        </section>

        <section aria-labelledby="static-leadership-heading">
          <h2 id="static-leadership-heading">Leadership Team &amp; Contact</h2>
          <ul>
            ${leadersHtml}
          </ul>
          <p>Email: ${escapeHtml(s.officialEmail)} | Phones: ${escapeHtml(
    (s.officialPhones || []).join(', ')
  )}</p>
        </section>

        <section aria-labelledby="static-faq-heading">
          <h2 id="static-faq-heading">Frequently Asked Questions About RKF</h2>
          <dl>
            ${faqsHtml}
          </dl>
        </section>
      </main>
    `;

  let out = rawHtml;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(pageTitle)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(pageDescription)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(pageDescription)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(pageImage)}" />`
  );
  out = out.replace(
    /<meta\s+name="thumbnail"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="thumbnail" content="${escapeHtml(pageImage)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(pageDescription)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(pageImage)}" />`
  );

  out = out.replace(
    /<script\s+id="rkf-route-webpage-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="rkf-route-webpage-jsonld" type="application/ld+json">${safeJsonLd(
      webPageSchema
    )}</script>`
  );
  out = out.replace(
    /<script\s+id="rkf-ngo-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="rkf-ngo-jsonld" type="application/ld+json">${safeJsonLd(ngoSchema)}</script>`
  );
  out = out.replace(
    /<script\s+id="rkf-faq-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="rkf-faq-jsonld" type="application/ld+json">${safeJsonLd(faqSchema)}</script>`
  );
  out = out.replace(
    /<div\s+id="root">[\s\S]*?<\/div>\s*<script\s+type="module"/i,
    `<div id="root">${staticRootHtml}</div>\n    <script type="module"`
  );

  return out;
}
