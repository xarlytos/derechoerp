import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Check, X, Scale, Zap, Shield, Clock, Users, Sparkles, Server, Star } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - comparativa-mn-program page (lines 1552-1684)
const pageContent = {
  seo: {
    title: 'MN Program vs DerechGo — Comparativa Completa 2026',
    description: 'Comparativa detallada entre MN Program y DerechGo. Precios, funcionalidades, facilidad de uso, soporte. ¿Cuál es mejor para tu despacho?',
    keywords: 'MN Program vs DerechGo, alternativas MN Program abogados',
    canonical: 'https://www.derechgo.com/comparativas/mn-program-vs-derechgo/',
    ogImage: '/images/og-mn-vs-derechgo.jpg'
  },
  hero: {
    h1: 'MN Program vs DerechGo — Comparativa Completa 2026',
    subtitle: 'MN Program es el software de gestión para abogados más conocido en España, con décadas de experiencia en el sector. DerechGo es la alternativa moderna con IA integrada, precios transparentes y sin permanencia. En esta comparativa analizamos ambas opciones para que puedas decidir cuál se adapta mejor a las necesidades de tu despacho.',
    cta: { text: 'Prueba DerechGo gratis →', url: '/register/' }
  },
  mnProgram: {
    h2: 'MN Program',
    paragraphs: [
      'MN Program (antes conocido como MN Programa) es uno de los softwares para abogados más veteranos del mercado español. Ofrece gestión de expedientes, facturación, agenda, gestión documental, portal del cliente e integración con LexNET. Es una solución robusta y consolidada, utilizada por miles de despachos en España. Su principal fortaleza es la experiencia acumulada y la profundidad funcional en ciertas áreas.'
    ]
  },
  derechgo: {
    h2: 'DerechGo',
    paragraphs: [
      'DerechGo es el software de gestión para abogados de nueva generación. Integra todas las funcionalidades que necesita un despacho (expedientes, facturación VeriFactu, calendario judicial, portal del cliente, integraciones) y añade algo que ningún competidor ofrece: inteligencia artificial legal incluida en todos los planes. Interfaz moderna, precios transparentes, sin permanencia y configuración en minutos.'
    ]
  },
  comparativa: {
    h2: 'Comparativa detallada',
    headers: ['Aspecto', 'MN Program', 'DerechGo'],
    rows: [
      ['Precios públicos', 'No publica precios. Presupuesto personalizado', 'Desde 29€/mes, público en la web ✓'],
      ['Permanencia', 'Contratos con permanencia', 'Sin permanencia. Cancela cuando quieras ✓'],
      ['IA Legal', 'No incluye IA', 'IA completa: escritos, contratos, jurisprudencia ✓'],
      ['VeriFactu', 'Sí ✓', 'Sí, nativo ✓'],
      ['LexNET', 'Sí ✓', 'Sí (planes Professional y Enterprise) ✓'],
      ['Portal cliente', 'Sí ✓', 'Sí (planes Professional y Enterprise) ✓'],
      ['Interfaz', 'Clásica, curva de aprendizaje alta', 'Moderna, intuitiva, configuración en minutos ✓'],
      ['App móvil', 'Sí', 'Sí (iOS y Android)'],
      ['Prueba gratuita', 'No', '30 días sin tarjeta de crédito ✓']
    ]
  },
  veredicto: {
    h2: 'Veredicto: ¿cuándo elegir cada uno?',
    mnprogram: {
      h3: 'Elige MN Program si:',
      paragraphs: [
        'Tu despacho ya usa MN Program y está satisfecho con la herramienta. Tienes una estructura compleja que depende de funcionalidades muy específicas de MN que has configurado a lo largo de los años. No necesitas IA legal y prefieres un software consolidado con décadas de rodaje.'
      ]
    },
    derechgo: {
      h3: 'Elige DerechGo si:',
      paragraphs: [
        'Quieres precios transparentes y sin permanencia. Necesitas IA legal integrada para multiplicar tu productividad. Buscas una interfaz moderna fácil de aprender. Quieres cumplir con VeriFactu sin complicaciones. Prefieres probar antes de pagar (30 días gratis). Estás buscando cambiar de MN Program y quieres una alternativa que te ofrezca más por menos.'
      ]
    }
  },
  cta: {
    h2: 'Prueba DerechGo y decide por ti mismo',
    text: '30 días gratis con todas las funcionalidades. Si no te convence, no pagas nada.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function ComparativaMNProgramPage() {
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
              <div className="flex items-center gap-2 mb-6">
                <Scale className="w-6 h-6 text-accent" />
                <span className="text-accent font-medium">Comparativa 2026</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">{pageContent.hero.subtitle}</p>
              <motion.a href={pageContent.hero.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                {pageContent.hero.cta.text}<ArrowRight className="w-5 h-5" />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Resumen MN Program */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gray-500/10 rounded-xl flex items-center justify-center">
                  <Server className="w-6 h-6 text-gray-500" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-theme-primary">{pageContent.mnProgram.h2}</h2>
              </div>
              
              <div className="space-y-4">
                {pageContent.mnProgram.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Resumen DerechGo */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-accent" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-theme-primary">{pageContent.derechgo.h2}</h2>
              </div>
              
              <div className="space-y-4">
                {pageContent.derechgo.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Tabla Comparativa */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.comparativa.h2}</h2>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-theme-secondary/30 rounded-2xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-accent/10">
                      {pageContent.comparativa.headers.map((header, i) => (
                        <th key={i} className="px-6 py-4 text-left font-semibold text-theme-primary">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageContent.comparativa.rows.map((row, i) => (
                      <tr key={i} className="border-t border-theme/20">
                        <td className="px-6 py-4 font-medium text-theme-primary">{row[0]}</td>
                        <td className="px-6 py-4 text-theme-secondary">{row[1]}</td>
                        <td className="px-6 py-4 text-accent font-medium">{row[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Veredicto Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.veredicto.h2}</h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* MN Program */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-theme-card rounded-2xl p-8 border border-theme/50">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gray-500/10 rounded-xl flex items-center justify-center">
                    <Server className="w-6 h-6 text-gray-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-theme-primary">{pageContent.veredicto.mnprogram.h3}</h3>
                </div>
                
                <div className="space-y-4">
                  {pageContent.veredicto.mnprogram.paragraphs.map((p, i) => (
                    <p key={i} className="text-theme-secondary leading-relaxed">{p}</p>
                  ))}
                </div>
              </motion.div>

              {/* DerechGo */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="bg-theme-card rounded-2xl p-8 border-2 border-accent/20">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold text-theme-primary">{pageContent.veredicto.derechgo.h3}</h3>
                </div>
                
                <div className="space-y-4">
                  {pageContent.veredicto.derechgo.paragraphs.map((p, i) => (
                    <p key={i} className="text-theme-secondary leading-relaxed">{p}</p>
                  ))}
                </div>
              </motion.div>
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
