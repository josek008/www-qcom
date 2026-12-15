export const pillars = ['Fintech', 'Lifeline', 'Telecom'] as const;
export type Pillar = typeof pillars[number];
export const storyPillars = ['Fintech', 'Lifeline'] as const satisfies readonly Pillar[];
export type StoryPillar = typeof storyPillars[number];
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
export function pillarLinks(lang: Language) {
  const links = homeLinks[lang];
  return { Fintech: links.fintech, Lifeline: links.lifeline, Telecom: `${links.solutions}#telecom` };
}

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
    title: 'Fintech and telecom infrastructure | Quantum Com',
    heading: ['Smart telecom', 'meets financial', 'infrastructure.'],
    motion: {
      pause: 'Pause motion', resume: 'Resume motion',
      story: 'Fintech, Lifeline and telecom',
      chapters: {
        Fintech: ['Verify phone access at sign-up', 'Use SMS or Flash Call to confirm that customers can access the phone number they enter during sign-up.'],
        Lifeline: ['Support households from launch to retention', 'Coordinate local outreach, activation follow-up and first-line support around the ETC’s enrollment process.'],
      },
      schematic: 'Illustrative schematic', network: 'Network routes',
      markets: 'Markets served', countries: ['United States', 'Spain', 'Mexico', 'Colombia'],
      capabilities: 'Capabilities', keywords: ['Carrier Voice Services', 'CLEC interconnection', 'MVNO provisioning', 'SIP trunking', 'Phone verification', 'Flash Call', 'STIR/SHAKEN', 'OSS/BSS integration', 'Traffic analytics'],
      diagrams: {
        Fintech: ['Phone verification', 'Sign-up', 'SMS / Flash Call', 'Phone check'],
        Lifeline: ['ETC customer journey', 'Market launch', 'Activation', 'Retention'],
      },
      photos: { racks: 'Server racks in a data center.', phone: 'Hands using a smartphone in low light.', city: 'Aerial view of city streets lit up at night.', lifeline: 'A team reviews plans around a table.' },
    },
    intro: 'Integrate fintech services through third parties and provision voice and mobile services for CLECs and MVNOs.',
    features: 'Features', solutions: 'Solutions', explore: 'Explore Solutions', contact: 'Contact Sales',
    resources: 'Resources', sales: 'Sales', menu: 'Menu',
    pages: ['Industries', 'Compliance', 'Pricing', 'Blog'], legal: ['Privacy', 'Terms'],
    actions: { Telecom: 'Request a Quote', Fintech: 'Discuss an Integration', Lifeline: 'Discuss Your Lifeline Market Launch' },
    pending: 'This page is not available yet.', close: 'Close', proposed: 'Proposed service',
  },
  es: {
    title: 'Infraestructura fintech y de telecomunicaciones | Quantum Com',
    heading: ['Telecom inteligente', 'e infraestructura', 'financiera.'],
    motion: {
      pause: 'Pausar movimiento', resume: 'Reanudar movimiento',
      story: 'Fintech, Lifeline y telecomunicaciones',
      chapters: {
        Fintech: ['Verifica el acceso al teléfono durante el registro', 'Usa SMS o Flash Call para comprobar que los clientes tienen acceso al número que indican al registrarse.'],
        Lifeline: ['Acompaña a las familias desde el lanzamiento', 'Coordina la difusión local, el seguimiento de la activación y la atención inicial según el proceso de inscripción del ETC.'],
      },
      schematic: 'Esquema ilustrativo', network: 'Rutas de red',
      markets: 'Mercados atendidos', countries: ['Estados Unidos', 'España', 'México', 'Colombia'],
      capabilities: 'Capacidades', keywords: ['Servicios de voz para operadores', 'Interconexión CLEC', 'Aprovisionamiento para MVNO', 'Troncales SIP', 'Verificación telefónica', 'Flash Call', 'STIR/SHAKEN', 'Integración OSS/BSS', 'Análisis de tráfico'],
      diagrams: {
        Fintech: ['Verificación telefónica', 'Registro', 'SMS / Flash Call', 'Comprobación del número'],
        Lifeline: ['Recorrido del cliente del ETC', 'Lanzamiento local', 'Activación', 'Retención'],
      },
      photos: { racks: 'Racks de servidores en un centro de datos.', phone: 'Manos usando un teléfono móvil con poca luz.', city: 'Vista aérea de calles iluminadas de noche.', lifeline: 'Un equipo revisa planes alrededor de una mesa.' },
    },
    intro: 'Integra servicios fintech mediante terceros y activa servicios de voz y móviles para CLEC y MVNO.',
    features: 'Capacidades', solutions: 'Soluciones', explore: 'Ver soluciones', contact: 'Contactar a ventas',
    resources: 'Recursos', sales: 'Ventas', menu: 'Menú',
    pages: ['Industrias', 'Cumplimiento', 'Precios', 'Blog'], legal: ['Privacidad', 'Términos'],
    actions: { Telecom: 'Solicitar cotización', Fintech: 'Hablar de una integración', Lifeline: 'Planificar el lanzamiento de Lifeline' },
    pending: 'Esta página aún no está disponible.', close: 'Cerrar', proposed: 'Servicio propuesto',
  },
};
