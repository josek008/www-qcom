export const pillars = ['Telecom', 'Fintech', 'Lifeline'] as const;
export type Pillar = typeof pillars[number];
export type Language = 'en' | 'es';
export const routes = { en: '/', es: '/es/' };
export const homeLinks = {
  en: {
    solutions: '/solutions/', fintech: '/fintech/', lifeline: '/lifeline/',
    features: '/features/', compliance: '/compliance/', industries: '/industries/',
    contact: '/contact/', pricing: '/pricing/',
  },
  es: {
    solutions: '/es/soluciones/', fintech: '/es/fintech/', lifeline: '/es/lifeline/',
    features: '/es/capacidades/', compliance: '/es/cumplimiento/', industries: '/es/industrias/',
    contact: '/es/contacto/', pricing: '/es/cotizaciones/',
  },
};
export const copy = {
  en: {
    title: 'Telecom and fintech infrastructure | Quantum Com',
    heading: 'Smart telecom meets financial infrastructure.',
    intro: 'Explore call routing for carriers and phone verification for fintech platforms.',
    solutions: 'Solutions', explore: 'Explore Solutions', contact: 'Contact Sales',
    resources: 'Resources', sales: 'Sales', menu: 'Menu',
    pages: ['Industries', 'Compliance', 'Pricing', 'Blog'], legal: ['Privacy', 'Terms'],
    actions: { Telecom: 'Request a Quote', Fintech: 'Discuss an Integration', Lifeline: 'Discuss Your Lifeline Market Launch' },
    pending: 'This page is not available yet.', close: 'Close', proposed: 'Proposed service',
  },
  es: {
    title: 'Infraestructura de telecomunicaciones y fintech | Quantum Com',
    heading: 'Telecom inteligente e infraestructura financiera.',
    intro: 'Explora el enrutamiento de llamadas para operadores y la verificación telefónica para plataformas fintech.',
    solutions: 'Soluciones', explore: 'Ver soluciones', contact: 'Contactar a ventas',
    resources: 'Recursos', sales: 'Ventas', menu: 'Menú',
    pages: ['Industrias', 'Cumplimiento', 'Precios', 'Blog'], legal: ['Privacidad', 'Términos'],
    actions: { Telecom: 'Solicitar cotización', Fintech: 'Hablar de una integración', Lifeline: 'Planificar el lanzamiento de Lifeline' },
    pending: 'Esta página aún no está disponible.', close: 'Cerrar', proposed: 'Servicio propuesto',
  },
};
