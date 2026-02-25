import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Folder, Receipt, Calendar, UserCircle, Cpu, Link, Clock, FileText, BarChart3, Smartphone, Check, X } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - pillar-page (lines 53-377)
const pageContent = {
  seo: {
    title: 'Software de Gestión para Abogados | DerechGo España',
    description: 'Descubre el mejor software de gestión para abogados en España. DerechGo incluye gestión de expedientes, facturación VeriFactu, IA legal y más. Desde 29€/mes sin permanencia.',
    keywords: 'software gestión abogados, ERP abogados España, programa gestión despacho abogados, software bufete abogados, software legal España',
    canonical: 'https://www.derechgo.com/software-gestion-abogados/',
    ogImage: '/images/og-pillar-page.jpg'
  },
  hero: {
    h1: 'Software de Gestión para Abogados — El Sistema Operativo Completo para tu Despacho',
    subtitle: 'DerechGo reúne todas las herramientas que necesita un despacho de abogados en una sola plataforma: expedientes, facturación, plazos, comunicación con clientes e inteligencia artificial. Diseñado por y para abogados en España.',
    ctaPrimary: {
      text: 'Prueba gratis 30 días →',
      url: '/register/'
    },
    ctaSecondary: {
      text: 'Ver demo en vivo',
      url: '/demo/'
    },
    badges: [
      '+500 despachos en España',
      '4.8★ valoración media',
      'Certificado ENS y RGPD'
    ]
  },
  queEs: {
    h2: '¿Qué es un software de gestión para abogados?',
    paragraphs: [
      'Un software de gestión para abogados es una plataforma tecnológica que centraliza y automatiza todas las operaciones administrativas de un despacho jurídico. Desde la organización de expedientes judiciales hasta la facturación electrónica, pasando por el control de plazos procesales, la comunicación con clientes y la gestión documental.',
      'A diferencia de herramientas genéricas como Excel, Google Drive o programas de facturación estándar, un software específico para despachos de abogados está diseñado para adaptarse a los flujos de trabajo legales, la normativa española vigente (VeriFactu, RGPD, Esquema Nacional de Seguridad) y las necesidades concretas de la práctica jurídica en España.',
      'El problema es claro: el 60% del tiempo de un abogado se consume en tareas administrativas. Buscar un expediente entre carpetas compartidas puede llevar 15 minutos. Generar una factura en Excel y adaptarla a VeriFactu requiere conocimientos técnicos que no deberían ser responsabilidad de un profesional del derecho. Y controlar plazos procesales con post-its o recordatorios manuales de Google Calendar es una ruleta rusa profesional.',
      'DerechGo nació para resolver exactamente este problema. Es el software de gestión para abogados más completo de España, con más de 25 funcionalidades integradas en una sola plataforma y con inteligencia artificial legal incluida en todos los planes. No necesitas 5 herramientas diferentes: necesitas una que haga todo.'
    ]
  },
  porQueNecesitas: {
    h2: '¿Por qué tu despacho necesita un software de gestión especializado?',
    paragraphs: [
      'La digitalización del sector legal en España ya no es opcional. La entrada en vigor de la normativa VeriFactu obliga a todos los profesionales, incluidos abogados y procuradores, a utilizar software de facturación certificado que envíe los datos de cada factura a la Agencia Tributaria de forma automática e inalterable. Si tu despacho sigue facturando con Excel o Word, estás incumpliendo la ley y expuesto a sanciones.',
      'Pero VeriFactu es solo la punta del iceberg. Un despacho de abogados moderno necesita gestionar decenas o cientos de expedientes simultáneamente, cada uno con sus propios plazos procesales, documentos, actuaciones y comunicaciones con clientes. Necesita facturar de forma flexible (por horas, por expediente o por presupuesto cerrado), controlar la rentabilidad por área de práctica, ofrecer transparencia a sus clientes sobre el estado de sus casos y aprovechar la inteligencia artificial para multiplicar la productividad.',
      'Sin un software especializado, todo esto se convierte en un caos de hojas de cálculo, carpetas compartidas, agendas de papel y programas desconectados entre sí. Con DerechGo, todo está conectado en un solo lugar.'
    ]
  },
  funcionalidadesPrincipales: {
    h2: 'Las 6 funcionalidades principales de DerechGo',
    intro: 'DerechGo sustituye 5 herramientas diferentes con una sola plataforma. Cada funcionalidad está pensada específicamente para la práctica legal en España y ha sido diseñada con la retroalimentación de más de 500 despachos.',
    items: [
      {
        icon: Folder,
        h3: 'Gestión de Expedientes',
        description: 'Organiza todos tus casos en un solo lugar. Cada expediente funciona como un espacio de trabajo completo donde vive toda la información del caso: documentos adjuntos, actuaciones procesales, notas internas, plazos vinculados, facturas asociadas y comunicaciones con el cliente. Búsqueda instantánea por cliente, tipo de caso o número de expediente. Campos personalizados para adaptarlo a tu forma de trabajar y estados procesales a medida.',
        link: { text: 'Saber más →', url: '/gestion-expedientes-abogados/' }
      },
      {
        icon: Receipt,
        h3: 'Facturación con VeriFactu',
        description: 'Cumple la normativa antifraude automáticamente. Genera facturas electrónicas en formato FACTURAe, envía a la AEAT y controla cobros y pagos. Facturación por horas, por expediente o presupuesto cerrado. Dashboard de facturación en tiempo real con facturas pendientes, vencidas y previsión de cobros. Gestión de provisiones de fondos y suplidos con tratamiento fiscal correcto. Informes fiscales automáticos para tu asesoría.',
        link: { text: 'Saber más →', url: '/facturacion-abogados-verifactu/' }
      },
      {
        icon: Calendar,
        h3: 'Calendario Judicial y Plazos',
        description: 'No vuelvas a perder un plazo procesal. Calendario inteligente con alertas automáticas en cascada (7 días, 3 días, 1 día, mismo día) por email, push y SMS. Sincronización bidireccional con Google Calendar y Outlook. Vista unificada de plazos de todo el despacho con filtros por abogado. Cada plazo vinculado a su expediente. Calendario laboral judicial por comunidad autónoma con días inhábiles preconfigurados.',
        link: { text: 'Saber más →', url: '/calendario-judicial-plazos/' }
      },
      {
        icon: UserCircle,
        h3: 'Portal del Cliente',
        description: 'Ofrece a tus clientes acceso seguro al estado de sus expedientes, documentos compartidos y mensajería directa. Transparencia que genera confianza y reduce llamadas al despacho. El portal lleva tu logo y colores: los clientes ven tu marca profesional, no la de DerechGo. Facturas y pagos online integrados. Disponible 24/7 desde cualquier dispositivo. Resultado: 70% menos llamadas de clientes preguntando por su caso.',
        link: { text: 'Saber más →', url: '/portal-cliente-abogados/' }
      },
      {
        icon: Cpu,
        h3: 'IA Legal Integrada',
        description: 'Redacta escritos con asistencia de IA, analiza contratos, busca jurisprudencia y resume sentencias en segundos. La inteligencia artificial legal que multiplica la productividad de tu despacho. Genera borradores de escritos procesales adaptados a la jurisdicción y tipo de procedimiento. Detecta cláusulas de riesgo en contratos. Búsqueda semántica de jurisprudencia por significado, no por palabras clave. Tus datos nunca salen de la infraestructura de DerechGo y la IA no se entrena con la información de tus clientes.',
        link: { text: 'Saber más →', url: '/ia-legal-abogados/' }
      },
      {
        icon: Link,
        h3: 'Integraciones',
        description: 'Conecta DerechGo con LexNET, Google Workspace, Microsoft 365, Dropbox y firma electrónica. Presenta escritos judiciales directamente desde la plataforma, descarga notificaciones de LexNET, sincroniza calendarios, comparte documentos, cobra por tarjeta con Stripe, firma electrónicamente con DocuSign, programa videollamadas con Zoom y permite a tus clientes reservar citas con Calendly. Todo sin salir de DerechGo.',
        link: { text: 'Ver todas →', url: '/integraciones/' }
      }
    ]
  },
  masFuncionalidades: {
    h2: 'Más funcionalidades incluidas en todos los planes',
    items: [
      {
        icon: Clock,
        h3: 'Control de tiempo y horas facturables',
        description: 'Registra el tiempo dedicado a cada expediente con un cronómetro integrado o introduce las horas manualmente. Asocia las horas a tareas específicas dentro del expediente y genera informes de productividad por abogado, área de práctica o cliente. Cuando llegue el momento de facturar, las horas se convierten automáticamente en líneas de factura con la tarifa configurada.'
      },
      {
        icon: FileText,
        h3: 'Gestión documental avanzada',
        description: 'Almacena, organiza y busca todos los documentos de tu despacho desde una plataforma centralizada. Versionado automático para no perder nunca un cambio. Plantillas de documentos personalizables con campos que se autocompletan con los datos del expediente y del cliente. Búsqueda por contenido dentro de documentos (OCR incluido para documentos escaneados).'
      },
      {
        icon: BarChart3,
        h3: 'Informes y analíticas del despacho',
        description: 'Dashboard ejecutivo con KPIs en tiempo real: facturación mensual, expedientes activos, plazos próximos, horas trabajadas y rentabilidad por área de práctica. Informes personalizables que puedes exportar en PDF o Excel para reuniones de socios o planificación estratégica. Visualiza tendencias, identifica áreas de mejora y toma decisiones basadas en datos reales, no en intuiciones.'
      },
      {
        icon: Smartphone,
        h3: 'App móvil (iOS y Android)',
        description: 'Accede a toda la información de tu despacho desde tu móvil. Consulta expedientes, recibe alertas de plazos, registra tiempo, revisa facturas y comunica con clientes estando donde estés. Ideal para abogados que se mueven entre juzgados, reuniones con clientes y el despacho.'
      }
    ]
  },
  comparison: {
    h2: '¿Por qué elegir DerechGo frente a otros programas de gestión para abogados?',
    intro: 'El mercado de software para abogados en España tiene varias opciones: MN Program (el veterano del sector), Kleos (de Wolters Kluwer), SuDespacho y Clio, entre otros. DerechGo se diferencia en varios aspectos fundamentales:',
    headers: ['Característica', 'DerechGo', 'MN Program', 'Kleos', 'SuDespacho', 'Clio'],
    rows: [
      ['Precio visible', 'Sí (29-99€) ✓', 'No publica', 'No publica', 'Sí', 'Sí (USD)'],
      ['IA Legal integrada', '✓', '✗', '✗', '✗', 'Limitada'],
      ['VeriFactu nativo', '✓', '✓', '✗', '✓', '✗'],
      ['Sin permanencia', '✓', '✗', '✗', '✓', '✓'],
      ['Portal cliente', '✓', '✓', '✓', '✗', '✓'],
      ['LexNET integrado', '✓', '✓', '✓', '✗', '✗'],
      ['Diseñado para España', '✓', '✓', 'Parcial', '✓', '✗']
    ],
    footer: 'DerechGo es el único software del mercado español que combina precios transparentes, IA legal real integrada en todos los planes, cumplimiento nativo con VeriFactu, integración con LexNET y ausencia total de permanencia. Todo en una interfaz moderna y fácil de usar.',
    footerLink: { text: 'Ver comparativas detalladas →', url: '/comparativas/' }
  },
  metrics: {
    h2: 'Resultados reales de despachos que usan DerechGo',
    intro: 'Los números hablan por sí solos. Los despachos que migran a DerechGo experimentan una transformación medible en su productividad y rentabilidad:',
    items: [
      { value: '60%', label: 'menos tiempo en administración', detail: 'Las automatizaciones de DerechGo (facturación con un clic, alertas de plazos, plantillas de documentos, portal del cliente) eliminan las tareas repetitivas que consumen tu jornada.' },
      { value: '3x', label: 'más productividad por abogado', detail: 'Al centralizar toda la información en un solo lugar y contar con IA como asistente, cada abogado dedica más tiempo a lo que realmente importa: sus clientes y sus casos.' },
      { value: '10h', label: 'ahorradas por semana', detail: 'Eso son más de 500 horas al año que puedes dedicar a captar nuevos clientes, mejorar tu servicio o simplemente irte a casa más temprano.' },
      { value: '500+', label: 'despachos en toda España', detail: 'Más de 500 despachos ya confían en DerechGo para gestionar su día a día, con una valoración media de 4,8 sobre 5.' }
    ]
  },
  pricing: {
    h2: 'Planes y precios',
    intro: 'DerechGo funciona por módulos contratables con tres planes adaptados al tamaño de tu despacho. Todos los planes incluyen soporte, actualizaciones y la IA Legal completa. Sin permanencia: cancela cuando quieras.',
    plans: [
      {
        name: 'Starter',
        price: '29€/mes',
        priceAnnual: '23€/mes',
        savings: 'Ahorra 72€',
        users: 'Hasta 3',
        storage: '10 GB',
        ideal: 'Abogados autónomos y despachos unipersonales',
        includes: 'Expedientes ilimitados, facturación VeriFactu, calendario judicial, control de tiempo, IA Legal, gestión documental',
        support: 'Email (24h respuesta)',
        popular: false
      },
      {
        name: 'Professional',
        price: '59€/mes',
        priceAnnual: '47€/mes',
        savings: 'Ahorra 144€',
        users: 'Hasta 8',
        storage: '50 GB',
        ideal: 'Despachos de 2 a 5 abogados',
        includes: 'Todo lo del Starter más portal del cliente, integración con LexNET e informes avanzados',
        support: 'Prioritario: chat + teléfono (4h respuesta)',
        popular: true
      },
      {
        name: 'Enterprise',
        price: '99€/mes',
        priceAnnual: '79€/mes',
        savings: 'Ahorra 240€',
        users: 'Ilimitados',
        storage: 'Ilimitado',
        ideal: 'Bufetes medianos y grandes',
        includes: 'Todo lo del Professional más multi-departamento, API completa, SSO, SLA garantizado y gestor de cuenta dedicado',
        support: 'Dedicado: gestor de cuenta (1h respuesta)',
        popular: false
      }
    ],
    guarantee: '30 días de garantía de satisfacción. Si no estás contento, te devolvemos el dinero sin preguntas.',
    link: { text: 'Ver comparativa completa de módulos →', url: '/precios/' }
  },
  cta: {
    h2: 'Prueba DerechGo gratis durante 30 días',
    text: 'Sin tarjeta de crédito. Configura tu despacho en 5 minutos. Migración gratuita desde Excel u otro software.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Configuración en 5 min · Sin tarjeta · Cancela cuando quieras'
  }
};

export default function PillarPage() {
  return (
    <>
      <Helmet>
        <title>{pageContent.seo.title}</title>
        <meta name="description" content={pageContent.seo.description} />
        <meta name="keywords" content={pageContent.seo.keywords} />
        <link rel="canonical" href={pageContent.seo.canonical} />
        <meta property="og:title" content={pageContent.seo.title} />
        <meta property="og:description" content={pageContent.seo.description} />
        <meta property="og:image" content={pageContent.seo.ogImage} />
        <meta name="robots" content="index, follow" />
      </Helmet>

      <div className="min-h-screen bg-theme-primary">
        <LandingNav />
        
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-theme-secondary to-theme-primary" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">
                {pageContent.hero.h1}
              </h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">
                {pageContent.hero.subtitle}
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                <motion.a href={pageContent.hero.ctaPrimary.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                  {pageContent.hero.ctaPrimary.text}
                </motion.a>
                <motion.a href={pageContent.hero.ctaSecondary.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-theme-tertiary text-theme-primary font-semibold text-lg rounded-xl hover:bg-theme-hover transition-colors border border-theme">
                  {pageContent.hero.ctaSecondary.text}
                </motion.a>
              </div>
              <div className="flex flex-wrap gap-4">
                {pageContent.hero.badges.map((badge, i) => (
                  <span key={i} className="px-4 py-2 bg-theme-tertiary rounded-full text-sm text-theme-secondary border border-theme">
                    {badge}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ¿Qué es? Section */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.queEs.h2}</h2>
              <div className="space-y-6">
                {pageContent.queEs.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ¿Por qué necesitas? Section */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.porQueNecesitas.h2}</h2>
              <div className="space-y-6">
                {pageContent.porQueNecesitas.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 6 Funcionalidades Principales */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.funcionalidadesPrincipales.h2}</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">{pageContent.funcionalidadesPrincipales.intro}</p>
            </motion.div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pageContent.funcionalidadesPrincipales.items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="p-6 rounded-xl bg-theme-secondary/30 border border-theme/50 hover:border-accent/30 hover:shadow-lg transition-all">
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="font-semibold text-theme-primary mb-2">{item.h3}</h3>
                    <p className="text-sm text-theme-secondary mb-4">{item.description}</p>
                    <a href={item.link.url} className="text-sm text-accent hover:text-accent/80 font-medium">{item.link.text}</a>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Más Funcionalidades */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.masFuncionalidades.h2}</h2>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {pageContent.masFuncionalidades.items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="p-6 rounded-xl bg-theme-card border border-theme/50">
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="font-semibold text-theme-primary mb-2">{item.h3}</h3>
                    <p className="text-sm text-theme-secondary">{item.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.comparison.h2}</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">{pageContent.comparison.intro}</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-theme-secondary/30 rounded-xl shadow-lg border border-theme overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-theme-secondary">
                      {pageContent.comparison.headers.map((header, index) => (
                        <th key={index} className={`px-4 py-4 font-semibold ${index === 0 ? 'text-left' : 'text-center'} ${index === 1 ? 'text-accent' : ''}`}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageContent.comparison.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-theme-card' : 'bg-theme-secondary/20'}>
                        <td className="px-4 py-4 text-theme-secondary font-medium">{row[0]}</td>
                        {row.slice(1).map((cell, colIndex) => (
                          <td key={colIndex} className={`px-4 py-4 text-center ${colIndex === 0 ? 'text-accent font-semibold' : 'text-theme-secondary'}`}>
                            {cell === '✓' ? <Check className="w-5 h-5 mx-auto text-green-500" /> : cell === '✗' ? <X className="w-5 h-5 mx-auto text-red-500" /> : cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-6 bg-theme-secondary/10 border-t border-theme">
                <p className="text-sm text-theme-secondary mb-3">{pageContent.comparison.footer}</p>
                <a href={pageContent.comparison.footerLink.url} className="text-accent hover:text-accent/80 font-medium text-sm">{pageContent.comparison.footerLink.text}</a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Metrics Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.metrics.h2}</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">{pageContent.metrics.intro}</p>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {pageContent.metrics.items.map((metric, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-theme-card p-8 rounded-xl border border-theme">
                  <div className="text-4xl font-bold text-accent mb-2">{metric.value}</div>
                  <div className="font-semibold text-theme-primary mb-2">{metric.label}</div>
                  <p className="text-sm text-theme-secondary">{metric.detail}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.pricing.h2}</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">{pageContent.pricing.intro}</p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {pageContent.pricing.plans.map((plan, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className={`rounded-2xl p-8 ${plan.popular ? 'bg-theme-secondary text-theme-primary ring-4 ring-accent/20' : 'bg-theme-secondary/30 border border-theme'}`}>
                  {plan.popular && <div className="inline-block px-3 py-1 bg-accent text-white rounded-full text-sm font-medium mb-4">Más popular</div>}
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-sm text-theme-secondary mb-4">{plan.ideal}</p>
                  <div className="text-4xl font-bold mb-1">{plan.price}</div>
                  <div className="text-sm text-theme-secondary mb-4">{plan.priceAnnual} si pagas anualmente · {plan.savings}</div>
                  <div className="space-y-2 mb-6 text-sm">
                    <div className="flex justify-between"><span className="text-theme-secondary">Usuarios:</span><span>{plan.users}</span></div>
                    <div className="flex justify-between"><span className="text-theme-secondary">Almacenamiento:</span><span>{plan.storage}</span></div>
                  </div>
                  <div className="p-3 bg-theme-tertiary/50 rounded-lg text-sm mb-6">
                    <span className="text-theme-tertiary">Incluye: </span><span className="text-theme-secondary">{plan.includes}</span>
                  </div>
                  <div className="p-3 bg-theme-tertiary/50 rounded-lg text-sm mb-6">
                    <span className="text-theme-tertiary">Soporte: </span><span className="text-theme-secondary">{plan.support}</span>
                  </div>
                  <button className={`w-full py-3 rounded-xl font-semibold transition-colors ${plan.popular ? 'bg-accent text-white hover:bg-accent/90' : 'bg-theme-tertiary text-theme-primary hover:bg-theme-hover'}`}>
                    Empezar prueba
                  </button>
                </motion.div>
              ))}
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-12 text-center">
              <p className="text-sm text-theme-secondary mb-4">{pageContent.pricing.guarantee}</p>
              <a href={pageContent.pricing.link.url} className="text-accent hover:text-accent/80 font-medium">{pageContent.pricing.link.text}</a>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20 bg-gradient-to-br from-accent/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">{pageContent.cta.h2}</h2>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.cta.text}</p>
              <motion.a href={pageContent.cta.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                {pageContent.cta.button.text}
              </motion.a>
              <p className="mt-6 text-sm text-theme-tertiary">{pageContent.cta.subtext}</p>
            </motion.div>
          </div>
        </section>
        
        <LandingFooter />
      </div>
    </>
  );
}
