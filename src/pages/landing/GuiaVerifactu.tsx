import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, FileCheck, Calendar, Server, ListTodo, Award, HelpCircle, AlertTriangle } from 'lucide-react';
import { FAQItem } from '../../components/landing/ui/FAQItem';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - guia-verifactu page (lines 1425-1551)
const pageContent = {
  seo: {
    title: 'Guía Completa VeriFactu para Abogados 2026 | DerechGo',
    description: 'Todo lo que un abogado necesita saber sobre VeriFactu. Qué es, cuándo entra en vigor, cómo cumplir, qué software necesitas. Guía paso a paso.',
    keywords: 'software VeriFactu abogados, software obligatorio VeriFactu abogados',
    canonical: 'https://www.derechgo.com/guias/guia-verifactu-abogados/',
    ogImage: '/images/og-guia-verifactu.jpg'
  },
  hero: {
    h1: 'Guía Completa VeriFactu para Abogados — Todo lo que Necesitas Saber en 2026',
    subtitle: 'Si eres abogado en España, VeriFactu te afecta directamente. Esta guía te explica qué es VeriFactu, por qué obliga a tu despacho a cambiar la forma en que facturas, cuáles son los plazos para adaptarte, qué requisitos técnicos exige tu software de facturación y cómo cumplir paso a paso sin complicaciones.',
    cta: { text: 'Cumplir con VeriFactu →', url: '/register/' }
  },
  queEs: {
    h2: '1. ¿Qué es VeriFactu?',
    paragraphs: [
      'VeriFactu es el sistema de verificación de facturas que forma parte del desarrollo reglamentario de la Ley 11/2021, de 9 de julio, de medidas de prevención y lucha contra el fraude fiscal, comúnmente conocida como Ley Antifraude. El objetivo de VeriFactu es garantizar que todas las facturas emitidas por profesionales y empresarios en España cumplan unos estándares de integridad, trazabilidad e inalterabilidad, y que los datos de facturación se transmitan en tiempo real o casi real a los sistemas de la Agencia Tributaria (AEAT).',
      'En términos prácticos, VeriFactu obliga a utilizar software de facturación certificado que cumpla tres requisitos fundamentales: que genere facturas en formato electrónico estandarizado (FACTURAe), que transmita los datos de cada factura automáticamente a la AEAT en el momento de su emisión, y que garantice la inalterabilidad de los registros de facturación mediante cadenas de hash y firmas digitales.'
    ]
  },
  aQuienAfecta: {
    h2: '2. ¿A quién afecta VeriFactu?',
    paragraphs: [
      'VeriFactu afecta a todos los profesionales y empresarios que emitan facturas en España, independientemente de su tamaño o sector. Los abogados, procuradores, notarios y otros profesionales del derecho están incluidos expresamente. Si eres autónomo, tienes un despacho pequeño o formas parte de un gran bufete, la obligación es la misma: tu software de facturación debe cumplir con VeriFactu.',
      'No importa si emites 10 facturas al mes o 1.000. No importa si facturas a personas físicas o a empresas. La obligación es universal para todo profesional que emita facturas en el territorio español.'
    ]
  },
  fechasClave: {
    h2: '3. Fechas clave y plazos',
    paragraphs: [
      'La Ley Antifraude se publicó en julio de 2021 y su desarrollo reglamentario (Real Decreto 1007/2023) establece los requisitos técnicos para los sistemas de facturación. Los fabricantes de software tienen un plazo específico para certificar sus productos, y los profesionales y empresarios tienen la obligación de utilizar software certificado a partir de la fecha que establezca la norma. Es fundamental que tu despacho no espere al último momento para adaptarse: la transición requiere elegir un software, configurarlo, migrar datos y familiarizarse con el nuevo sistema.'
    ]
  },
  requisitos: {
    h2: '4. Requisitos técnicos que debe cumplir tu software',
    paragraphs: [
      'Formato FACTURAe: cada factura debe generarse en el formato electrónico estándar FACTURAe, que es el formato oficial de factura electrónica en España. Incluye campos obligatorios como NIF del emisor y receptor, fecha, base imponible, tipo de IVA, cuota y total.',
      'Transmisión automática a la AEAT: el software debe enviar automáticamente los datos de cada factura al sistema de la Agencia Tributaria. La transmisión debe ser en tiempo real o en los plazos que establezca la normativa. No se admite el envío manual.',
      'Inalterabilidad: los registros de facturación deben ser inalterables una vez emitidos. El software debe implementar mecanismos de integridad (como cadenas de hash) que impidan la modificación o eliminación de facturas emitidas. Si necesitas corregir una factura, debes emitir una factura rectificativa, no modificar la original.',
      'Trazabilidad: el software debe mantener un registro completo y auditable de todas las operaciones de facturación, accesible para la Administración Tributaria en caso de inspección.'
    ]
  },
  comoCumplir: {
    h2: '5. Cómo cumplir paso a paso',
    paragraphs: [
      'Paso 1: Evalúa tu situación actual. ¿Qué software de facturación usas actualmente? Si es Excel, Word o un programa genérico no certificado, necesitas cambiar. Si ya usas un programa de facturación, verifica con el fabricante si está o estará certificado para VeriFactu.',
      'Paso 2: Elige un software certificado. Busca un programa que cumpla los requisitos técnicos de VeriFactu y que, idealmente, esté diseñado específicamente para abogados. DerechGo cumple al 100% con VeriFactu y además integra gestión de expedientes, calendario judicial e IA legal.',
      'Paso 3: Configura el software. Introduce tus datos fiscales, configura tus series de facturación, define tus tarifas y tipos de factura habituales. En DerechGo, este proceso lleva menos de 10 minutos.',
      'Paso 4: Migra tus datos históricos. Si tienes facturas anteriores en otro sistema, impórtalas al nuevo software para mantener el historial. DerechGo incluye migración gratuita asistida.',
      'Paso 5: Empieza a facturar. Desde la primera factura que emitas con el software certificado, estarás cumpliendo automáticamente con VeriFactu.'
    ]
  },
  derechgo: {
    h2: '6. DerechGo y VeriFactu',
    paragraphs: [
      'DerechGo está 100% adaptado a VeriFactu desde su diseño. No es un parche ni una actualización de última hora: la facturación electrónica en formato FACTURAe con envío automático a la AEAT forma parte del núcleo de DerechGo. Además, DerechGo es mucho más que un programa de facturación: es el software de gestión completo para tu despacho de abogados, con expedientes, plazos, portal del cliente e IA legal incluidos en el mismo precio.'
    ]
  },
  faqs: [
    { question: '¿Puedo seguir facturando con Excel?', answer: 'No. Excel no cumple los requisitos de VeriFactu (formato FACTURAe, transmisión automática, inalterabilidad). Necesitas un software de facturación certificado.' },
    { question: '¿Cuánto cuesta adaptarse?', answer: 'Con DerechGo, desde 29€/mes. No hay coste de implementación ni de migración. La prueba gratuita de 30 días te permite comprobar que cumples con VeriFactu sin coste.' },
    { question: '¿Qué pasa si no cumplo?', answer: 'Las sanciones por utilizar software de facturación no certificado pueden alcanzar los 50.000 euros. Además, la Agencia Tributaria puede considerar irregulares las facturas emitidas con software no conforme.' },
    { question: '¿DerechGo está certificado?', answer: 'Sí. DerechGo cumple al 100% con los requisitos técnicos del Real Decreto 1007/2023 para sistemas de facturación VeriFactu.' },
    { question: '¿Cuánto tarda la migración?', answer: 'La migración típica desde Excel, MN Program u otro software se completa en 1-2 semanas. Incluimos soporte de migración gratuito.' },
    { question: '¿Puedo usarlo con el Kit Digital?', answer: 'Sí, DerechGo es compatible con la subvención Kit Digital para despachos de abogados. Te ayudamos con el proceso de solicitud.' }
  ],
  cta: {
    h2: 'Cumple con VeriFactu desde hoy',
    text: 'No esperes a que sea demasiado tarde. Configura tu facturación VeriFactu con DerechGo en 10 minutos.',
    button: { text: 'Empezar prueba gratis →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

// Schema FAQ JSON-LD for SEO
const schemaFaq = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: pageContent.faqs.map(faq => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer
    }
  }))
};

export default function GuiaVerifactuPage() {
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
        <script type="application/ld+json">
          {JSON.stringify(schemaFaq)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-theme-primary">
        <LandingNav />
        
        {/* Hero */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-theme-secondary to-theme-primary" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">{pageContent.hero.subtitle}</p>
              <motion.a href={pageContent.hero.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white font-semibold text-lg rounded-xl hover:bg-emerald-600 transition-colors shadow-lg">
                {pageContent.hero.cta.text}<ArrowRight className="w-5 h-5" />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Sección 1: Qué es VeriFactu */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.queEs.h2}</h2>
              <div className="space-y-6">
                {pageContent.queEs.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Sección 2: A quién afecta */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.aQuienAfecta.h2}</h2>
              <div className="space-y-6">
                {pageContent.aQuienAfecta.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Sección 3: Fechas clave */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.fechasClave.h2}</h2>
              <div className="space-y-6">
                {pageContent.fechasClave.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Sección 4: Requisitos técnicos */}
        <section className="py-16 bg-emerald-500/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.requisitos.h2}</h2>
              <div className="space-y-6">
                {pageContent.requisitos.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Sección 5: Cómo cumplir */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.comoCumplir.h2}</h2>
              <div className="space-y-6">
                {pageContent.comoCumplir.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Sección 6: DerechGo y VeriFactu */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.derechgo.h2}</h2>
              <div className="space-y-6">
                {pageContent.derechgo.paragraphs.map((p, i) => (
                  <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Sección 7: FAQs */}
        <section className="py-16 bg-theme-secondary/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">7. Preguntas frecuentes sobre VeriFactu para abogados</h2>
              <p className="text-theme-secondary">Respuestas a las dudas más comunes sobre VeriFactu.</p>
            </motion.div>

            <div className="space-y-4">
              {pageContent.faqs.map((faq, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }}>
                  <FAQItem question={faq.question} answer={faq.answer} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-emerald-500/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">{pageContent.cta.h2}</h2>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.cta.text}</p>
              <motion.a href={pageContent.cta.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white font-semibold text-lg rounded-xl hover:bg-emerald-600 transition-colors shadow-lg">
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
