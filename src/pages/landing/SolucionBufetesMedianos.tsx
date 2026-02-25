import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Building2, BarChart3, Shield, Settings, Server, Users, Quote } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - soluciones-bufetes-medianos page (lines 1271-1350)
const pageContent = {
  seo: {
    title: 'Software para Bufetes de Abogados Medianos (5-15) | DerechGo',
    description: 'ERP para bufetes de 5-15 abogados. Multi-departamento, informes avanzados, portal cliente, LexNET integrado. Plan Enterprise desde 99€/mes.',
    keywords: 'software bufete abogados mediano, ERP abogados España',
    canonical: 'https://www.derechgo.com/soluciones/bufetes-medianos/',
    ogImage: '/images/og-bufetes-medianos.jpg'
  },
  hero: {
    h1: 'Software de Gestión para Bufetes de 5 a 15 Abogados',
    subtitle: 'Tu bufete necesita gestión por departamentos, informes de rentabilidad por área de práctica, y un portal del cliente profesional. DerechGo Enterprise escala contigo con usuarios ilimitados por 99€/mes.',
    cta: { text: 'Solicitar demo Enterprise →', url: '/demo/' }
  },
  retos: {
    h2: 'Los retos de un bufete en crecimiento',
    paragraphs: [
      'Un bufete de 5 a 15 abogados es una organización compleja. Hay departamentos por área de práctica (civil, penal, laboral, mercantil), socios que necesitan visión global, abogados asociados que gestionan su cartera de expedientes, y personal administrativo que coordina la facturación, los cobros y la logística del bufete. La información fluye en muchas direcciones y la coordinación es crítica.',
      'A esta escala, las herramientas que funcionaban para un despacho pequeño ya no son suficientes. Necesitas informes que te digan cuál es la rentabilidad de cada área de práctica, cuántas horas facturables genera cada abogado, cuál es la antigüedad media de las facturas pendientes y cómo evoluciona el negocio mes a mes. Necesitas un sistema que garantice que ningún plazo se pierda aunque haya 300 expedientes activos entre 10 abogados. Y necesitas que todo esto funcione sin un departamento de TI dedicado.'
    ]
  },
  enterprise: {
    h2: 'Lo que DerechGo Enterprise ofrece a tu bufete',
    items: [
      {
        h3: 'Gestión multi-departamento',
        description: 'Organiza tu bufete por departamentos o áreas de práctica. Cada departamento tiene su propia vista de expedientes, su propio calendario, sus propios informes de productividad y facturación. Los socios tienen visión transversal de todo el bufete. Los expedientes pueden pertenecer a un departamento o ser interdepartamentales cuando el caso lo requiera.'
      },
      {
        h3: 'Informes de gestión avanzados',
        description: 'Dashboard ejecutivo con KPIs en tiempo real: facturación por departamento y por abogado, horas facturables vs. no facturables, rentabilidad por tipo de caso, antigüedad de deuda, previsión de ingresos, evolución mensual y comparativa con periodos anteriores. Informes exportables en PDF y Excel para reuniones de socios.'
      },
      {
        h3: 'Usuarios ilimitados',
        description: 'Sin límite de usuarios. Añade todos los abogados, pasantes, personal administrativo y colaboradores externos que necesites. Sin coste adicional por usuario. Tu bufete crece, DerechGo crece contigo.'
      },
      {
        h3: 'API completa y SSO',
        description: 'Integra DerechGo con tu infraestructura tecnológica existente a través de la API RESTful completa. Single Sign-On (SSO) con tu proveedor de identidad corporativo para una gestión centralizada de accesos. Webhooks para automatizar flujos de trabajo entre sistemas.'
      },
      {
        h3: 'SLA garantizado y soporte dedicado',
        description: 'Tiempo de respuesta de soporte garantizado en 1 hora. Gestor de cuenta dedicado que conoce tu bufete y sus necesidades. Onboarding personalizado con formación para todo el equipo. Migración dedicada desde tu software actual con soporte técnico completo.'
      }
    ]
  },
  cta: {
    h2: 'Descubre cómo DerechGo Enterprise transforma tu bufete',
    text: 'Solicita una demo personalizada y una propuesta adaptada al tamaño y las necesidades de tu bufete.',
    button: { text: 'Contactar con ventas →', url: '/contacto/' },
    subtext: 'Sin compromiso · Propuesta personalizada en 48h'
  }
};

export default function SolucionBufetesMedianosPage() {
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

        {/* Retos Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.retos.h2}</h2>
              <div className="space-y-6">
                {pageContent.retos.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Enterprise Features Section */}
        <section className="py-20 bg-blue-500/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.enterprise.h2}</h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-6">
              {pageContent.enterprise.items.map((item, index) => {
                const icons = [Building2, BarChart3, Users, Settings, Shield];
                const Icon = icons[index];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-theme-card rounded-2xl p-6 shadow-lg border border-theme/50"
                  >
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-bold text-theme-primary mb-2">{item.h3}</h3>
                    <p className="text-theme-secondary text-sm">{item.description}</p>
                  </motion.div>
                );
              })}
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
