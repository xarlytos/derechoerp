import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Building2, Shield, Zap, HeadphonesIcon, UserCheck, Check } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - soluciones-grandes-bufetes page (lines 1351-1424)
const pageContent = {
  seo: {
    title: 'Software para Grandes Bufetes de Abogados | DerechGo Enterprise',
    description: 'ERP para grandes bufetes de abogados. Usuarios ilimitados, API, SSO, SLA, onboarding dedicado. Contacta para una propuesta personalizada.',
    keywords: 'ERP grandes bufetes abogados',
    canonical: 'https://www.derechgo.com/soluciones/grandes-bufetes/',
    ogImage: '/images/og-grandes-bufetes.jpg'
  },
  hero: {
    h1: 'Software de Gestión para Grandes Bufetes — DerechGo Enterprise',
    subtitle: 'Usuarios ilimitados, API completa, SSO, SLA garantizado y gestor de cuenta dedicado. DerechGo Enterprise se adapta a la escala y complejidad de los grandes bufetes.',
    cta: { text: 'Contactar con ventas →', url: '/contacto/' }
  },
  escala: {
    h2: 'Diseñado para la escala de los grandes',
    paragraphs: [
      'Un bufete de 15, 30 o 50 abogados tiene necesidades que van más allá de la gestión de expedientes y la facturación. Necesita un sistema que soporte múltiples sedes, departamentos con autonomía operativa pero visión consolidada para la dirección, políticas de seguridad de acceso granulares, integración con el ERP financiero corporativo, cumplimiento con certificaciones de seguridad y un proveedor que garantice disponibilidad y tiempo de respuesta.',
      'DerechGo Enterprise está preparado para todo esto. No es una versión inflada de un producto para pequeños: es una plataforma empresarial diseñada desde los cimientos para escalar, con la simplicidad de uso que caracteriza a DerechGo.'
    ]
  },
  enterprise: {
    h2: 'Características Enterprise',
    items: [
      {
        h3: 'Multi-sede y multi-departamento',
        description: 'Gestiona múltiples oficinas desde una sola plataforma. Cada sede puede tener su propia configuración de calendario laboral, departamentos, usuarios y permisos. La dirección tiene dashboards consolidados que agregan los datos de todas las sedes para una visión global del negocio.'
      },
      {
        h3: 'Seguridad empresarial',
        description: 'Single Sign-On (SSO) con SAML 2.0 para integración con tu proveedor de identidad corporativo (Azure AD, Okta, OneLogin). Autenticación de doble factor obligatoria. Políticas de contraseñas configurables. Registro de auditoría completo de todas las acciones de los usuarios. Encriptación en reposo y en tránsito. Infraestructura en la Unión Europea. Certificación ENS y cumplimiento RGPD.'
      },
      {
        h3: 'API y automatizaciones',
        description: 'API RESTful completa con documentación detallada para integrar DerechGo con cualquier sistema de tu infraestructura: ERP financiero, CRM, intranet, sistema de gestión documental corporativo o herramientas propietarias. Webhooks configurables para automatizar flujos de trabajo entre sistemas. Soporte técnico dedicado para la integración.'
      },
      {
        h3: 'SLA y soporte premium',
        description: 'Acuerdo de nivel de servicio (SLA) con garantía de disponibilidad del 99,9%. Tiempo de respuesta de soporte de 1 hora para incidencias críticas. Gestor de cuenta dedicado asignado permanentemente a tu bufete. Reuniones periódicas de revisión de servicio. Acceso prioritario a nuevas funcionalidades en fase beta.'
      },
      {
        h3: 'Onboarding y migración gestionada',
        description: 'Proyecto de migración gestionado por nuestro equipo: análisis de tu infraestructura actual, plan de migración, importación de datos, configuración personalizada, formación presencial o remota para todo el equipo y acompañamiento durante las primeras semanas de uso. Sin interrupciones en tu operativa diaria.'
      }
    ]
  },
  cta: {
    h2: 'Hablemos sobre las necesidades de tu bufete',
    text: 'Cada gran bufete es diferente. Contacta con nuestro equipo de ventas para una propuesta personalizada que se adapte a tu organización.',
    button: { text: 'Solicitar propuesta personalizada →', url: '/contacto/' },
    subtext: 'Sin compromiso · Propuesta personalizada en 48h'
  }
};

export default function SolucionGrandesBufetesPage() {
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

        {/* Escala Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.escala.h2}</h2>
              <div className="space-y-6">
                {pageContent.escala.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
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

            <div className="space-y-8">
              {pageContent.enterprise.items.map((item, index) => {
                const icons = [Building2, Shield, Zap, HeadphonesIcon, UserCheck];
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
                      <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-blue-500" />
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
