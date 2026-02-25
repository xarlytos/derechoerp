import { motion } from 'framer-motion';
import { Folder, Receipt, Calendar, UserCircle, Cpu, Link } from 'lucide-react';

// Content from derechgo-contenido-v3.json - pillar-page
const featuresContent = {
  title: 'Las 6 funcionalidades principales de DerechGo',
  intro: 'DerechGo sustituye 5 herramientas diferentes con una sola plataforma. Cada funcionalidad está pensada específicamente para la práctica legal en España y ha sido diseñada con la retroalimentación de más de 500 despachos.',
  features: [
    {
      icon: Folder,
      h3: 'Gestión de Expedientes',
      description: 'Organiza todos tus casos en un solo lugar. Cada expediente funciona como un espacio de trabajo completo donde vive toda la información del caso: documentos adjuntos, actuaciones procesales, notas internas, plazos vinculados, facturas asociadas y comunicaciones con el cliente. Búsqueda instantánea por cliente, tipo de caso o número de expediente.',
      link: { text: 'Saber más →', url: '/gestion-expedientes-abogados/' }
    },
    {
      icon: Receipt,
      h3: 'Facturación con VeriFactu',
      description: 'Cumple la normativa antifraude automáticamente. Genera facturas electrónicas en formato FACTURAe, envía a la AEAT y controla cobros y pagos. Facturación por horas, por expediente o presupuesto cerrado. Dashboard de facturación en tiempo real.',
      link: { text: 'Saber más →', url: '/facturacion-abogados-verifactu/' }
    },
    {
      icon: Calendar,
      h3: 'Calendario Judicial y Plazos',
      description: 'No vuelvas a perder un plazo procesal. Calendario inteligente con alertas automáticas en cascada (7 días, 3 días, 1 día, mismo día) por email, push y SMS. Sincronización bidireccional con Google Calendar y Outlook.',
      link: { text: 'Saber más →', url: '/calendario-judicial-plazos/' }
    },
    {
      icon: UserCircle,
      h3: 'Portal del Cliente',
      description: 'Ofrece a tus clientes acceso seguro al estado de sus expedientes, documentos compartidos y mensajería directa. Transparencia que genera confianza y reduce llamadas al despacho. Resultado: 70% menos llamadas de clientes.',
      link: { text: 'Saber más →', url: '/portal-cliente-abogados/' }
    },
    {
      icon: Cpu,
      h3: 'IA Legal Integrada',
      description: 'Redacta escritos con asistencia de IA, analiza contratos, busca jurisprudencia y resume sentencias en segundos. La inteligencia artificial legal que multiplica la productividad de tu despacho. Tus datos nunca salen de la infraestructura de DerechGo.',
      link: { text: 'Saber más →', url: '/ia-legal-abogados/' }
    },
    {
      icon: Link,
      h3: 'Integraciones',
      description: 'Conecta DerechGo con LexNET, Google Workspace, Microsoft 365, Dropbox y firma electrónica. Presenta escritos judiciales directamente desde la plataforma, descarga notificaciones de LexNET, sincroniza calendarios. Todo sin salir de DerechGo.',
      link: { text: 'Ver todas →', url: '/integraciones/' }
    }
  ]
};

export function FeaturesSection() {
  return (
    <section id="caracteristicas" className="py-20 bg-theme-card scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">
            {featuresContent.title}
          </h2>
          <p className="text-lg text-theme-secondary max-w-3xl mx-auto">
            {featuresContent.intro}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuresContent.features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-xl bg-theme-secondary/30 border border-theme/50 hover:border-accent/30 hover:shadow-lg transition-all group"
              >
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-amber-500 transition-colors">
                  <Icon className="w-6 h-6 text-amber-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-semibold text-theme-primary mb-2">{feature.h3}</h3>
                <p className="text-sm text-theme-secondary mb-4">{feature.description}</p>
                <a 
                  href={feature.link.url}
                  className="text-sm text-accent hover:text-accent/80 font-medium inline-flex items-center gap-1"
                >
                  {feature.link.text}
                </a>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
