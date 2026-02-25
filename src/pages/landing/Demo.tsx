import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Play, MousePointer, Video, Send } from 'lucide-react';
import { useState } from 'react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - demo page (lines 1759-1849)
const pageContent = {
  seo: {
    title: 'Demo DerechGo | Descubre el Software en Acción',
    description: 'Solicita una demo personalizada de DerechGo o explora el demo interactivo. Descubre cómo DerechGo puede transformar tu despacho de abogados.',
    keywords: 'demo software abogados',
    canonical: 'https://www.derechgo.com/demo/',
    ogImage: '/images/og-demo.jpg'
  },
  hero: {
    h1: 'Descubre DerechGo en Acción',
    subtitle: 'La mejor forma de entender lo que DerechGo puede hacer por tu despacho es verlo funcionando. Tienes dos opciones: explora nuestro demo interactivo a tu ritmo con datos de ejemplo, o solicita una demo personalizada donde nuestro equipo te muestra las funcionalidades que más te interesan y responde a todas tus preguntas en directo.',
    cta1: { text: 'Explorar demo interactivo →', url: '/register/' },
    cta2: { text: 'Solicitar demo personalizada', url: '#formulario-demo' }
  },
  demoInteractivo: {
    h2: 'Demo interactivo: prueba por tu cuenta',
    paragraphs: [
      'Accede a una versión completa de DerechGo con datos de ejemplo precargados: expedientes ficticios, facturas de muestra, plazos simulados y documentos de ejemplo. Explora todas las funcionalidades sin compromisos, a tu ritmo y desde cualquier dispositivo. No necesitas registrarte ni dar tu tarjeta de crédito.'
    ],
    cta: { text: 'Iniciar demo interactiva →', url: '/register/' }
  },
  formulario: {
    h2: 'Demo personalizada: te lo mostramos en directo',
    description: 'Si prefieres que nuestro equipo te guíe por la plataforma, solicita una demo personalizada. En una videollamada de 30 minutos, te mostramos las funcionalidades que más te interesan, respondemos a tus preguntas y te explicamos cómo DerechGo se adaptaría a las necesidades específicas de tu despacho.'
  },
  videoDemo: {
    h2: 'Vídeo demo: 3 minutos para entenderlo todo',
    description: 'Si solo tienes 3 minutos, mira nuestro vídeo demo. En menos de 3 minutos verás el dashboard principal, la gestión de expedientes, la facturación con VeriFactu, el calendario judicial, el portal del cliente y la IA Legal en acción.',
    placeholder: 'Vídeo demo próximamente'
  }
};

export default function DemoPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    despacho: '',
    mensaje: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Enviar al backend real
      const response = await fetch(`${API_URL}/crm/leads/public`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Error al enviar la solicitud');
      }
      
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({ nombre: '', email: '', telefono: '', despacho: '', mensaje: '' });
      
    } catch (error) {
      console.error('Error al enviar:', error);
      setIsSubmitting(false);
      alert('Hubo un error al enviar la solicitud. Por favor, inténtalo de nuevo.');
    }
  };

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
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl text-center mx-auto">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-10 max-w-3xl mx-auto">{pageContent.hero.subtitle}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.a href={pageContent.hero.cta1.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                  <MousePointer className="w-5 h-5" />
                  {pageContent.hero.cta1.text}
                </motion.a>
                <motion.a href={pageContent.hero.cta2.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-theme-card text-theme-primary font-semibold text-lg rounded-xl border border-theme hover:bg-theme-secondary transition-colors shadow-lg">
                  <Play className="w-5 h-5" />
                  {pageContent.hero.cta2.text}
                </motion.a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Demo Interactivo Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <div className="inline-flex items-center gap-2 mb-4">
                  <MousePointer className="w-6 h-6 text-accent" />
                  <h2 className="text-3xl md:text-4xl font-bold text-theme-primary">{pageContent.demoInteractivo.h2}</h2>
                </div>
                
                <div className="space-y-4 mb-8">
                  {pageContent.demoInteractivo.paragraphs.map((p, i) => (
                    <p key={i} className="text-lg text-theme-secondary">{p}</p>
                  ))}
                </div>
                
                <motion.a href={pageContent.demoInteractivo.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg">
                  {pageContent.demoInteractivo.cta.text}<ArrowRight className="w-5 h-5" />
                </motion.a>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20"
              >
                <div className="bg-theme-card rounded-xl p-6 shadow-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-theme-secondary/50 rounded w-3/4" />
                    <div className="h-4 bg-theme-secondary/50 rounded w-1/2" />
                    <div className="h-4 bg-theme-secondary/50 rounded w-5/6" />
                    <div className="h-20 bg-accent/10 rounded-lg mt-4 flex items-center justify-center">
                      <span className="text-accent font-medium">Demo interactiva</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Formulario Section */}
        <section id="formulario-demo" className="py-20 bg-theme-secondary/20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.formulario.h2}</h2>
              <p className="text-lg text-theme-secondary">{pageContent.formulario.description}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-theme-card rounded-2xl p-8 shadow-xl border border-theme/50"
            >
              {isSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold text-theme-primary mb-2">¡Solicitud enviada!</h3>
                  <p className="text-theme-secondary">Nuestro equipo se pondrá en contacto contigo en las próximas 24-48 horas.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">Nombre completo</label>
                      <input
                        type="text"
                        required
                        placeholder="Tu nombre"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        className="w-full px-4 py-3 bg-theme-secondary/50 border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:ring-2 focus:ring-accent/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">Email profesional</label>
                      <input
                        type="email"
                        required
                        placeholder="tu@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 bg-theme-secondary/50 border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:ring-2 focus:ring-accent/50"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">Teléfono</label>
                      <input
                        type="tel"
                        placeholder="+34 600 000 000"
                        value={formData.telefono}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        className="w-full px-4 py-3 bg-theme-secondary/50 border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:ring-2 focus:ring-accent/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-2">Tamaño del despacho</label>
                      <select
                        required
                        value={formData.despacho}
                        onChange={(e) => setFormData({ ...formData, despacho: e.target.value })}
                        className="w-full px-4 py-3 bg-theme-secondary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:ring-2 focus:ring-accent/50"
                      >
                        <option value="">Selecciona una opción</option>
                        <option value="1">1 abogado</option>
                        <option value="2-5">2-5 abogados</option>
                        <option value="5-15">5-15 abogados</option>
                        <option value="16+">15+ abogados</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-2">¿Qué te gustaría ver en la demo?</label>
                    <textarea
                      rows={4}
                      placeholder="Cuéntanos sobre tus necesidades específicas..."
                      value={formData.mensaje}
                      onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })}
                      className="w-full px-4 py-3 bg-theme-secondary/50 border border-theme rounded-xl text-theme-primary placeholder:text-theme-tertiary focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    className="w-full py-4 bg-accent text-white font-semibold text-lg rounded-xl hover:bg-accent/90 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        Solicitar demo personalizada →
                        <Send className="w-5 h-5" />
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </div>
        </section>

        {/* Video Demo Section */}
        <section className="py-20 bg-accent/5">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <div className="inline-flex items-center gap-2 mb-4">
                <Video className="w-6 h-6 text-accent" />
                <h2 className="text-3xl md:text-4xl font-bold text-theme-primary">{pageContent.videoDemo.h2}</h2>
              </div>
              <p className="text-lg text-theme-secondary">{pageContent.videoDemo.description}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-theme-card rounded-2xl aspect-video flex items-center justify-center shadow-xl border border-theme/50"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Play className="w-10 h-10 text-accent ml-1" />
                </div>
                <p className="text-theme-secondary text-lg">{pageContent.videoDemo.placeholder}</p>
              </div>
            </motion.div>
          </div>
        </section>
        
        <LandingFooter />
      </div>
    </>
  );
}
