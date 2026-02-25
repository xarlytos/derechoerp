import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Clock, FileCheck, MessageSquare, CreditCard, Palette, TrendingUp } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - portal-cliente page (lines 742-846)
const pageContent = {
  seo: {
    title: 'Portal del Cliente para Abogados | DerechGo',
    description: 'Ofrece a tus clientes acceso seguro al estado de sus expedientes, documentos compartidos y mensajería directa. Reduce llamadas y genera confianza. Prueba gratis.',
    keywords: 'portal cliente abogados, extranet clientes despacho, acceso clientes abogados, portal seguro abogados',
    canonical: 'https://www.derechgo.com/portal-cliente-abogados/',
    ogImage: '/images/og-portal-cliente.jpg'
  },
  hero: {
    h1: 'Portal del Cliente para Abogados — Transparencia que Genera Confianza',
    subtitle: 'Tus clientes quieren saber cómo va su caso sin tener que llamarte. DerechGo les da acceso seguro al estado de su expediente, documentos compartidos y mensajería directa contigo. Menos llamadas, más confianza.',
    cta: { text: 'Mejora la experiencia de tus clientes →', url: '/register/' }
  },
  problema: {
    h2: 'El problema: el cliente siempre quiere saber más',
    paragraphs: [
      'La queja más frecuente de los clientes de despachos de abogados no es el precio ni el resultado del caso. Es la falta de información. El cliente contrata un abogado, le entrega su documentación y a partir de ese momento entra en una zona oscura donde no sabe qué está pasando con su caso. Pasan días, semanas. El cliente llama al despacho, pero el abogado está en una reunión, en el juzgado o simplemente atendiendo otro asunto. Le devuelve la llamada cuando puede, pero el cliente ya está frustrado.',
      'Esta dinámica genera un círculo vicioso: el cliente llama más, el abogado pierde tiempo atendiendo llamadas que interrumpen su trabajo productivo, y la relación profesional se resiente. Según estudios del sector, los despachos de abogados dedican entre un 15% y un 20% de su tiempo a responder consultas de clientes sobre el estado de sus casos. Tiempo que podría eliminarse casi por completo con un portal del cliente adecuado.'
    ]
  },
  features: [
    { 
      h3: 'Acceso 24/7 al estado del expediente', 
      description: 'El cliente entra a su portal con su email y contraseña, y ve inmediatamente en qué fase está su caso: el estado actual del procedimiento, las últimas actuaciones realizadas (con fecha y descripción), los próximos pasos previstos y los plazos relevantes. La información que el cliente ve es la que tú decides compartir: puedes configurar qué actuaciones son visibles para el cliente y cuáles son internas del despacho. El acceso está disponible las 24 horas, los 7 días de la semana, desde cualquier dispositivo.' 
    },
    { 
      h3: 'Documentación compartida de forma segura', 
      description: 'Comparte documentos con tu cliente desde el expediente con un clic. Sentencias, escritos presentados, resoluciones, informes periciales o cualquier documento que el cliente necesite consultar aparecen automáticamente en su portal. A su vez, el cliente puede subir documentos que tú le solicites: copia del DNI, contratos originales, pruebas documentales, facturas. Todo queda asociado al expediente correspondiente y organizado cronológicamente. Se acabaron los emails con adjuntos que se pierden o los WhatsApps con fotos de documentos.' 
    },
    { 
      h3: 'Mensajería segura y cifrada', 
      description: 'Canal de comunicación directo entre abogado y cliente, integrado en el portal y cifrado de extremo a extremo. El historial completo de la conversación queda vinculado al expediente, de modo que cualquier miembro del equipo que acceda al caso puede ver qué se ha hablado con el cliente. Las notificaciones de nuevos mensajes llegan por email al destinatario. Es mucho más profesional y seguro que comunicarse por WhatsApp o email personal, y cumple con las exigencias de confidencialidad del secreto profesional.' 
    },
    { 
      h3: 'Facturas y pagos online', 
      description: 'El cliente ve sus facturas directamente en su portal: emitidas, pendientes, pagadas e histórico completo. Puede descargar cualquier factura en PDF y, si tienes activada la integración con Stripe, puede pagar directamente con tarjeta de crédito desde el enlace de la factura. Resultado: cobras antes, el cliente paga cómodamente y tú no necesitas hacer seguimiento manual de cobros.' 
    },
    { 
      h3: 'Personalizado con la marca de tu despacho', 
      description: 'El portal del cliente lleva tu logo, tus colores corporativos y la URL de tu despacho. Tus clientes ven una experiencia profesional con tu marca, no la de DerechGo. Es una extensión digital de tu despacho que transmite modernidad y profesionalidad. Si tienes un despacho con identidad visual definida, el portal se integra visualmente con ella.' 
    }
  ],
  metricas: {
    h2: 'Resultados medibles',
    intro: 'Los despachos que activan el portal del cliente de DerechGo reportan resultados inmediatos:',
    items: [
      { 
        value: '70%', 
        label: 'menos llamadas de clientes', 
        description: 'Preguntando por el estado de su caso. Eso se traduce en horas semanales liberadas que puedes dedicar a trabajo productivo.' 
      },
      { 
        value: '↑', 
        label: 'satisfacción del cliente', 
        description: 'Los índices de satisfacción mejoran significativamente. Los clientes valoran la transparencia y el acceso inmediato a la información de su caso. Un cliente informado es un cliente que confía en su abogado.' 
      }
    ]
  },
  cta: {
    h2: 'Activa el portal del cliente en tu despacho',
    text: 'Disponible en los planes Professional y Enterprise. Configura el portal con tu marca en menos de 10 minutos.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function PortalClientePage() {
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
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-theme-secondary to-theme-primary" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">{pageContent.hero.subtitle}</p>
              <motion.a href={pageContent.hero.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-blue-500 text-white font-semibold text-lg rounded-xl hover:bg-blue-600 transition-colors shadow-lg">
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
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">Funcionalidades del portal del cliente</h2>
            </motion.div>

            <div className="space-y-8">
              {pageContent.features.map((feature, index) => {
                const icons = [Clock, FileCheck, MessageSquare, CreditCard, Palette];
                const Icon = icons[index];
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-theme-card rounded-xl p-8 border border-theme/50">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-blue-500" />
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

        {/* Metrics Section */}
        <section className="py-20 bg-gradient-to-br from-blue-500/5 to-theme-secondary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.metricas.h2}</h2>
              <p className="text-lg text-theme-secondary">{pageContent.metricas.intro}</p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {pageContent.metricas.items.map((item, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-theme-card rounded-2xl p-8 text-center shadow-lg">
                  <div className="text-5xl font-bold text-blue-500 mb-4">{item.value}</div>
                  <div className="text-xl font-semibold text-theme-primary mb-3">{item.label}</div>
                  <div className="text-theme-secondary">{item.description}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-blue-500/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">{pageContent.cta.h2}</h2>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.cta.text}</p>
              <motion.a href={pageContent.cta.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-blue-500 text-white font-semibold text-lg rounded-xl hover:bg-blue-600 transition-colors shadow-lg">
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
