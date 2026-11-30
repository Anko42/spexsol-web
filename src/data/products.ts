import type { Product } from '~/lib/product-schema'

export const products: Product[] = [
  {
    slug: 'chatbot',
    name: 'SpexSol Chatbot',
    tagline: {
      en: 'A chat for your website that answers from your own pages and documents.',
      sk: 'Chat pre váš web, ktorý odpovedá z vašich stránok a dokumentov.',
    },
    description: {
      en: 'SpexSol Chatbot reads your website and the documents you add, then answers visitors in a chat window on your site. When a visitor wants to be contacted, it takes their details for you.\n\nEach customer gets its own chatbot with a separate database on a server in the EU. You set it up and manage it in your own dashboard.',
      sk: 'SpexSol Chatbot si prečíta váš web a dokumenty, ktoré pridáte, a potom odpovedá návštevníkom v okne chatu na vašom webe. Keď chce návštevník, aby ste ho kontaktovali, zapíše vám jeho údaje.\n\nKaždý zákazník má vlastný chatbot so samostatnou databázou na serveri v EÚ. Nastavíte a spravujete ho vo vlastnej administrácii.',
    },
    category: 'AI chatbot',
    platform: 'web',
    icon: '/icon-192.png',
    screenshots: [],
    links: [],
  },
]

export const getProductBySlug = (slug: string): Product | undefined =>
  products.find((p) => p.slug === slug)
