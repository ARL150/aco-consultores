/**
 * Textos del sitio en español (predeterminado) e inglés.
 * Para editar un texto, cámbielo en ambos idiomas.
 * Los contenidos marcados como PROPUESTA siguen pendientes de validación por el cliente (ver site.contentApproved).
 */
import type { NavId, ServiceSlug } from '@/config/site';

export const languages = { es: 'Español', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'es';

export const routes = {
  home: { es: '/', en: '/en' },
  privacy: { es: '/aviso-de-privacidad', en: '/en/privacy-notice' },
  request: { es: '/solicitud', en: '/en/request' },
} as const;
export type RouteKey = keyof typeof routes;

/** Enlace a una sección de la portada en el idioma indicado. */
export const sectionHref = (lang: Lang, id: string) => `${lang === 'es' ? '/' : '/en'}#${id}`;

const es = {
  meta: {
    htmlLang: 'es-MX',
    ogLocale: 'es_MX',
    homeTitle: 'ACO Consultores | Consultoría empresarial en Xalapa, Veracruz',
    description:
      'ACO Consultores ofrece consultoría y acompañamiento empresarial en Xalapa, Veracruz: análisis, planeación y soluciones estratégicas para organizaciones que buscan avanzar.',
    skip: 'Saltar al contenido',
  },
  review: {
    strong: 'Versión preliminar para revisión.',
    text: 'Servicios, textos institucionales y datos de contacto marcados están pendientes de confirmación por ACO Consultores.',
  },
  nav: {
    inicio: 'Inicio',
    nosotros: 'Nosotros',
    servicios: 'Servicios',
    metodologia: 'Metodología',
    ubicacion: 'Ubicación',
    contacto: 'Contacto',
  } satisfies Record<NavId, string>,
  header: {
    cta: 'Solicitar asesoría',
    openMenu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    mainNav: 'Principal',
    mobileNav: 'Menú móvil',
    home: 'ACO Consultores — Inicio',
    language: 'Idioma',
    switchTo: 'Read in English',
  },
  hero: {
    eyebrow: 'Consultoría empresarial',
    lines: ['Transformamos los desafíos', 'empresariales en', '§oportunidades§ de crecimiento.'],
    lead: 'En ACO Consultores buscamos impulsar el desarrollo de las organizaciones mediante soluciones estratégicas, análisis y acompañamiento profesional.',
    primary: 'Conoce nuestros servicios',
    secondary: 'Contáctanos',
    panelTags: ['Análisis', 'Planeación', 'Estrategia'],
    panelCaption: 'Claridad para decidir, estructura para avanzar.',
    scroll: 'Descubrir',
  },
  about: {
    eyebrow: 'Presentación',
    title: 'Soluciones estratégicas para organizaciones que buscan §avanzar.§',
    text: 'ACO Consultores es una firma orientada a ofrecer acompañamiento y soluciones en el ámbito empresarial. Su presencia digital busca acercar sus servicios a organizaciones que necesitan fortalecer su gestión, mejorar sus procesos y tomar decisiones con mayor claridad.',
    link: 'Ver áreas de servicio',
    eyebrow2: 'Nosotros',
    title2: 'Experiencia, análisis y visión empresarial.',
    text2:
      'Creemos que cada organización enfrenta retos particulares. Por eso, el análisis, la planeación y la comprensión de sus objetivos son elementos fundamentales para construir soluciones que generen valor.',
    figureTag: 'Análisis · Planeación',
    pillars: [
      { title: 'Comprender', text: 'Escuchar a la organización y entender su contexto antes de proponer.' },
      { title: 'Analizar', text: 'Revisar información, procesos y recursos con criterio y método.' },
      { title: 'Acompañar', text: 'Construir soluciones junto con la organización y darles continuidad.' },
    ],
  },
  services: {
    eyebrow: 'Servicios',
    title: 'Áreas de acompañamiento para fortalecer tu organización.',
    intro: 'Cada organización es distinta. Estas áreas orientan la conversación inicial para identificar qué tipo de apoyo necesita la tuya.',
    draft: 'Áreas propuestas · pendientes de validación',
    otherTitle: '¿Tu necesidad no aparece aquí?',
    otherText: 'Cuéntanos tu caso y lo revisamos contigo.',
    otherLink: 'Escríbenos',
    items: {
      'consultoria-empresarial': { title: 'Consultoría empresarial', description: 'Acompañamiento para analizar necesidades organizacionales y definir oportunidades de mejora.' },
      'administracion-gestion': { title: 'Administración y gestión', description: 'Orientación para fortalecer la organización y administración de recursos.' },
      'analisis-costos': { title: 'Análisis de costos', description: 'Evaluación de estructuras de costos para apoyar la toma de decisiones empresariales.' },
      'planeacion-presupuestos': { title: 'Planeación y presupuestos', description: 'Apoyo en la organización de objetivos, recursos y presupuestos.' },
      'organizacion-empresarial': { title: 'Organización empresarial', description: 'Análisis de estructuras organizacionales y oportunidades de mejora.' },
      'optimizacion-procesos': { title: 'Optimización de procesos', description: 'Identificación de oportunidades para mejorar procedimientos y eficiencia operativa.' },
      'asesoria-estrategica': { title: 'Asesoría estratégica', description: 'Acompañamiento en la evaluación de alternativas y definición de objetivos empresariales.' },
    } satisfies Record<ServiceSlug, { title: string; description: string }>,
    other: 'Otro / no estoy seguro',
  },
  method: {
    eyebrow: 'Metodología',
    title: 'Un proceso claro, de principio a fin.',
    intro: 'Una forma de trabajo ordenada en cuatro etapas, pensada para avanzar con información, acuerdos y seguimiento.',
    draft: 'Metodología propuesta · pendiente de validación por la empresa',
    steps: [
      { title: 'Diagnóstico', text: 'Comprender la situación y las necesidades de la organización.' },
      { title: 'Análisis', text: 'Identificar oportunidades, áreas de mejora y alternativas.' },
      { title: 'Estrategia', text: 'Definir acciones y soluciones de acuerdo con los objetivos.' },
      { title: 'Seguimiento', text: 'Evaluar avances y dar continuidad a las acciones acordadas.' },
    ],
  },
  sectors: {
    eyebrow: 'Sectores y organizaciones',
    title: 'Pensado para organizaciones con retos reales.',
    intro: 'Nuestro enfoque se dirige a organizaciones que buscan ordenar su gestión, planear mejor y crecer con bases sólidas.',
    draft: 'Categorías propuestas · pendientes de validación',
    items: [
      { title: 'Pequeñas y medianas empresas', text: 'Negocios que buscan ordenar su gestión y crecer con bases sólidas.' },
      { title: 'Organizaciones privadas', text: 'Entidades que requieren revisar estructuras, procesos y recursos.' },
      { title: 'Emprendimientos', text: 'Proyectos en etapa inicial que necesitan claridad para planear.' },
      { title: 'Organizaciones en crecimiento', text: 'Equipos que enfrentan nuevos retos de organización y control.' },
    ],
  },
  identity: {
    eyebrow: 'Filosofía',
    title: 'Misión, visión y valores.',
    draft: 'Borrador · pendiente de aprobación por ACO Consultores',
    missionLabel: 'Misión',
    visionLabel: 'Visión',
    valuesLabel: 'Valores',
    mission:
      'Contribuir al desarrollo y fortalecimiento de las organizaciones mediante soluciones de consultoría, análisis y acompañamiento profesional, orientadas a mejorar su gestión y apoyar la toma de decisiones.',
    vision: 'Ser una firma de consultoría reconocida por su profesionalismo, compromiso y capacidad para aportar valor al desarrollo de las organizaciones.',
    values: ['Profesionalismo', 'Responsabilidad', 'Confianza', 'Integridad', 'Compromiso', 'Excelencia'],
  },
  cta: {
    eyebrow: 'Hablemos',
    title: 'El siguiente paso para fortalecer tu organización comienza aquí.',
    text: 'Conversemos sobre tus necesidades y descubre cómo podemos ayudarte.',
    button: 'Solicitar información',
  },
  location: {
    eyebrow: 'Ubicación',
    title: 'Visítanos en Xalapa',
    text: 'Estamos disponibles para atenderte. Encuentra nuestra ubicación y conoce cómo llegar a nuestras oficinas.',
    addressLabel: 'Dirección',
    google: 'Abrir en Google Maps',
    directions: 'Cómo llegar',
    apple: 'Abrir en Apple Maps',
    newTab: '(se abre en una pestaña nueva)',
    loading: 'Cargando mapa…',
    mapCard: 'Nuestra oficina',
    interact: 'Clic para explorar el mapa',
    googleTitle: 'Mapa de Google con la dirección de ACO Consultores',
  },
  contact: {
    eyebrow: 'Contacto',
    title: 'Estamos listos para escucharte.',
    text: 'Cuéntanos sobre tu organización y tus necesidades. Nuestro equipo podrá conocer tu solicitud y dar seguimiento.',
    address: 'Dirección',
    phone: 'Teléfono',
    email: 'Correo electrónico',
    openMaps: '(abrir en Google Maps, pestaña nueva)',
    pending: 'Por confirmar',
    noscript: 'El formulario requiere JavaScript para validar en el momento; también puedes enviarlo y verás el resultado en otra página.',
  },
  form: {
    required: 'Los campos marcados con',
    requiredEnd: 'son obligatorios.',
    asterisk: 'asterisco',
    name: 'Nombre completo',
    company: 'Empresa u organización',
    optional: '(opcional)',
    email: 'Correo electrónico',
    phone: 'Teléfono',
    service: 'Servicio de interés',
    choose: 'Selecciona una opción',
    message: 'Mensaje',
    honeypot: 'No llenar este campo',
    consent: 'Al enviar aceptas el',
    privacy: 'aviso de privacidad',
    submit: 'Enviar solicitud',
    sending: 'Enviando…',
    successTitle: 'Gracias, recibimos tu solicitud.',
    successText: 'Tu mensaje fue enviado correctamente. Revisaremos tu solicitud y daremos seguimiento a través de los datos que nos compartiste.',
    again: 'Enviar otra solicitud',
    network: 'No hay conexión con el servidor. Verifica tu conexión e inténtalo de nuevo.',
    generic: 'Revisa los campos marcados e inténtalo de nuevo.',
  },
  footer: {
    text: 'Consultoría y acompañamiento empresarial en Xalapa, Veracruz, para organizaciones que buscan fortalecer su gestión.',
    nav: 'Navegación',
    navLabel: 'Pie de página',
    services: 'Servicios',
    contact: 'Contacto',
    rights: 'Todos los derechos reservados.',
    privacy: 'Aviso de privacidad',
    provisional: 'Identidad gráfica provisional',
    mapsTab: '(Google Maps, pestaña nueva)',
    newTab: '(pestaña nueva)',
  },
  whatsapp: {
    tip: 'Escríbenos por WhatsApp',
    tipPending: 'WhatsApp (número por confirmar)',
    newTab: 'se abre en una pestaña nueva',
    message: 'Hola, me gustaría obtener información sobre los servicios de ACO Consultores.',
  },
  ui: {
    backToTop: 'Volver arriba',
    progress: 'Progreso de lectura',
  },
  a11y: {
    open: 'Opciones de accesibilidad',
    title: 'Accesibilidad',
    close: 'Cerrar',
    textSize: 'Tamaño del texto',
    smaller: 'Reducir texto',
    larger: 'Aumentar texto',
    contrast: 'Alto contraste',
    motion: 'Reducir animaciones',
    links: 'Subrayar enlaces',
    spacing: 'Espaciado de lectura',
    reset: 'Restablecer',
    saved: 'Tus preferencias se guardan en este dispositivo.',
  },
  privacy: {
    title: 'Aviso de privacidad',
    description: 'Aviso de privacidad simplificado de ACO Consultores.',
    eyebrow: 'Legal',
    draft: 'Borrador pendiente de revisión jurídica y de confirmación del responsable del tratamiento.',
  },
  notFound: {
    title: 'Página no encontrada',
    heading: 'No encontramos la página que buscas.',
    text: 'Es posible que la dirección haya cambiado o que el enlace sea incorrecto.',
    home: 'Volver al inicio',
  },
  request: {
    title: 'Solicitud de información',
    okEyebrow: 'Solicitud enviada',
    okTitle: 'Gracias, recibimos tu solicitud.',
    okText: 'Revisaremos tu mensaje y daremos seguimiento a través de los datos que nos compartiste.',
    invalidEyebrow: 'Revisa tus datos',
    invalidTitle: 'Faltan datos o alguno no es válido.',
    invalidText: 'Vuelve al formulario y verifica nombre, correo, teléfono de 10 dígitos, servicio y mensaje.',
    errorEyebrow: 'No se pudo enviar',
    errorTitle: 'No pudimos enviar tu solicitud.',
    errorText: 'Inténtalo de nuevo en unos minutos.',
    back: 'Volver al formulario',
  },
};

export type Dict = typeof es;

const en: Dict = {
  meta: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    homeTitle: 'ACO Consultores | Business Consulting in Xalapa, Veracruz',
    description:
      'ACO Consultores provides business consulting and advisory support in Xalapa, Veracruz, Mexico: analysis, planning and strategic solutions for organizations ready to move forward.',
    skip: 'Skip to content',
  },
  review: {
    strong: 'Preview version for review.',
    text: 'Services, institutional copy and marked contact details are pending confirmation by ACO Consultores.',
  },
  nav: {
    inicio: 'Home',
    nosotros: 'About',
    servicios: 'Services',
    metodologia: 'Approach',
    ubicacion: 'Location',
    contacto: 'Contact',
  },
  header: {
    cta: 'Request a consultation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNav: 'Main',
    mobileNav: 'Mobile menu',
    home: 'ACO Consultores — Home',
    language: 'Language',
    switchTo: 'Leer en español',
  },
  hero: {
    eyebrow: 'Business consulting',
    lines: ['We turn business', 'challenges into', '§opportunities§ for growth.'],
    lead: 'At ACO Consultores we help organizations grow through strategic solutions, analysis and professional guidance.',
    primary: 'Explore our services',
    secondary: 'Contact us',
    panelTags: ['Analysis', 'Planning', 'Strategy'],
    panelCaption: 'Clarity to decide, structure to move forward.',
    scroll: 'Discover',
  },
  about: {
    eyebrow: 'Introduction',
    title: 'Strategic solutions for organizations ready to §move forward.§',
    text: 'ACO Consultores is a firm focused on providing guidance and solutions for businesses. Its online presence aims to bring its services closer to organizations that need to strengthen their management, improve their processes and make decisions with greater clarity.',
    link: 'See service areas',
    eyebrow2: 'About us',
    title2: 'Experience, analysis and business vision.',
    text2:
      'We believe every organization faces its own challenges. That is why analysis, planning and a clear understanding of its goals are essential to building solutions that create value.',
    figureTag: 'Analysis · Planning',
    pillars: [
      { title: 'Understand', text: 'Listen to the organization and understand its context before proposing.' },
      { title: 'Analyze', text: 'Review information, processes and resources with judgment and method.' },
      { title: 'Support', text: 'Build solutions together with the organization and see them through.' },
    ],
  },
  services: {
    eyebrow: 'Services',
    title: 'Areas of support to strengthen your organization.',
    intro: 'Every organization is different. These areas guide the first conversation to identify the kind of support yours needs.',
    draft: 'Proposed areas · pending validation',
    otherTitle: "Don't see what you need?",
    otherText: 'Tell us about your case and we will review it with you.',
    otherLink: 'Write to us',
    items: {
      'consultoria-empresarial': { title: 'Business consulting', description: 'Support to analyze organizational needs and define opportunities for improvement.' },
      'administracion-gestion': { title: 'Administration & management', description: 'Guidance to strengthen how the organization is structured and its resources are managed.' },
      'analisis-costos': { title: 'Cost analysis', description: 'Assessment of cost structures to support business decision-making.' },
      'planeacion-presupuestos': { title: 'Planning & budgeting', description: 'Help organizing objectives, resources and budgets.' },
      'organizacion-empresarial': { title: 'Organizational design', description: 'Analysis of organizational structures and opportunities for improvement.' },
      'optimizacion-procesos': { title: 'Process optimization', description: 'Identifying opportunities to improve procedures and operational efficiency.' },
      'asesoria-estrategica': { title: 'Strategic advisory', description: 'Support in evaluating alternatives and defining business objectives.' },
    },
    other: 'Other / not sure',
  },
  method: {
    eyebrow: 'Approach',
    title: 'A clear process, from start to finish.',
    intro: 'An orderly four-stage way of working, designed to move forward with information, agreements and follow-up.',
    draft: 'Proposed approach · pending validation by the firm',
    steps: [
      { title: 'Diagnosis', text: "Understand the organization's situation and needs." },
      { title: 'Analysis', text: 'Identify opportunities, areas for improvement and alternatives.' },
      { title: 'Strategy', text: 'Define actions and solutions aligned with the objectives.' },
      { title: 'Follow-up', text: 'Evaluate progress and give continuity to the agreed actions.' },
    ],
  },
  sectors: {
    eyebrow: 'Sectors & organizations',
    title: 'Designed for organizations facing real challenges.',
    intro: 'Our focus is on organizations that want to put their management in order, plan better and grow on solid foundations.',
    draft: 'Proposed categories · pending validation',
    items: [
      { title: 'Small and medium-sized businesses', text: 'Businesses looking to organize their management and grow on solid foundations.' },
      { title: 'Private organizations', text: 'Entities that need to review structures, processes and resources.' },
      { title: 'Startups', text: 'Early-stage ventures that need clarity to plan ahead.' },
      { title: 'Growing organizations', text: 'Teams facing new challenges of organization and control.' },
    ],
  },
  identity: {
    eyebrow: 'Philosophy',
    title: 'Mission, vision and values.',
    draft: 'Draft · pending approval by ACO Consultores',
    missionLabel: 'Mission',
    visionLabel: 'Vision',
    valuesLabel: 'Values',
    mission:
      'To contribute to the development and strengthening of organizations through consulting, analysis and professional guidance, aimed at improving their management and supporting decision-making.',
    vision: 'To be a consulting firm recognized for its professionalism, commitment and ability to add value to the development of organizations.',
    values: ['Professionalism', 'Responsibility', 'Trust', 'Integrity', 'Commitment', 'Excellence'],
  },
  cta: {
    eyebrow: "Let's talk",
    title: 'The next step to strengthen your organization starts here.',
    text: "Let's talk about your needs and discover how we can help.",
    button: 'Request information',
  },
  location: {
    eyebrow: 'Location',
    title: 'Visit us in Xalapa',
    text: 'We are available to assist you. Find our location and see how to get to our offices.',
    addressLabel: 'Address',
    google: 'Open in Google Maps',
    directions: 'Get directions',
    apple: 'Open in Apple Maps',
    newTab: '(opens in a new tab)',
    loading: 'Loading map…',
    mapCard: 'Our office',
    interact: 'Click to explore the map',
    googleTitle: 'Google map showing the address of ACO Consultores',
  },
  contact: {
    eyebrow: 'Contact',
    title: 'We are ready to listen.',
    text: 'Tell us about your organization and your needs. Our team will review your request and follow up.',
    address: 'Address',
    phone: 'Phone',
    email: 'Email',
    openMaps: '(open in Google Maps, new tab)',
    pending: 'To be confirmed',
    noscript: 'The form needs JavaScript for instant validation; you can still submit it and see the result on another page.',
  },
  form: {
    required: 'Fields marked with',
    requiredEnd: 'are required.',
    asterisk: 'asterisk',
    name: 'Full name',
    company: 'Company or organization',
    optional: '(optional)',
    email: 'Email',
    phone: 'Phone',
    service: 'Service of interest',
    choose: 'Select an option',
    message: 'Message',
    honeypot: 'Do not fill in this field',
    consent: 'By submitting you accept the',
    privacy: 'privacy notice',
    submit: 'Send request',
    sending: 'Sending…',
    successTitle: 'Thank you, we received your request.',
    successText: 'Your message was sent successfully. We will review your request and follow up using the details you provided.',
    again: 'Send another request',
    network: 'Could not reach the server. Check your connection and try again.',
    generic: 'Please review the highlighted fields and try again.',
  },
  footer: {
    text: 'Business consulting and advisory support in Xalapa, Veracruz, for organizations that want to strengthen their management.',
    nav: 'Navigation',
    navLabel: 'Footer',
    services: 'Services',
    contact: 'Contact',
    rights: 'All rights reserved.',
    privacy: 'Privacy notice',
    provisional: 'Provisional visual identity',
    mapsTab: '(Google Maps, new tab)',
    newTab: '(new tab)',
  },
  whatsapp: {
    tip: 'Message us on WhatsApp',
    tipPending: 'WhatsApp (number to be confirmed)',
    newTab: 'opens in a new tab',
    message: "Hello, I'd like to learn more about ACO Consultores' services.",
  },
  ui: {
    backToTop: 'Back to top',
    progress: 'Reading progress',
  },
  a11y: {
    open: 'Accessibility options',
    title: 'Accessibility',
    close: 'Close',
    textSize: 'Text size',
    smaller: 'Decrease text size',
    larger: 'Increase text size',
    contrast: 'High contrast',
    motion: 'Reduce motion',
    links: 'Underline links',
    spacing: 'Reading spacing',
    reset: 'Reset',
    saved: 'Your preferences are saved on this device.',
  },
  privacy: {
    title: 'Privacy notice',
    description: 'Simplified privacy notice of ACO Consultores.',
    eyebrow: 'Legal',
    draft: 'Draft pending legal review and confirmation of the data controller.',
  },
  notFound: {
    title: 'Page not found',
    heading: "We couldn't find the page you're looking for.",
    text: 'The address may have changed or the link may be incorrect.',
    home: 'Back to home',
  },
  request: {
    title: 'Information request',
    okEyebrow: 'Request sent',
    okTitle: 'Thank you, we received your request.',
    okText: 'We will review your message and follow up using the details you provided.',
    invalidEyebrow: 'Check your details',
    invalidTitle: 'Some details are missing or invalid.',
    invalidText: 'Go back to the form and check your name, email, 10-digit phone number, service and message.',
    errorEyebrow: 'Could not send',
    errorTitle: 'We could not send your request.',
    errorText: 'Please try again in a few minutes.',
    back: 'Back to the form',
  },
};

export const ui: Record<Lang, Dict> = { es, en };

export function getLang(locale: string | undefined): Lang {
  return locale === 'en' ? 'en' : 'es';
}

export const useT = (locale: string | undefined) => ui[getLang(locale)];

/** Todas las opciones válidas del campo «Servicio» en ambos idiomas (validación del servidor). */
export const allServiceOptions = (Object.keys(ui) as Lang[]).flatMap((l) => serviceOptions(l));
export function serviceOptions(lang: Lang): string[] {
  const d = ui[lang].services;
  return [...Object.values(d.items).map((i) => i.title), d.other];
}

/** Convierte «§texto§» en <em>texto</em> (énfasis editorial en títulos). */
export const emphasize = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!).replace(/§(.+?)§/g, '<em class="italic">$1</em>');
