import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, FileText, Send, Calculator, CreditCard, Wallet, BarChart3, Check, X } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - facturacion-verifactu page (lines 494-641)
const pageContent = {
  seo: {
    title: 'Facturación para Abogados con VeriFactu | DerechGo',
    description: 'Software de facturación para abogados 100% adaptado a VeriFactu. Facturas electrónicas FACTURAe, envío automático a AEAT, control de cobros. Desde 29€/mes.',
    keywords: 'facturación abogados software, software VeriFactu abogados, cumplimiento VeriFactu, facturación electrónica abogados',
    canonical: 'https://www.derechgo.com/facturacion-abogados-verifactu/',
    ogImage: '/images/og-facturacion.jpg'
  },
  hero: {
    h1: 'Facturación para Abogados con VeriFactu — Cumple la Normativa sin Complicaciones',
    subtitle: 'DerechGo genera facturas electrónicas en formato FACTURAe, las firma digitalmente y las envía automáticamente a la AEAT. Cumple al 100% con la Ley Antifraude y VeriFactu desde el primer día. Factura por horas, por expediente o por presupuesto cerrado. Controla cobros, gestiona provisiones de fondos y genera informes fiscales automáticamente.',
    cta: { text: 'Factura con VeriFactu →', url: '/register/' }
  },
  verifactu: {
    h2: '¿Qué es VeriFactu y por qué afecta a los abogados?',
    paragraphs: [
      'VeriFactu es el sistema de verificación de facturas establecido por el Real Decreto 1007/2023, en desarrollo de la Ley 11/2021 de medidas de prevención y lucha contra el fraude fiscal (conocida como Ley Antifraude). Esta normativa obliga a todos los profesionales y empresarios en España, incluidos abogados, procuradores y otros profesionales del derecho, a utilizar software de facturación certificado que cumpla una serie de requisitos técnicos específicos.',
      'Los requisitos fundamentales de VeriFactu son tres: primero, que cada factura se genere en formato electrónico estandarizado (FACTURAe); segundo, que los datos de cada factura se transmitan automáticamente a los sistemas de la Agencia Tributaria en el momento de su emisión; y tercero, que los registros de facturación sean inalterables, garantizando la integridad y trazabilidad de la información fiscal.',
      'Si tu despacho sigue emitiendo facturas con Excel, Word, o un programa de facturación que no está certificado para VeriFactu, estás incumpliendo la normativa y expuesto a sanciones que pueden alcanzar los 50.000 euros. No es una cuestión de si vas a tener que adaptarte, sino de cuándo. Y cuanto antes lo hagas, más sencilla será la transición.'
    ]
  },
  problema: {
    h2: 'El problema: facturar como abogado es más complejo de lo que parece',
    paragraphs: [
      'La facturación de un despacho de abogados tiene particularidades que los programas de facturación genéricos no contemplan. Los abogados facturan de formas muy variadas: por horas trabajadas (con distintas tarifas según el abogado o el tipo de trabajo), por expediente completo (presupuesto cerrado), por provisiones de fondos anticipadas, o mediante combinaciones de todos estos métodos.',
      'Además, hay conceptos fiscales específicos del sector legal que deben gestionarse correctamente: suplidos (gastos adelantados por cuenta del cliente que no llevan IVA), provisiones de fondos, retenciones de IRPF diferenciadas y la correcta imputación de ingresos por expediente para el cálculo de rentabilidad.',
      'Gestionar todo esto manualmente o con herramientas no especializadas consume un tiempo desproporcionado. Muchos despachos dedican entre 5 y 10 horas semanales solo a tareas de facturación: generar facturas, enviarlas, hacer seguimiento de cobros, conciliar pagos y preparar la información para la asesoría fiscal.'
    ]
  },
  features: [
    { 
      h3: 'Facturas electrónicas en formato FACTURAe', 
      description: 'DerechGo genera cada factura en el formato electrónico FACTURAe exigido por la normativa VeriFactu. Cada factura incluye firma electrónica avanzada, código QR de verificación, número de serie secuencial inalterable y todos los campos obligatorios según la normativa. El proceso es transparente para ti: creas la factura como siempre (seleccionando el cliente, el expediente y los conceptos) y DerechGo se encarga de todo el proceso técnico.' 
    },
    { 
      h3: 'Envío automático a la Agencia Tributaria', 
      description: 'En el momento en que emites una factura, DerechGo transmite automáticamente los datos al sistema de la AEAT. No necesitas hacer nada manualmente, no hay un paso adicional, no tienes que entrar en ninguna plataforma de la Agencia Tributaria. La transmisión es instantánea y queda registrada con un acuse de recibo que puedes consultar en cualquier momento. Si por alguna razón la transmisión falla (por ejemplo, por una caída del servicio de la AEAT), DerechGo reintenta automáticamente y te notifica del estado.' 
    },
    { 
      h3: 'Facturación flexible adaptada a abogados', 
      description: 'DerechGo entiende cómo facturan los abogados. Configura las modalidades de facturación que uses en tu despacho: facturación por horas trabajadas con el cronómetro integrado de DerechGo (define tarifas diferentes por abogado, por tipo de trabajo o por cliente), facturación por expediente con presupuesto cerrado, facturación mixta (un mínimo fijo más horas adicionales), o cualquier otra combinación. Genera facturas con un solo clic seleccionando las horas o conceptos pendientes de facturar.' 
    },
    { 
      h3: 'Control de cobros y pagos en tiempo real', 
      description: 'El dashboard de facturación de DerechGo te muestra de un vistazo la salud financiera de tu despacho: facturación total del mes, facturas pendientes de cobro, facturas vencidas, antigüedad de la deuda por cliente y previsión de cobros. Configura recordatorios automáticos de pago que se envían al cliente cuando una factura está próxima a vencer o ya ha vencido. Los recordatorios se envían con tu marca y en el tono que tú configures. Los clientes pueden pagar directamente desde el enlace de la factura con tarjeta de crédito (a través de la integración con Stripe) o por transferencia bancaria.' 
    },
    { 
      h3: 'Provisiones de fondos y suplidos', 
      description: 'Gestiona las provisiones de fondos por expediente con total precisión. Cuando un cliente te anticipa fondos para cubrir los gastos de un procedimiento, DerechGo los registra asociados al expediente correspondiente y controla su consumo a medida que se producen los gastos. Los suplidos (gastos adelantados por cuenta del cliente) se registran correctamente diferenciados de los honorarios, con su tratamiento fiscal específico (sin IVA). Al facturar, puedes incluir en la misma factura honorarios, suplidos y consumo de provisión de fondos, cada concepto con su tratamiento fiscal correcto.' 
    },
    { 
      h3: 'Informes fiscales automáticos', 
      description: 'DerechGo genera automáticamente los libros de facturas emitidas y recibidas, los resúmenes trimestrales de IVA e IRPF, y toda la información que tu asesoría fiscal necesita para preparar tus declaraciones. Exporta los datos en formato compatible con los principales programas de contabilidad. Ya no necesitas dedicar horas a preparar la información fiscal al final de cada trimestre: está lista con un clic.' 
    }
  ],
  comparison: {
    h2: 'Antes y después de VeriFactu con DerechGo',
    headers: ['Proceso', 'Sin DerechGo', 'Con DerechGo'],
    rows: [
      ['Generar factura', '10-15 min en Excel/Word', '30 segundos con plantilla ✓'],
      ['Envío a AEAT', 'Manual o inexistente', 'Automático e instantáneo ✓'],
      ['Formato legal', 'No certificado (riesgo)', 'FACTURAe certificado ✓'],
      ['Control cobros', 'Hoja de cálculo manual', 'Dashboard en tiempo real ✓'],
      ['Recordatorios pago', 'Llamadas manuales', 'Automáticos por email ✓'],
      ['Informes fiscales', 'Preparación manual trimestral', 'Generación con 1 clic ✓'],
      ['Cumplimiento legal', 'Riesgo de sanción ✗', '100% cumplimiento VeriFactu ✓']
    ]
  },
  faqs: {
    h2: 'Preguntas frecuentes sobre VeriFactu',
    items: [
      { 
        question: '¿Cuándo entra en vigor VeriFactu para abogados?', 
        answer: 'El Real Decreto 1007/2023 establece que el 1 de julio de 2025 todos los softwares de facturación nuevos deben cumplir con VeriFactu. Para software ya existente, el plazo es el 1 de enero de 2026. Es recomendable adaptarse cuanto antes para evitar problemas de última hora.' 
      },
      { 
        question: '¿Qué pasa si no cumplo con VeriFactu?', 
        answer: 'El incumplimiento se considera una infracción grave según la Ley General Tributaria. Las sanciones pueden ir desde 1.000€ hasta el 2% de la facturación anual del despacho. Además, la AEAT puede considerar irregulares las facturas emitidas con software no certificado.' 
      },
      { 
        question: '¿DerechGo ya está certificado con VeriFactu?', 
        answer: 'Sí. DerechGo cumple al 100% con los requisitos del Real Decreto 1007/2023. El sistema genera facturas en formato FACTURAe, las envía automáticamente a la AEAT en tiempo real y garantiza la inalterabilidad de los registros. La certificación incluye el envío de los registros de facturación a la Agencia Tributaria.' 
      },
      { 
        question: '¿Puedo migrar mis facturas antiguas a DerechGo?', 
        answer: 'Sí, ofrecemos migración gratuita asistida desde cualquier programa de facturación o desde Excel. Importamos tu histórico de facturas, clientes y series de facturación para que no pierdas ningún dato. El proceso típico se completa en 1-2 semanas con soporte dedicado.' 
      },
      { 
        question: '¿VeriFactu afecta a las facturas que emito a particulares?', 
        answer: 'Sí. VeriFactu aplica a TODAS las facturas que emites, independientemente de si el destinatario es una empresa, un autónomo o un particular. No hay excepciones por tipo de cliente ni por importe de la factura.' 
      }
    ]
  },
  cta: {
    h2: 'Empieza a facturar con VeriFactu desde hoy',
    text: 'No esperes a que Hacienda te pida explicaciones. Configura tu facturación en 10 minutos y cumple la normativa automáticamente.',
    button: { text: 'Empezar a facturar →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function FacturacionVerifactuPage() {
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

        {/* VeriFactu Section */}
        <section className="py-16 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.verifactu.h2}</h2>
              <div className="space-y-6">
                {pageContent.verifactu.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="py-16 bg-theme-secondary/20">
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
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">Funcionalidades de facturación en detalle</h2>
            </motion.div>

            <div className="space-y-8">
              {pageContent.features.map((feature, index) => {
                const icons = [FileText, Send, Calculator, CreditCard, Wallet, BarChart3];
                const Icon = icons[index];
                return (
                  <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-theme-secondary/30 rounded-xl p-8 border border-theme/50">
                    <div className="flex items-start gap-6">
                      <div className="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-emerald-500" />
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

        {/* Comparison Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.comparison.h2}</h2>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-theme-card rounded-2xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-emerald-500/10">
                      {pageContent.comparison.headers.map((header, i) => (
                        <th key={i} className="px-6 py-4 text-left font-semibold text-theme-primary">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageContent.comparison.rows.map((row, i) => (
                      <tr key={i} className="border-t border-theme/20">
                        <td className="px-6 py-4 font-medium text-theme-primary">{row[0]}</td>
                        <td className="px-6 py-4 text-theme-secondary">{row[1]}</td>
                        <td className="px-6 py-4 text-emerald-600 font-medium">{row[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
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
