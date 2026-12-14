export const pillars = ['Telecom', 'Fintech', 'Lifeline'] as const;
export type Pillar = typeof pillars[number];
export type Language = 'en' | 'es';
export const routes = { en: '/', es: '/es/' };
export const homeLinks = {
  en: {
    solutions: '/solutions/', fintech: '/fintech/', lifeline: '/lifeline/',
    features: '/features/', compliance: '/compliance/', industries: '/industries/',
    contact: '/contact/', pricing: '/pricing/', blog: '/blog/',
    legal: '/legal/', privacy: '/legal/privacy/', terms: '/legal/terms/',
  },
  es: {
    solutions: '/es/soluciones/', fintech: '/es/fintech/', lifeline: '/es/lifeline/',
    features: '/es/capacidades/', compliance: '/es/cumplimiento/', industries: '/es/industrias/',
    contact: '/es/contacto/', pricing: '/es/cotizaciones/', blog: '/es/blog/',
    legal: '/es/legal/', privacy: '/es/legal/privacidad/', terms: '/es/legal/terminos/',
  },
};
export function inquiryLink(lang: Language, pillar: Pillar) {
  const links = homeLinks[lang];
  return pillar === 'Telecom' ? links.pricing : `${links.contact}?interest=${pillar}`;
}

export function alternates(lang: Language, pathname: string) {
  if (pathname === routes[lang]) return routes;
  const links = homeLinks[lang];
  if (pathname.startsWith(links.blog)) {
    const suffix = pathname.slice(links.blog.length);
    return { en: homeLinks.en.blog + suffix, es: homeLinks.es.blog + suffix };
  }
  const key = (Object.keys(links) as (keyof typeof links)[]).find(k => links[k] === pathname);
  if (!key) throw new Error(`Missing translations for ${pathname}`);
  return { en: homeLinks.en[key], es: homeLinks.es[key] };
}

export const copy = {
  en: {
    title: 'Telecom and fintech infrastructure | Quantum Com',
    heading: 'Smart telecom meets financial infrastructure.',
    intro: 'Integrate fintech services through third parties and provision voice and mobile services for CLECs and MVNOs.',
    features: 'Features', solutions: 'Solutions', explore: 'Explore Solutions', contact: 'Contact Sales',
    resources: 'Resources', sales: 'Sales', menu: 'Menu',
    pages: ['Industries', 'Compliance', 'Pricing', 'Blog'], legal: ['Privacy', 'Terms'],
    actions: { Telecom: 'Request a Quote', Fintech: 'Discuss an Integration', Lifeline: 'Discuss Your Lifeline Market Launch' },
    pending: 'This page is not available yet.', close: 'Close', proposed: 'Proposed service',
  },
  es: {
    title: 'Infraestructura de telecomunicaciones y fintech | Quantum Com',
    heading: 'Telecom inteligente e infraestructura financiera.',
    intro: 'Integra servicios fintech mediante terceros y activa servicios de voz y móviles para CLEC y MVNO.',
    features: 'Capacidades', solutions: 'Soluciones', explore: 'Ver soluciones', contact: 'Contactar a ventas',
    resources: 'Recursos', sales: 'Ventas', menu: 'Menú',
    pages: ['Industrias', 'Cumplimiento', 'Precios', 'Blog'], legal: ['Privacidad', 'Términos'],
    actions: { Telecom: 'Solicitar cotización', Fintech: 'Hablar de una integración', Lifeline: 'Planificar el lanzamiento de Lifeline' },
    pending: 'Esta página aún no está disponible.', close: 'Cerrar', proposed: 'Servicio propuesto',
  },
};
