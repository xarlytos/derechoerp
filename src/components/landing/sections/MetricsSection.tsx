import { motion } from 'framer-motion';
import { Clock, TrendingUp, Timer, Users } from 'lucide-react';

// Content from derechgo-contenido-v3.json - pillar-page metrics
const metricsContent = {
  title: 'Resultados reales de despachos que usan DerechGo',
  intro: 'Los números hablan por sí solos. Los despachos que migran a DerechGo experimentan una transformación medible en su productividad y rentabilidad:',
  metrics: [
    {
      icon: Clock,
      value: '60%',
      label: 'menos tiempo en administración',
      detail: 'Las automatizaciones de DerechGo (facturación con un clic, alertas de plazos, plantillas de documentos, portal del cliente) eliminan las tareas repetitivas que consumen tu jornada.'
    },
    {
      icon: TrendingUp,
      value: '3x',
      label: 'más productividad por abogado',
      detail: 'Al centralizar toda la información en un solo lugar y contar con IA como asistente, cada abogado dedica más tiempo a lo que realmente importa: sus clientes y sus casos.'
    },
    {
      icon: Timer,
      value: '10h',
      label: 'ahorradas por semana',
      detail: 'Eso son más de 500 horas al año que puedes dedicar a captar nuevos clientes, mejorar tu servicio o simplemente irte a casa más temprano.'
    },
    {
      icon: Users,
      value: '500+',
      label: 'despachos en toda España',
      detail: 'Más de 500 despachos ya confían en DerechGo para gestionar su día a día, con una valoración media de 4,8 sobre 5.'
    }
  ]
};

export function MetricsSection() {
  return (
    <section id="metricas" className="py-20 bg-theme-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">
            {metricsContent.title}
          </h2>
          <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
            {metricsContent.intro}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {metricsContent.metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-theme-secondary to-theme-tertiary p-8 rounded-xl text-theme-primary"
              >
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <div className="text-4xl font-bold text-accent mb-2">
                  {metric.value}
                </div>
                <p className="text-theme-primary font-semibold mb-2">{metric.label}</p>
                <p className="text-sm text-theme-secondary">{metric.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
