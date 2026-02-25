import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Users, TrendingUp, Building, CheckCircle, Quote } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - soluciones-despachos-pequenos page (lines 1201-1270)
const pageContent = {
  seo: {
    title: 'Software para Despachos de Abogados Pequeños (2-5) | DerechGo',
    description: 'Software de gestión para despachos de 2-5 abogados. Colaboración en equipo, expedientes compartidos, facturación VeriFactu. Desde 59€/mes.',
    keywords: 'software despacho abogados pequeño',
    canonical: 'https://www.derechgo.com/soluciones/despachos-pequenos/',
    ogImage: '/images/og-despachos-pequenos.jpg'
  },
  hero: {
    h1: 'Software de Gestión para Despachos de 2 a 5 Abogados',
    subtitle: 'Cuando el despacho crece, Excel deja de funcionar. DerechGo Professional da a tu equipo las herramientas para colaborar en expedientes, compartir calendarios de plazos y facturar de forma coordinada. Hasta 8 usuarios por 59€/mes.',
    cta: { text: 'Prueba para tu despacho →', url: '/register/' }
  },
  inflexion: {
    h2: 'El punto de inflexión: cuando el crecimiento se convierte en caos',
    paragraphs: [
      'Tu despacho ha crecido. Ya sois 2, 3 o 5 abogados. Los expedientes se multiplican, los clientes son más exigentes y la coordinación interna se complica. Dos abogados trabajan en el mismo caso sin saber qué ha hecho el otro. Las facturas las hace uno pero los cobros los controla otro. Los plazos críticos dependen de que alguien se acuerde de avisar al compañero. Y los clientes llaman a cualquiera del despacho preguntando por su caso, y a veces nadie sabe darles una respuesta inmediata.',
      'Este es el momento exacto en el que un software de gestión especializado pasa de ser «estaría bien tenerlo» a ser «lo necesitamos urgentemente». El Plan Professional de DerechGo está diseñado para este punto de inflexión: cuando el despacho ha crecido lo suficiente como para necesitar coordinación real, pero no tanto como para necesitar un ERP empresarial complejo.'
    ]
  },
  aporta: {
    h2: 'Qué aporta DerechGo Professional a un despacho de 2-5 abogados',
    items: [
      {
        h3: 'Expedientes compartidos con permisos',
        description: 'Todos los abogados del despacho acceden a los expedientes desde una plataforma única. Cada abogado ve sus expedientes asignados más los compartidos. Los permisos configurables aseguran que cada persona vea solo lo que necesita: un abogado junior puede ver los expedientes de su área pero no los del socio director. La colaboración es fluida: si un compañero añade una nota o un documento a un expediente, todos los involucrados lo ven inmediatamente.'
      },
      {
        h3: 'Portal del cliente con tu marca',
        description: 'Ofrece a tus clientes un acceso profesional al estado de sus casos. El portal lleva el logo y los colores de tu despacho, de modo que tus clientes ven una experiencia profesional con tu marca. Resultado: menos llamadas al despacho, más confianza y una imagen moderna que diferencia a tu despacho de la competencia.'
      },
      {
        h3: 'Integración con LexNET',
        description: 'Presenta escritos, descarga notificaciones y consulta el estado de tus procedimientos judiciales directamente desde DerechGo. Los escritos presentados y las notificaciones recibidas se vinculan automáticamente al expediente correspondiente. Todo el equipo tiene visibilidad sobre las comunicaciones judiciales.'
      },
      {
        h3: 'Soporte prioritario',
        description: 'El plan Professional incluye soporte prioritario por chat y teléfono con un tiempo de respuesta de 4 horas. Cuando tienes un problema, no puedes esperar 24 horas: necesitas una solución rápida para volver a trabajar. El equipo de soporte de DerechGo conoce las necesidades específicas de los despachos de abogados y te atiende con la urgencia que mereces.'
      }
    ]
  },
  cta: {
    h2: 'Coordina tu despacho como un equipo profesional',
    text: '30 días gratis con todas las funcionalidades del plan Professional. Hasta 8 usuarios.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function SolucionDespachosPequenosPage() {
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

        {/* Punto de Inflexión Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.inflexion.h2}</h2>
              <div className="space-y-6">
                {pageContent.inflexion.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Qué Aporta Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.aporta.h2}</h2>
            </motion.div>

            <div className="space-y-8">
              {pageContent.aporta.items.map((item, index) => {
                const icons = [Users, Building, TrendingUp, CheckCircle];
                const Icon = icons[index];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-theme-card rounded-xl p-8 border border-theme/50"
                  >
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-accent" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-theme-primary mb-3">{item.h3}</h3>
                        <p className="text-theme-secondary leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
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
