import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

// FAQs basadas en el contenido de derechgo-contenido-v3.json
const faqsContent = [
  {
    question: '¿Qué es un software de gestión para abogados?',
    answer: 'Un software de gestión para abogados es una plataforma tecnológica que centraliza y automatiza todas las operaciones administrativas de un despacho jurídico. Desde la organización de expedientes judiciales hasta la facturación electrónica, pasando por el control de plazos procesales, la comunicación con clientes y la gestión documental. A diferencia de herramientas genéricas como Excel, está diseñado específicamente para los flujos de trabajo legales y la normativa española vigente.'
  },
  {
    question: '¿Cumple DerechGo con VeriFactu?',
    answer: 'Sí, DerechGo cumple al 100% con VeriFactu. Genera facturas electrónicas en formato FACTURAe, las envía automáticamente a la AEAT y garantiza la inalterabilidad de los registros. No es un parche ni una actualización de última hora: la facturación VeriFactu forma parte del núcleo de DerechGo desde su diseño.'
  },
  {
    question: '¿La IA Legal está incluida en todos los planes?',
    answer: 'Sí, la IA Legal está incluida en todos los planes de DerechGo sin coste adicional. Puedes generar borradores de escritos, analizar contratos, buscar jurisprudencia y resume sentencias. La IA opera dentro de la infraestructura de DerechGo en la UE: tus datos nunca salen de nuestros servidores ni se usan para entrenar el modelo.'
  },
  {
    question: '¿Hay permanencia en los contratos?',
    answer: 'No. DerechGo no tiene permanencia en ninguno de sus planes. Puedes cancelar cuando quieras sin penalización. Ofrecemos 30 días de garantía de satisfacción: si no estás contento, te devolvemos el dinero sin preguntas.'
  },
  {
    question: '¿Cuánto tarda la migración desde otro software?',
    answer: 'La migración típica desde Excel, MN Program u otro software se completa en 1-2 semanas. Incluimos soporte de migración gratuito y asistido. Para planes Enterprise, ofrecemos onboarding personalizado con formación para todo el equipo.'
  },
  {
    question: '¿Puedo usar DerechGo con el Kit Digital?',
    answer: 'Sí, DerechGo es compatible con la subvención Kit Digital para despachos de abogados. Te ayudamos con el proceso de solicitud y proporcionamos toda la documentación necesaria.'
  }
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-theme-secondary/20 scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">
            Preguntas Frecuentes
          </h2>
          <p className="text-lg text-theme-secondary">
            Todo lo que necesitas saber sobre DerechGo
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqsContent.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-theme-card rounded-xl border border-theme overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-theme-secondary/20 transition-colors"
              >
                <span className="font-semibold text-theme-primary pr-4">{faq.question}</span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-theme-tertiary flex-shrink-0" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-6 pb-4 text-theme-secondary leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
