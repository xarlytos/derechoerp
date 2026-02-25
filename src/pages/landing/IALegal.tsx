import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, FileText, ScrollText, Scale, BookOpen, Timer, Bot, Shield, Lock, Server, Eye } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - ia-legal page (lines 847-944)
const pageContent = {
  seo: {
    title: 'IA Legal para Abogados | DerechGo',
    description: 'Inteligencia artificial diseñada para abogados. Redacta escritos, analiza contratos, busca jurisprudencia y resume sentencias. Incluida en todos los planes. Prueba gratis.',
    keywords: 'IA legal abogados, inteligencia artificial derecho, IA redacción escritos abogados, IA análisis contratos',
    canonical: 'https://www.derechgo.com/ia-legal-abogados/',
    ogImage: '/images/og-ia-legal.jpg'
  },
  hero: {
    h1: 'IA Legal para Abogados — Tu Asistente Inteligente de Confianza',
    subtitle: 'La IA de DerechGo no reemplaza al abogado, lo potencia. Redacta borradores de escritos, analiza contratos en minutos, busca jurisprudencia relevante y resume sentencias de 50 páginas en 5 párrafos. Incluida en todos los planes sin coste adicional.',
    cta: { text: 'Prueba la IA Legal →', url: '/register/' }
  },
  intro: {
    h2: 'La IA como asistente, no como reemplazo',
    paragraphs: [
      'Entendemos la precaución que genera la inteligencia artificial en el sector legal. Los abogados trabajan con información sensible, las decisiones tienen consecuencias reales para las personas y la precisión no es negociable. Por eso, la IA de DerechGo está diseñada como un asistente que acelera el trabajo del abogado, no como un sustituto que toma decisiones.',
      'La IA genera borradores que tú revisas y apruebas. Sugiere jurisprudencia que tú valoras y seleccionas. Identifica riesgos en contratos que tú confirmas y asesoras. En ningún momento la IA toma una decisión por ti. El juicio profesional siempre es tuyo. Lo que la IA hace es eliminarte horas de trabajo mecánico para que puedas dedicar tu tiempo a lo que realmente requiere tu experiencia y criterio.'
    ]
  },
  features: [
    { 
      h3: 'Generación asistida de escritos procesales', 
      description: 'Describe lo que necesitas y la IA genera un borrador de escrito procesal adaptado a la jurisdicción y tipo de procedimiento. Por ejemplo: «Escrito de contestación a la demanda de reclamación de cantidad, jurisdicción civil, procedimiento ordinario, Juzgado de Primera Instancia nº 5 de Madrid». La IA genera un borrador completo incluyendo encabezamiento, hechos, fundamentos de derecho y súplico. Tú revisas el borrador, ajustas el contenido con los detalles específicos del caso y lo presentas. Lo que antes te llevaba 2 horas de redacción, ahora te lleva 30 minutos de revisión y personalización.' 
    },
    { 
      h3: 'Análisis inteligente de contratos', 
      description: 'Sube un contrato (arrendamiento, compraventa, prestación de servicios, laboral, societario o cualquier otro tipo) y la IA lo analiza en profundidad. Identifica cláusulas de riesgo para tu cliente, términos ambiguos que podrían generar conflictos de interpretación, cláusulas abusivas según la legislación española, obligaciones desproporcionadas y puntos que requieren negociación antes de la firma. El informe de análisis incluye una clasificación por nivel de riesgo (alto, medio, bajo) y sugerencias de modificación para cada cláusula problemática.' 
    },
    { 
      h3: 'Búsqueda semántica de jurisprudencia', 
      description: 'Olvida las búsquedas por palabras clave exactas que te obligan a probar decenas de combinaciones de términos. La búsqueda semántica de DerechGo entiende el significado de tu consulta. Describe el caso: «Responsabilidad del arrendador por defectos estructurales en vivienda arrendada que causan daños al inquilino». La IA busca sentencias relevantes por su significado jurídico, no por la coincidencia literal de palabras. Los resultados incluyen el tribunal, la fecha, un resumen del caso y los fundamentos de derecho relevantes, con enlace directo a la sentencia completa.' 
    },
    { 
      h3: 'Resumen estructurado de sentencias', 
      description: 'Sube una sentencia de 50, 80 o 100 páginas y obtén un resumen estructurado en 5 minutos. La IA extrae y organiza: los hechos probados, los fundamentos de derecho aplicados por el tribunal, el fallo y las cuestiones jurídicas clave del caso. El resumen incluye las referencias a los artículos legislativos citados y la jurisprudencia mencionada por el tribunal. Ya no necesitas dedicar una hora a leer y subrayar una sentencia antes de decidir si es relevante para tu caso.' 
    },
    { 
      h3: 'Predicción inteligente de plazos', 
      description: 'La IA calcula automáticamente los plazos procesales según el tipo de procedimiento y la jurisdicción, teniendo en cuenta los días inhábiles judiciales. Cuando registras una notificación en el expediente, la IA sugiere automáticamente los plazos asociados (plazo de contestación, plazo de recurso, etc.) y los añade al calendario con las alertas correspondientes. Reduces el riesgo de error humano en el cálculo de plazos a prácticamente cero.' 
    },
    { 
      h3: 'Asistente virtual jurídico', 
      description: 'Haz preguntas jurídicas en lenguaje natural y obtén respuestas fundamentadas con referencias a legislación vigente y jurisprudencia relevante. «¿Cuál es el plazo de prescripción de una acción de responsabilidad extracontractual en España?», «¿Qué requisitos debe cumplir un testamento ológrafo?», «¿Cuándo procede la nulidad de un despido disciplinario?». El asistente proporciona respuestas contextualizadas al ordenamiento jurídico español, siempre con las fuentes legales que fundamentan la respuesta.' 
    }
  ],
  seguridad: {
    h2: 'Seguridad y confidencialidad de la IA',
    paragraphs: [
      'La confidencialidad de la información de tus clientes es innegociable. La IA de DerechGo opera dentro de la infraestructura propia de DerechGo en la Unión Europea. Tus datos nunca se envían a servicios de terceros ni a servidores fuera de la UE. La IA no se entrena con la información de tus clientes: los datos de tus expedientes, contratos y escritos no se utilizan para mejorar el modelo de IA ni son accesibles por otros usuarios. Cumplimiento total con el RGPD, el Esquema Nacional de Seguridad y las obligaciones de secreto profesional del abogado.'
    ]
  },
  cta: {
    h2: 'Prueba la IA Legal gratis durante 30 días',
    text: 'La IA Legal está incluida en todos los planes de DerechGo, sin coste adicional. Comprueba por ti mismo cómo multiplica tu productividad.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function IALegalPage() {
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
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-theme-secondary to-theme-primary" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">{pageContent.hero.subtitle}</p>
              <motion.a href={pageContent.hero.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-purple-500 text-white font-semibold text-lg rounded-xl hover:bg-purple-600 transition-colors shadow-lg">
                {pageContent.hero.cta.text}<ArrowRight className="w-5 h-5" />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Intro Section */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.intro.h2}</h2>
              <div className="space-y-6">
                {pageContent.intro.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">Funcionalidades de IA Legal en detalle</h2>
            </motion.div>

            <div className="space-y-8">
              {pageContent.features.map((feature, index) => {
                const icons = [FileText, ScrollText, Scale, BookOpen, Timer, Bot];
                const Icon = icons[index];
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-theme-card rounded-xl p-8 border border-theme/50">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-purple-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-purple-500" />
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

        {/* Security Section */}
        <section className="py-16 bg-purple-500/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.seguridad.h2}</h2>
              <div className="space-y-6">
                {pageContent.seguridad.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-purple-500/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">{pageContent.cta.h2}</h2>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.cta.text}</p>
              <motion.a href={pageContent.cta.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-purple-500 text-white font-semibold text-lg rounded-xl hover:bg-purple-600 transition-colors shadow-lg">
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
