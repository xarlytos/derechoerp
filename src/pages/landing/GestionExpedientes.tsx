import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Folder, Search, FileText, History, ClipboardList, Settings, Quote } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - gestion-expedientes page (lines 378-493)
const pageContent = {
  seo: {
    title: 'Gestión de Expedientes para Abogados | DerechGo',
    description: 'Organiza todos los expedientes de tu despacho en un solo lugar. Búsqueda instantánea, documentos adjuntos, historial completo y estados personalizables. Prueba gratis.',
    keywords: 'gestión expedientes abogados, organización expedientes judiciales, archivo casos abogados, programa gestión expedientes judiciales',
    canonical: 'https://www.derechgo.com/gestion-expedientes-abogados/',
    ogImage: '/images/og-expedientes.jpg'
  },
  hero: {
    h1: 'Gestión de Expedientes para Abogados — Todo Centralizado y Organizado',
    subtitle: 'Deja de buscar información dispersa en carpetas, emails y notas. DerechGo centraliza todos tus expedientes judiciales en una plataforma segura con búsqueda instantánea, historial completo de actuaciones y acceso desde cualquier dispositivo. Cada expediente es un espacio de trabajo completo donde vive toda la información de tu caso.',
    cta: {
      text: 'Prueba la gestión de expedientes →',
      url: '/register/'
    }
  },
  problem: {
    h2: 'El problema: información dispersa, tiempo perdido',
    paragraphs: [
      'Conocemos la situación porque la hemos vivido. Expedientes repartidos entre carpetas físicas en la estantería del despacho, PDFs descargados en el escritorio del ordenador, emails con adjuntos importantes enterrados en la bandeja de entrada, notas manuscritas en post-its y hojas de cálculo de Excel que intentan poner orden en el caos.',
      'Cada vez que necesitas la información de un caso, pierdes minutos buscando. A veces son 5 minutos, a veces 15. Con 30 expedientes activos, esos minutos se convierten en horas semanales desperdiciadas. Y si un compañero del despacho trabaja en el mismo expediente, la duplicación de esfuerzo es inevitable: cada uno tiene su propia versión de los documentos, sus propias notas, su propia idea de en qué estado está el caso.',
      'El resultado es previsible: información desactualizada, documentos que no aparecen cuando los necesitas, plazos que se pierden porque nadie tenía claro quién era el responsable, y clientes que llaman para preguntar cómo va su caso y no sabes qué decirles hasta que rebuscas entre tus archivos.'
    ]
  },
  solution: {
    h2: 'La solución: cada expediente, un espacio de trabajo completo',
    paragraphs: [
      'DerechGo organiza cada expediente judicial como un espacio de trabajo centralizado donde convive toda la información del caso. No es simplemente una carpeta digital: es un sistema inteligente que conecta documentos, actuaciones, plazos, facturas, comunicaciones con el cliente y notas internas en un solo lugar accesible con 2 clics.',
      'Cuando abres un expediente en DerechGo, ves todo lo que necesitas de un vistazo: el estado actual del caso, las últimas actuaciones, los plazos próximos, los documentos adjuntos más recientes y las comunicaciones pendientes con el cliente. No necesitas buscar en ningún otro sitio.'
    ]
  },
  features: {
    h2: 'Funcionalidades de gestión de expedientes en detalle',
    items: [
      {
        h3: 'Organización por carpetas inteligentes',
        description: 'Estructura tus expedientes exactamente como necesites. Organiza por área de práctica (civil, penal, laboral, mercantil, administrativo), por estado procesal (en trámite, pendiente resolución, apelación, archivado), por abogado responsable o por cliente. Crea campos personalizados para capturar la información específica de cada tipo de caso: número de juzgado, tipo de procedimiento, cuantía, fecha de presentación de demanda, parte contraria y sus datos de contacto. DerechGo se adapta a tu forma de trabajar, no al revés.'
      },
      {
        h3: 'Búsqueda avanzada en todo el despacho',
        description: 'Encuentra cualquier expediente en menos de 3 segundos. La búsqueda avanzada de DerechGo busca simultáneamente en el nombre del cliente, el número de caso, el tipo de procedimiento, las fechas relevantes, las notas internas e incluso dentro del contenido de los documentos adjuntos (gracias a la indexación de texto completo con OCR integrado). Puedes combinar múltiples criterios de búsqueda: por ejemplo, todos los expedientes de derecho laboral del cliente X que estén en estado de apelación.'
      },
      {
        h3: 'Documentos asociados con versionado automático',
        description: 'Adjunta escritos, sentencias, contratos, pruebas documentales, informes periciales y cualquier otro documento al expediente correspondiente. DerechGo mantiene un versionado automático: cada vez que modificas un documento, se guarda la versión anterior y puedes consultarla o recuperarla en cualquier momento. No vuelvas a perder un cambio importante ni a preguntarte cuál era la última versión del escrito de demanda. Arrastra y suelta documentos directamente desde tu escritorio o impórtalos desde Google Drive, OneDrive o Dropbox.'
      },
      {
        h3: 'Historial cronológico de actuaciones',
        description: 'Cada expediente mantiene un registro cronológico completo de todo lo que ha ocurrido: quién hizo qué, cuándo y con qué resultado. Desde la apertura del expediente hasta su archivo, pasando por cada actuación procesal, reunión con el cliente, llamada telefónica, envío de escrito y resolución judicial. La trazabilidad es total. Si un socio del despacho necesita retomar un caso que llevaba otro abogado, puede reconstruir toda la historia en minutos sin necesidad de preguntar a nadie.'
      },
      {
        h3: 'Notas internas y asignación de tareas',
        description: 'Añade notas internas al expediente que solo son visibles para el equipo del despacho (nunca para el cliente). Programa recordatorios para tareas pendientes: llamar al cliente, presentar un escrito, revisar una resolución. Asigna tareas a miembros específicos del equipo con fechas límite y prioridades. Las tareas pendientes aparecen en el dashboard de cada abogado, de modo que nadie pierde de vista lo que tiene que hacer.'
      },
      {
        h3: 'Estados personalizables y flujos de trabajo',
        description: 'Define los estados procesales que necesites para tu tipo de práctica. Un despacho penalista podría necesitar: Investigación, Instrucción, Juicio Oral, Sentencia, Recurso, Ejecutoria. Un despacho civilista: Demanda presentada, Contestación, Prueba, Vista, Sentencia, Apelación, Ejecución. Tú decides. Visualiza al instante en qué fase está cada caso con indicadores de color. Configura transiciones automáticas: cuando un expediente pasa a estado de Sentencia, que se cree automáticamente un recordatorio para revisar el plazo de recurso.'
      }
    ]
  },
  testimonial: {
    h2: 'Caso de uso real',
    quote: 'Antes de DerechGo teníamos 200 expedientes activos repartidos entre carpetas compartidas en el servidor del despacho y adjuntos de email. Encontrar un documento específico podía llevar 15 minutos, y a veces descubríamos que la versión que teníamos no era la última. Ahora cualquier abogado del despacho accede a la información completa de cualquier caso en 10 segundos. La búsqueda dentro de documentos es increíble: buscas un nombre o una fecha y aparece en qué expedientes y documentos se menciona.',
    author: 'Despacho con 6 abogados',
    location: 'Madrid',
    metric: '200 expedientes activos gestionados'
  },
  idealFor: {
    h2: '¿Para qué tipo de despacho es ideal?',
    paragraphs: [
      'La gestión de expedientes de DerechGo está incluida en todos los planes, desde el Starter de 29€/mes para abogados autónomos hasta el Enterprise para grandes bufetes. Si tienes más de 10 expedientes activos y te encuentras buscando información en más de un sitio, DerechGo va a ahorrarte horas cada semana. Si eres un despacho de varios abogados que necesitan colaborar en los mismos casos, la mejora es aún más drástica.'
    ]
  },
  cta: {
    h2: 'Organiza tus expedientes como un profesional',
    text: 'Prueba la gestión de expedientes de DerechGo gratis durante 30 días. Importa tus expedientes existentes en minutos.',
    button: {
      text: 'Empezar prueba gratis →',
      url: '/register/'
    },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function GestionExpedientesPage() {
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">
                {pageContent.hero.h1}
              </h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">
                {pageContent.hero.subtitle}
              </p>
              <motion.a
                href={pageContent.hero.cta.url}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg"
              >
                {pageContent.hero.cta.text}
                <ArrowRight className="w-5 h-5" />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">
                {pageContent.problem.h2}
              </h2>
              <div className="space-y-6">
                {pageContent.problem.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-lg text-theme-secondary leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Solution Section */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">
                {pageContent.solution.h2}
              </h2>
              <div className="space-y-6">
                {pageContent.solution.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-lg text-theme-secondary leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">
                {pageContent.features.h2}
              </h2>
            </motion.div>

            <div className="space-y-8">
              {pageContent.features.items.map((feature, index) => {
                const icons = [Settings, Search, FileText, History, ClipboardList, Folder];
                const Icon = icons[index];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-theme-secondary/30 rounded-xl p-8 border border-theme/50"
                  >
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-accent" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-theme-primary mb-3">
                          {feature.h3}
                        </h3>
                        <p className="text-theme-secondary leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Testimonial Section */}
        <section className="py-20 bg-gradient-to-br from-accent/5 to-theme-secondary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-12">
                {pageContent.testimonial.h2}
              </h2>
              
              <div className="relative bg-theme-card rounded-2xl p-8 md:p-12 shadow-xl">
                <Quote className="absolute top-6 left-6 w-12 h-12 text-accent/20" />
                
                <blockquote className="text-xl md:text-2xl text-theme-primary leading-relaxed mb-8 italic">
                  "{pageContent.testimonial.quote}"
                </blockquote>
                
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                  <div className="text-center md:text-left">
                    <p className="font-semibold text-theme-primary">{pageContent.testimonial.author}</p>
                    <p className="text-theme-secondary">{pageContent.testimonial.location}</p>
                  </div>
                  <div className="hidden md:block w-px h-10 bg-theme" />
                  
                  <p className="text-accent font-semibold">
                    {pageContent.testimonial.metric}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Ideal For Section */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">
                {pageContent.idealFor.h2}
              </h2>
              <div className="space-y-6">
                {pageContent.idealFor.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-lg text-theme-secondary leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-accent/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">
                {pageContent.cta.h2}
              </h2>
              
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">
                {pageContent.cta.text}
              </p>
              
              <motion.a
                href={pageContent.cta.button.url}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg"
              >
                {pageContent.cta.button.text}
                <ArrowRight className="w-5 h-5" />
              </motion.a>
              
              <p className="mt-6 text-sm text-theme-tertiary">
                {pageContent.cta.subtext}
              </p>
            </motion.div>
          </div>
        </section>
        
        <LandingFooter />
      </div>
    </>
  );
}
