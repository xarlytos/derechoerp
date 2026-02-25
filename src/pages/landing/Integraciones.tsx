import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Zap, CheckCircle, Star, Sparkles, Link2, Cloud, FileText, CreditCard, Video, Calendar, Database, Code } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - integraciones page (lines 946-1089)
const pageContent = {
  seo: {
    title: 'Integraciones de DerechGo | LexNET, Google, Microsoft y más',
    description: 'Conecta DerechGo con LexNET, Google Workspace, Microsoft 365, Dropbox y más. Presenta escritos, sincroniza calendarios y firma documentos sin salir de la plataforma.',
    keywords: 'software abogados LexNET integrado, integraciones software abogados',
    canonical: 'https://www.derechgo.com/integraciones/',
    ogImage: '/images/og-integraciones.jpg'
  },
  hero: {
    h1: 'Integraciones — Conecta DerechGo con tus Herramientas Favoritas',
    subtitle: 'DerechGo no te obliga a abandonar las herramientas que ya usas. Se integra con ellas para que todo funcione desde un solo lugar. Presenta escritos en LexNET, sincroniza tu Gmail y Google Calendar, almacena documentos en Dropbox, firma con DocuSign y cobra con Stripe. Sin cambiar de pestaña, sin duplicar trabajo.',
    cta: { text: 'Ver todas las integraciones →', url: '/register/' }
  },
  integraciones: [
    {
      name: 'LexNET',
      h3: 'Integración con LexNET',
      description: 'Presenta escritos judiciales directamente desde DerechGo sin necesidad de abrir LexNET en otra ventana. Descarga notificaciones judiciales automáticamente y vincúlalas al expediente correspondiente. Consulta el estado de tus procedimientos judiciales desde el dashboard de DerechGo. Los escritos presentados y las notificaciones recibidas quedan registradas automáticamente en el historial del expediente. Disponible en los planes Professional y Enterprise.',
      plans: ['Professional', 'Enterprise'],
      icon: Link2,
      destacado: true
    },
    {
      name: 'Google Workspace',
      h3: 'Google Workspace',
      description: 'Sincroniza Gmail para que los emails relevantes se vinculen a los expedientes correspondientes. Google Calendar se sincroniza bidireccionalmente con el calendario judicial de DerechGo. Google Drive funciona como almacenamiento complementario: accede a documentos de Drive directamente desde el expediente.',
      plans: ['Starter', 'Professional', 'Enterprise'],
      icon: Cloud
    },
    {
      name: 'Microsoft 365',
      h3: 'Microsoft 365',
      description: 'Outlook integrado con el calendario y las comunicaciones de DerechGo. OneDrive como almacenamiento complementario accesible desde la plataforma. Teams integrado para videollamadas con clientes programables desde el expediente.',
      plans: ['Starter', 'Professional', 'Enterprise'],
      icon: Cloud
    },
    {
      name: 'DocuSign',
      h3: 'Firma electrónica con DocuSign',
      description: 'Envía documentos a firmar electrónicamente desde el expediente. El cliente recibe el documento, lo firma desde su móvil o su ordenador, y el documento firmado se archiva automáticamente en el expediente. Cumple con la normativa eIDAS de firma electrónica avanzada en la Unión Europea.',
      plans: ['Professional', 'Enterprise'],
      icon: FileText
    },
    {
      name: 'Stripe',
      h3: 'Cobros con Stripe',
      description: 'Permite a tus clientes pagar las facturas directamente con tarjeta de crédito desde el enlace de la factura o desde el portal del cliente. Los pagos se concilian automáticamente con las facturas correspondientes en DerechGo. Seguridad PCI-DSS nivel 1 garantizada por Stripe.',
      plans: ['Starter', 'Professional', 'Enterprise'],
      icon: CreditCard
    },
    {
      name: 'Dropbox',
      h3: 'Dropbox',
      description: 'Almacena y accede a documentos de tus expedientes directamente desde Dropbox. Si tu despacho ya tiene su documentación organizada en Dropbox, no necesitas migrarla: DerechGo se conecta directamente y los documentos aparecen en el expediente correspondiente.',
      plans: ['Starter', 'Professional', 'Enterprise'],
      icon: Cloud
    },
    {
      name: 'Zoom',
      h3: 'Zoom',
      description: 'Programa videollamadas con clientes desde el expediente y lanza la llamada con un clic a través de Zoom. Las reuniones quedan registradas en el historial del expediente.',
      plans: ['Professional', 'Enterprise'],
      icon: Video
    },
    {
      name: 'Calendly',
      h3: 'Calendly',
      description: 'Conecta Calendly para que tus clientes puedan reservar citas disponibles en tu agenda, que aparecen automáticamente en tu calendario judicial de DerechGo.',
      plans: ['Professional', 'Enterprise'],
      icon: Calendar
    },
    {
      name: 'API RESTful',
      h3: 'API para integraciones personalizadas',
      description: 'El plan Enterprise incluye acceso completo a la API de DerechGo. Conecta DerechGo con tu CRM, tu sistema de contabilidad, tu intranet o cualquier otra herramienta de tu despacho. Documentación completa de la API, webhooks para eventos en tiempo real y soporte técnico dedicado para la integración.',
      plans: ['Enterprise'],
      icon: Code
    }
  ],
  cta: {
    h2: 'Conecta todas tus herramientas con DerechGo',
    text: 'Las integraciones están disponibles según tu plan. Consulta la página de precios para ver qué incluye cada uno.',
    button: { text: 'Ver precios y planes →', url: '/precios/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  },
  faqs: {
    h2: 'Preguntas frecuentes sobre integraciones',
    items: [
      { 
        question: '¿Las integraciones tienen coste adicional?', 
        answer: 'No. La integración con LexNET y las integraciones básicas (Google Workspace, Microsoft 365, Dropbox) están incluidas sin coste adicional en todos los planes. Algunas integraciones avanzadas como DocuSign o Calendly pueden requerir suscripción propia de esos servicios, pero la conexión con DerechGo es gratuita.' 
      },
      { 
        question: '¿Cuánto tiempo lleva configurar una integración?', 
        answer: 'Entre 5 y 15 minutos. El proceso es simple: autorizas la conexión desde DerechGo, inicias sesión en tu cuenta del servicio externo, y confirmas los permisos. Tenemos guías paso a paso con capturas de pantalla para cada integración. Si necesitas ayuda, nuestro soporte técnico te asiste durante el proceso.' 
      },
      { 
        question: '¿Qué pasa si mi integración falla?', 
        answer: 'DerechGo incluye monitoreo automático de integraciones. Si una conexión falla, recibes una alerta por email y en la plataforma. Puedes ver logs detallados de errores para diagnosticar el problema. Nuestro soporte técnico puede ayudarte a resolver cualquier incidencia. Las integraciones críticas como LexNET tienen mecanismos de reintento automático.' 
      },
      { 
        question: '¿Puedo conectar herramientas que no están en la lista?', 
        answer: 'Sí. El plan Enterprise incluye acceso completo a nuestra API RESTful documentada. Puedes integrar cualquier herramienta que tenga API propia. También ofrecemos webhooks para automatizaciones personalizadas. Nuestro equipo de soporte puede asesorarte sobre integraciones personalizadas.' 
      },
      { 
        question: '¿Las integraciones son bidireccionales?', 
        answer: 'La mayoría sí. Por ejemplo, Google Calendar se sincroniza en ambos sentidos: si añades un evento en DerechGo aparece en Google, y si lo añades en Google aparece en DerechGo. Las notificaciones de LexNET se descargan automáticamente a DerechGo. Cada integración especifica su comportamiento en la documentación.' 
      }
    ]
  }
};

export default function IntegracionesPage() {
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

        {/* Integraciones Grid */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">Todas las integraciones disponibles</h2>
              <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
                Conecta DerechGo con tus herramientas favoritas.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pageContent.integraciones.map((integracion, index) => {
                const Icon = integracion.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className={`bg-theme-secondary/30 rounded-2xl p-6 border border-theme/50 hover:border-accent/30 transition-all hover:shadow-lg group ${integracion.destacado ? 'ring-2 ring-accent/20' : ''}`}
                  >
                    {integracion.destacado && (
                      <div className="flex items-center gap-1 text-accent mb-3">
                        <Star className="w-4 h-4 fill-accent" />
                        <span className="text-xs font-medium">Más popular</span>
                      </div>
                    )}
                    <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                      <Icon className="w-7 h-7 text-accent" />
                    </div>
                    <h3 className="text-xl font-bold text-theme-primary mb-2">{integracion.h3}</h3>
                    <p className="text-theme-secondary text-sm mb-4 leading-relaxed">{integracion.description}</p>
                    <div className="pt-4 border-t border-theme/20">
                      <p className="text-xs text-theme-tertiary mb-2">Disponible en:</p>
                      <div className="flex flex-wrap gap-2">
                        {integracion.planes.map((plan, i) => (
                          <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-accent/10 text-accent text-xs font-medium rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            {plan}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">¿Por qué integrar DerechGo?</h2>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: Sparkles, title: 'Sincronización automática', desc: 'Los datos fluyen entre sistemas sin intervención manual. Actualiza en un lugar y se refleja en todos.' },
                { icon: Zap, title: 'Sin duplicar esfuerzos', desc: 'Elimina la entrada de datos doble. Escribe una vez, usa en todas tus herramientas conectadas.' },
                { icon: CheckCircle, title: 'Configuración en minutos', desc: 'Conecta tus herramientas en menos de 5 minutos. Sin conocimientos técnicos necesarios.' }
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="text-center">
                    <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-lg font-bold text-theme-primary mb-2">{feature.title}</h3>
                    <p className="text-theme-secondary text-sm">{feature.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.faqs.h2}</h2>
            </motion.div>

            <div className="space-y-4">
              {pageContent.faqs.items.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-theme-card rounded-xl p-6 border border-theme/50"
                >
                  <h3 className="font-semibold text-theme-primary mb-2">{faq.question}</h3>
                  <p className="text-theme-secondary text-sm leading-relaxed">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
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
