import type {
  WebSite,
  Organization,
  LocalBusiness,
  BlogPosting,
  Article,
  BreadcrumbList,
  FAQPage,
  Person,
  Service,
  WithContext,
} from 'schema-dts';
import siteConfig from '@/config/site.config';

/**
 * Create WebSite schema for homepage
 */
export function createWebsiteSchema(): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };
}

/** The founder's node id: the About page, which names him. */
function founderId(): string {
  return `${siteConfig.url}/about/#founder`;
}

/**
 * Person schema for the founder (owner, 11 Dec 2026): named, checkable
 * authorship for the guides and posts, and the person behind the studio.
 * Rendered in full on the About page; elsewhere `founderAuthor()` refers to it.
 */
export function createPersonSchema(): WithContext<Person> {
  const { name, jobTitle, sameAs } = siteConfig.founder;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': founderId(),
    name,
    jobTitle,
    url: `${siteConfig.url}/about/`,
    worksFor: { '@type': 'Organization', '@id': businessId(), name: siteConfig.name, url: siteConfig.url },
    knowsLanguage: ['en', 'ar'],
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** The founder as a guide's or post's `author`, for `createBlogPostSchema`. */
export function founderAuthor(locale: string = 'en'): { type: 'Person'; name: string; url: string; id: string } {
  return {
    type: 'Person',
    name: siteConfig.founder.name,
    url: `${siteConfig.url}${locale === 'ar' ? '/ar' : ''}/about/`,
    id: founderId(),
  };
}

/**
 * Create ProfessionalService schema for local SEO
 */
export function createProfessionalServiceSchema(): WithContext<LocalBusiness> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService' as 'LocalBusiness',
    '@id': businessId(),
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.email,
    ...(siteConfig.phone ? { telephone: siteConfig.phone } : {}),
    ...(siteConfig.authorImage ? { image: `${siteConfig.url}${siteConfig.authorImage}` } : {}),
    ...(siteConfig.address?.city
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: siteConfig.address.street,
            addressLocality: siteConfig.address.city,
            addressRegion: siteConfig.address.state,
            postalCode: siteConfig.address.zip,
            addressCountry: siteConfig.address.country,
          },
        }
      : {}),
    areaServed: [
      { '@type': 'Country', name: 'United Arab Emirates' },
      { '@type': 'Country', name: 'Saudi Arabia' },
      { '@type': 'Country', name: 'Qatar' },
      { '@type': 'Country', name: 'Kuwait' },
      { '@type': 'Country', name: 'Bahrain' },
      { '@type': 'Country', name: 'Oman' },
    ],
    // What an AI assistant or search engine needs to describe the studio: what
    // it is, who runs it, what it offers (with each service's page) and in
    // which languages. Facts only from the site's own pages.
    description: siteConfig.description,
    logo: `${siteConfig.url}/apple-touch-icon.png`,
    knowsLanguage: ['en', 'ar'],
    founder: { '@type': 'Person', '@id': founderId(), name: siteConfig.founder.name },
    knowsAbout: [
      'Website design',
      'Ecommerce website development',
      'Arabic and English bilingual websites',
      'Right-to-left (RTL) web design',
      'Brand identity',
      'Python',
      'Django',
    ],
    // The five services (16 Nov 2026) with their prices as the pages show
    // them: "from" prices as minPrice, fixed prices as price, Growth & care
    // per month.
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: (
        [
          ['Website design', '/services/websites/', { minPrice: 300 }],
          ['Ecommerce stores', '/services/ecommerce/', { minPrice: 700 }],
          ['Arabic and RTL websites', '/services/arabic-websites/', { price: 300 }],
          ['Brand identity', '/services/#brand-identity', { price: 500 }],
          ['Growth and care', '/services/#growth-care', { price: 400, unitText: 'month' }],
        ] as [string, string, { minPrice?: number; price?: number; unitText?: string }][]
      ).map(([name, path, price]) => ({
        '@type': 'Offer' as const,
        itemOffered: { '@type': 'Service' as const, name, url: `${siteConfig.url}${path}` },
        priceSpecification: {
          '@type': price.unitText ? ('UnitPriceSpecification' as const) : ('PriceSpecification' as const),
          priceCurrency: 'USD',
          ...price,
        },
      })),
    },
    // An empty sameAs list is noise in the markup; leave it out until a profile exists.
    ...(siteConfig.socialLinks.length ? { sameAs: siteConfig.socialLinks } : {}),
  };
}

/** The studio's node id, shared by the ProfessionalService and every Service's provider. */
function businessId(): string {
  return `${siteConfig.url}/#business`;
}

const GULF_COUNTRIES = ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman'];

/**
 * Service schema for one service page (SEO review, Dec 2026): what the page
 * sells, its starting or fixed price in US dollars (the currency every price
 * on the site is set in), where it's offered, and the studio as provider.
 */
export function createServiceSchema(service: {
  name: string;
  description: string;
  /** Path of the page, e.g. `/services/websites/`. */
  path: string;
  serviceType: string;
  /** "From" price in USD. */
  minPrice?: number;
  /** Fixed price in USD. */
  price?: number;
  /** Countries served; defaults to the six Gulf countries. */
  areaServed?: string[];
  inLanguage?: string;
}): WithContext<Service> {
  const url = `${siteConfig.url}${service.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.name,
    description: service.description,
    url,
    serviceType: service.serviceType,
    ...(service.inLanguage ? { inLanguage: service.inLanguage } : {}),
    provider: {
      '@type': 'ProfessionalService' as 'LocalBusiness',
      '@id': businessId(),
      name: siteConfig.name,
      url: siteConfig.url,
    },
    areaServed: (service.areaServed ?? GULF_COUNTRIES).map((name) => ({ '@type': 'Country' as const, name })),
    offers: {
      '@type': 'Offer',
      url,
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'USD',
        ...(service.minPrice !== undefined ? { minPrice: service.minPrice } : {}),
        ...(service.price !== undefined ? { price: service.price } : {}),
      },
    },
  };
}

/**
 * Create Organization schema
 */
export function createOrganizationSchema(): WithContext<Organization> {
  const logoUrl = siteConfig.branding.logo.imageUrl
    ? `${siteConfig.url}${siteConfig.branding.logo.imageUrl}`
    : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    ...(logoUrl ? { logo: logoUrl } : {}),
    // An empty sameAs list is noise in the markup; leave it out until a profile exists.
    ...(siteConfig.socialLinks.length ? { sameAs: siteConfig.socialLinks } : {}),
    contactPoint: siteConfig.phone
      ? {
          '@type': 'ContactPoint',
          telephone: siteConfig.phone,
          contactType: 'customer service',
        }
      : undefined,
  };
}

/**
 * Create BlogPosting schema for blog posts
 */
export function createBlogPostSchema(post: {
  title: string;
  description: string;
  url: string;
  image: string;
  datePublished: Date;
  dateModified?: Date;
  author: { type?: 'Person' | 'Organization'; name: string; url?: string; id?: string };
}): WithContext<BlogPosting> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url: post.url,
    image: post.image,
    datePublished: post.datePublished.toISOString(),
    dateModified: post.dateModified?.toISOString() || post.datePublished.toISOString(),
    author: {
      '@type': post.author.type ?? 'Person',
      ...(post.author.id ? { '@id': post.author.id } : {}),
      name: post.author.name,
      url: post.author.url,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      ...(siteConfig.branding.logo.imageUrl
        ? {
            logo: {
              '@type': 'ImageObject',
              url: `${siteConfig.url}${siteConfig.branding.logo.imageUrl}`,
            },
          }
        : {}),
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': post.url,
    },
  };
}

/**
 * Create BreadcrumbList schema
 */
export function createBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Create FAQPage schema
 */
export function createFAQSchema(
  faqs: Array<{ question: string; answer: string }>
): WithContext<FAQPage> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Create the structured data for a case study: an Article written by the
 * studio, `about` the client's live website, which the studio is named as the
 * creator of. That second link is the point: it tells search engines and
 * answer engines, in a form they can read without guessing, that PickMySaaS
 * built that site, what it's built with and who it's for.
 */
export function createCaseStudySchema(study: {
  title: string;
  description: string;
  url: string;
  image: string;
  locale: string;
  dateModified?: Date;
  client?: string;
  clientUrl?: string;
  industry?: string;
  markets?: string[];
  stack?: string[];
  languages?: string[];
  services?: string[];
}): WithContext<Article> {
  const studio = {
    '@type': 'Organization' as const,
    name: siteConfig.name,
    url: siteConfig.url,
  };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: study.title,
    description: study.description,
    url: study.url,
    image: study.image,
    inLanguage: study.locale,
    ...(study.dateModified ? { dateModified: study.dateModified.toISOString() } : {}),
    author: studio,
    publisher: studio,
    mainEntityOfPage: { '@type': 'WebPage', '@id': study.url },
    ...(study.services?.length ? { keywords: study.services.join(', ') } : {}),
    ...(study.client
      ? {
          about: {
            '@type': 'WebSite',
            name: study.client,
            ...(study.clientUrl ? { url: study.clientUrl } : {}),
            creator: studio,
            ...(study.industry ? { genre: study.industry } : {}),
            ...(study.markets?.length
              ? { spatialCoverage: study.markets.map((name) => ({ '@type': 'Country' as const, name })) }
              : {}),
            ...(study.languages?.length ? { inLanguage: study.languages } : {}),
            ...(study.stack?.length ? { keywords: study.stack.join(', ') } : {}),
          },
        }
      : {}),
  };
}
