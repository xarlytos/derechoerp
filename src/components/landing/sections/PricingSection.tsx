import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';

// Content from derechgo-contenido-v3.json - pillar-page pricing_preview
const pricingContent = {
  title: 'Planes y precios',
  intro: 'DerechGo funciona por módulos contratables con tres planes adaptados al tamaño de tu despacho. Todos los planes incluyen soporte, actualizaciones y la IA Legal completa. Sin permanencia: cancela cuando quieras.',
  plans: [
    {
      name: 'Starter',
      price: '29€/mes',
      price_annual: '23€/mes',
      savings_annual: 'Ahorra 72€',
      users: 'Hasta 3',
      storage: '10 GB',
      ideal: 'Abogados autónomos y despachos unipersonales',
      features: [
        'Expedientes ilimitados',
        'Facturación VeriFactu',
        'Calendario judicial',
        'Control de tiempo',
        'IA Legal completa',
        'Gestión documental'
      ],
      support: 'Email (24h respuesta)',
      popular: false
    },
    {
      name: 'Professional',
      price: '59€/mes',
      price_annual: '47€/mes',
      savings_annual: 'Ahorra 144€',
      users: 'Hasta 8',
      storage: '50 GB',
      ideal: 'Despachos de 2 a 5 abogados',
      features: [
        'Todo lo del Starter',
        'Portal del cliente',
        'Integración con LexNET',
        'Informes avanzados'
      ],
      support: 'Prioritario: chat + teléfono (4h respuesta)',
      popular: true
    },
    {
      name: 'Enterprise',
      price: '99€/mes',
      price_annual: '79€/mes',
      savings_annual: 'Ahorra 240€',
      users: 'Ilimitados',
      storage: 'Ilimitado',
      ideal: 'Bufetes medianos y grandes',
      features: [
        'Todo lo del Professional',
        'Multi-departamento',
        'API completa',
        'SSO',
        'SLA garantizado',
        'Gestor de cuenta dedicado'
      ],
      support: 'Dedicado: gestor de cuenta (1h respuesta)',
      popular: false
    }
  ],
  guarantee: '30 días de garantía de satisfacción. Si no estás contento, te devolvemos el dinero sin preguntas.',
  link: { text: 'Ver comparativa completa de módulos →', url: '/precios/' }
};

export function PricingSection() {
  return (
    <section id="precios" className="py-20 bg-theme-secondary/20 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">
            {pricingContent.title}
          </h2>
          <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
            {pricingContent.intro}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {pricingContent.plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`rounded-2xl p-8 ${
                plan.popular
                  ? 'bg-theme-secondary text-theme-primary ring-4 ring-amber-500/20'
                  : 'bg-theme-card border border-theme'
              }`}
            >
              {plan.popular && (
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-accent text-theme-primary rounded-full text-sm font-medium mb-4">
                  <Sparkles className="w-4 h-4" />
                  Más popular
                </div>
              )}
              
              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
              <p className="text-sm text-theme-secondary mb-4">{plan.ideal}</p>
              
              <div className="mb-2">
                <span className="text-4xl font-bold">{plan.price}</span>
              </div>
              <div className="text-sm text-theme-tertiary mb-4">
                {plan.price_annual} si pagas anualmente · {plan.savings_annual}
              </div>

              <div className="mb-4 text-sm">
                <div className="flex justify-between py-2 border-b border-theme/30">
                  <span className="text-theme-secondary">Usuarios:</span>
                  <span className="font-medium">{plan.users}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-theme/30">
                  <span className="text-theme-secondary">Almacenamiento:</span>
                  <span className="font-medium">{plan.storage}</span>
                </div>
              </div>
              
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className={`w-5 h-5 ${plan.popular ? 'text-accent' : 'text-green-500'}`} />
                    <span className="text-theme-secondary text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <div className="mb-6 p-3 bg-theme-tertiary/50 rounded-lg text-sm">
                <span className="text-theme-tertiary">Soporte: </span>
                <span className="text-theme-secondary">{plan.support}</span>
              </div>

              <button
                className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                  plan.popular
                    ? 'bg-accent text-theme-primary hover:bg-accent/90'
                    : 'bg-theme-secondary text-theme-primary hover:bg-theme-tertiary'
                }`}
              >
                Empezar prueba
              </button>
            </motion.div>
          ))}
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-theme-secondary mb-4">{pricingContent.guarantee}</p>
          <a 
            href={pricingContent.link.url}
            className="text-accent hover:text-accent/80 font-medium inline-flex items-center gap-1"
          >
            {pricingContent.link.text}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
