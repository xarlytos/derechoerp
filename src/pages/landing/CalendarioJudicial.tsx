import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Bell, Calendar, Clock, Link2, Moon, Smartphone, Quote } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - calendario-judicial page (lines 642-741)
const pageContent = {
  seo: {
    title: 'Calendario Judicial y Control de Plazos Procesales | DerechGo',
    description: 'No pierdas nunca un plazo procesal. Calendario judicial inteligente con alertas automáticas, sincronización con Google Calendar y control de vistas. Prueba gratis.',
    keywords: 'calendario judicial abogados, control plazos procesales, calendario abogados automático, plazos judiciales software',
    canonical: 'https://www.derechgo.com/calendario-judicial-plazos/',
    ogImage: '/images/og-calendario.jpg'
  },
  hero: {
    h1: 'Calendario Judicial y Control de Plazos — No Pierdas Nunca una Fecha Crítica',
    subtitle: 'DerechGo unifica todos los plazos procesales, vistas, audiencias y citas de tu despacho en un calendario inteligente con alertas automáticas múltiples. Sincroniza con Google Calendar y Outlook, tiene en cuenta los días inhábiles judiciales de cada comunidad autónoma y te da la tranquilidad de que nunca más perderás una fecha crítica.',
    cta: { text: 'Nunca pierdas un plazo →', url: '/register/' }
  },
  problema: {
    h2: 'El coste real de perder un plazo procesal',
    paragraphs: [
      'Un plazo procesal perdido no es un simple retraso. Puede significar la pérdida definitiva del derecho de tu cliente a recurrir, la inadmisión de un escrito fundamental para el caso, una reclamación de responsabilidad profesional contra ti y tu seguro, y un daño irreparable a tu reputación como profesional. En el peor de los escenarios, un plazo perdido puede costarle a tu cliente la resolución favorable de su caso y a ti una demanda por negligencia profesional.',
      'Y sin embargo, muchos despachos de abogados en España siguen controlando plazos procesales con métodos que no ofrecen ninguna garantía: agendas de papel, post-its en el monitor, recordatorios manuales en Google Calendar que hay que configurar uno por uno, o simplemente la memoria del abogado responsable. Cuando el volumen de expedientes crece y hay varios abogados en el despacho, estos métodos se convierten en una bomba de relojería.'
    ]
  },
  features: [
    { 
      h3: 'Alertas automáticas multinivel', 
      description: 'Cada plazo en DerechGo tiene un sistema de alertas configurables en cascada: a 7 días del vencimiento (para planificar el trabajo), a 3 días (para priorizar la tarea), a 1 día (recordatorio urgente) y el mismo día del vencimiento (alerta final). Las alertas llegan por tres canales simultáneamente: email, notificación push en la app móvil y SMS para las más críticas. Puedes personalizar el esquema de alertas por tipo de plazo: quizás los plazos de prescripción merecen alertas desde 30 días antes, mientras que una cita con un cliente solo necesita recordatorio el día anterior.' 
    },
    { 
      h3: 'Vista unificada de todo el despacho', 
      description: 'El calendario de DerechGo muestra todos los plazos, vistas, audiencias y citas de todos los abogados del despacho en una sola vista. Puedes visualizarlo por día, semana o mes, y filtrar por abogado responsable, tipo de evento (plazo procesal, vista oral, reunión con cliente, cita administrativa), área de práctica o cliente específico. El socio director tiene visión completa de la agenda del despacho; cada abogado ve su propia agenda más las fechas críticas compartidas.' 
    },
    { 
      h3: 'Sincronización bidireccional con Google Calendar y Outlook', 
      description: 'Los plazos y eventos de DerechGo aparecen automáticamente en tu calendario personal (Google Calendar u Outlook) y viceversa. Si añades una reunión en Google Calendar, aparece en DerechGo. Si creas un plazo en DerechGo, aparece en tu móvil. La sincronización es bidireccional y en tiempo real, de modo que siempre tienes toda tu agenda en un solo lugar, uses el dispositivo que uses.' 
    },
    { 
      h3: 'Vinculación directa con expedientes', 
      description: 'Cada plazo en el calendario está vinculado a su expediente correspondiente. Con un solo clic sobre el plazo, accedes directamente a toda la documentación del caso: escritos presentados, resoluciones recibidas, notas internas y estado actual del procedimiento. No necesitas buscar el expediente manualmente: el calendario es una puerta de entrada directa a la información que necesitas para cumplir ese plazo.' 
    },
    { 
      h3: 'Calendario laboral judicial por comunidad autónoma', 
      description: 'DerechGo tiene preconfigurado el calendario de días inhábiles judiciales de cada comunidad autónoma de España, incluyendo festivos nacionales, autonómicos y locales, así como el mes de agosto (inhábil en la jurisdicción civil y contencioso-administrativa). Cuando calculas un plazo procesal, DerechGo descuenta automáticamente los días inhábiles según la jurisdicción y la comunidad autónoma del juzgado correspondiente. Nunca más tendrás que contar días hábiles manualmente consultando el calendario de la comunidad.' 
    },
    { 
      h3: 'App móvil con notificaciones', 
      description: 'Consulta el calendario y recibe alertas de plazos desde tu móvil, estés donde estés. La app móvil de DerechGo (iOS y Android) muestra tu agenda del día con los plazos ordenados por urgencia. Las notificaciones push te avisan de plazos próximos incluso cuando no tienes la app abierta. Ideal para abogados que se mueven entre juzgados, reuniones con clientes y el despacho.' 
    }
  ],
  testimonial: {
    h2: 'Caso de uso real',
    quote: 'Llevamos 150 expedientes activos entre 4 abogados. Antes de DerechGo, cada uno gestionaba sus plazos con Google Calendar y notas personales. Hubo dos incidentes en los que casi perdimos un plazo de apelación por falta de coordinación. Desde que usamos DerechGo, los plazos están centralizados, las alertas son automáticas y el socio director puede ver de un vistazo si hay algún plazo crítico próximo en todo el despacho. No hemos vuelto a tener un susto.',
    author: 'Despacho con 4 abogados',
    location: 'Barcelona',
    metric: '150 expedientes activos, 0 plazos perdidos'
  },
  cta: {
    h2: 'Controla todos los plazos de tu despacho',
    text: 'Prueba el calendario judicial de DerechGo gratis durante 30 días. La tranquilidad de saber que ningún plazo se escapa.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function CalendarioJudicialPage() {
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
        
        {/* Hero */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-theme-secondary to-theme-primary" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">{pageContent.hero.subtitle}</p>
              <motion.a href={pageContent.hero.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                {pageContent.hero.cta.text}<ArrowRight className="w-5 h-5" />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.problema.h2}</h2>
              <div className="space-y-6">
                {pageContent.problema.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">Cómo DerechGo protege cada plazo de tu despacho</h2>
            </motion.div>

            <div className="space-y-8">
              {pageContent.features.map((feature, index) => {
                const icons = [Bell, Calendar, Clock, Link2, Moon, Smartphone];
                const Icon = icons[index];
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-theme-card rounded-xl p-8 border border-theme/50">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-accent" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-theme-primary mb-3">{feature.h3}</h3>
                        <p className="text-theme-secondary leading-relaxed">{feature.description}</p>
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
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-12">{pageContent.testimonial.h2}</h2>
              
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
                  
                  <p className="text-accent font-semibold">{pageContent.testimonial.metric}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-accent/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">{pageContent.cta.h2}</h2>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.cta.text}</p>
              <motion.a href={pageContent.cta.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                {pageContent.cta.button.text}<ArrowRight className="w-5 h-5" />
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
