import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Heart, Shield, Lightbulb, Sparkles, MapPin, Users, Mail } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - sobre-nosotros page (lines 1685-1758)
const pageContent = {
  seo: {
    title: 'Sobre Nosotros | DerechGo — El Equipo detrás del Software',
    description: 'Conoce al equipo de DerechGo. Nuestra misión: que los abogados practiquen derecho, no administración. Desde Valencia para toda España.',
    keywords: 'sobre DerechGo, equipo DerechGo, empresa software abogados, historia DerechGo, fundadores',
    canonical: 'https://www.derechgo.com/sobre-nosotros/',
    ogImage: '/images/og-sobre-nosotros.jpg'
  },
  hero: {
    h1: 'Nuestra Misión: Que los Abogados Practiquen Derecho, No Administración',
    subtitle: 'DerechGo nació de una frustración real. Vimos cómo abogados brillantes dedicaban más de la mitad de su jornada a tareas administrativas que nada tenían que ver con la práctica del derecho.',
    cta: { text: 'Conoce nuestro software →', url: '/register/' }
  },
  historia: {
    h2: 'Nuestra historia',
    paragraphs: [
      'DerechGo nació de una frustración real. Vimos cómo abogados brillantes dedicaban más de la mitad de su jornada a tareas administrativas que nada tenían que ver con la práctica del derecho: buscar expedientes entre carpetas, generar facturas en Excel, controlar plazos con post-its, responder llamadas de clientes que solo querían saber cómo iba su caso. Mientras tanto, el software disponible en el mercado era caro, complejo, con interfaces anticuadas y contratos de permanencia que ataban al despacho durante años.',
      'Decidimos construir la herramienta que el sector legal en España necesitaba: un software completo, moderno, fácil de usar, con precios transparentes y sin permanencia. Y le añadimos algo que ningún competidor ofrecía: inteligencia artificial legal integrada en todos los planes, para que cada abogado tenga un asistente inteligente que multiplique su productividad.',
      'DerechGo se fundó en Valencia en 2023 con la visión de democratizar el acceso a la tecnología legal. Creemos que un abogado autónomo merece las mismas herramientas que un gran bufete, y que la tecnología debe simplificar la vida del profesional, no complicarla. Desde nuestro lanzamiento, más de 500 despachos de abogados en toda España han confiado en DerechGo para gestionar su día a día.'
    ]
  },
  valores: {
    h2: 'Nuestros valores',
    items: [
      {
        h3: 'Simplicidad',
        description: 'Si necesitas un manual para usar un software, ese software ha fallado. DerechGo se configura en 5 minutos, la interfaz es intuitiva y cualquier abogado puede empezar a trabajar desde el primer día sin formación previa.'
      },
      {
        h3: 'Transparencia',
        description: 'Precios públicos en nuestra web, sin permanencia, sin costes ocultos, sin letra pequeña. Si algo no te gusta, cancelas y te devolvemos el dinero. Así de simple.'
      },
      {
        h3: 'Innovación',
        description: 'Fuimos los primeros en integrar inteligencia artificial legal real en un software de gestión para abogados en España. Y seguimos innovando cada día: nuevas funcionalidades, mejores integraciones, más automatizaciones.'
      },
      {
        h3: 'Seguridad',
        description: 'La información de tus clientes es sagrada. Infraestructura en la Unión Europea, encriptación en reposo y en tránsito, certificación ENS, cumplimiento RGPD y compromiso total con el secreto profesional.'
      }
    ]
  },
  valencia: {
    h2: 'Desde Valencia para toda España',
    paragraphs: [
      'Nuestras oficinas están en Valencia, pero nuestros clientes están en todo el territorio español: Madrid, Barcelona, Sevilla, Bilbao, Málaga, Zaragoza y decenas de ciudades más. DerechGo es un software 100% online, accesible desde cualquier dispositivo con conexión a internet, sin necesidad de instalación local.'
    ]
  },
  equipo: {
    h2: 'El equipo',
    paragraphs: [
      'Estamos creciendo y buscamos talento. Si te apasiona la tecnología, el sector legal y quieres formar parte de un equipo que está transformando la forma en que los abogados trabajan en España, queremos conocerte. Envíanos tu CV a careers@derechgo.com.'
    ]
  },
  careers: {
    h2: 'Únete al equipo',
    text: '¿Te apasiona la tecnología y el derecho? Estamos siempre buscando talento que comparta nuestra visión. Envíanos tu CV y cuéntanos cómo puedes contribuir a nuestra misión.',
    email: 'careers@derechgo.com',
    button: { text: 'Enviar CV →', url: 'mailto:careers@derechgo.com' }
  }
};

export default function SobreNosotrosPage() {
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

        {/* Historia Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.historia.h2}</h2>
              <div className="space-y-6">
                {pageContent.historia.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Valores Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.valores.h2}</h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-6">
              {pageContent.valores.items.map((item, index) => {
                const icons = [Heart, Shield, Lightbulb, Sparkles];
                const Icon = icons[index];
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-theme-card rounded-2xl p-8 shadow-lg border border-theme/50"
                  >
                    <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-7 h-7 text-accent" />
                    </div>
                    <h3 className="text-xl font-bold text-theme-primary mb-3">{item.h3}</h3>
                    <p className="text-theme-secondary">{item.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Valencia Section */}
        <section className="py-20 bg-accent/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
              <div className="inline-flex items-center gap-2 mb-4">
                <MapPin className="w-6 h-6 text-accent" />
                <h2 className="text-3xl md:text-4xl font-bold text-theme-primary">{pageContent.valencia.h2}</h2>
              </div>
              
              <div className="space-y-6 mt-8">
                {pageContent.valencia.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Equipo Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
              <div className="inline-flex items-center gap-2 mb-4">
                <Users className="w-6 h-6 text-accent" />
                <h2 className="text-3xl md:text-4xl font-bold text-theme-primary">{pageContent.equipo.h2}</h2>
              </div>
              
              <div className="space-y-6 mt-8">
                {pageContent.equipo.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Careers Section */}
        <section className="py-20 bg-gradient-to-br from-accent/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="inline-flex items-center gap-2 mb-4">
                <Mail className="w-6 h-6 text-accent" />
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary">{pageContent.careers.h2}</h2>
              </div>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.careers.text}</p>
              <motion.a href={pageContent.careers.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                {pageContent.careers.button.text}
              </motion.a>
              <p className="mt-6 text-theme-secondary font-medium">{pageContent.careers.email}</p>
            </motion.div>
          </div>
        </section>
        
        <LandingFooter />
      </div>
    </>
  );
}
