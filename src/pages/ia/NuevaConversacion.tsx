// M11 - IA Legal: Nueva Conversación
// Inicio de nueva conversación con el asistente IA

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, ArrowLeft, MessageSquare, Clock, BookOpen,
  Briefcase, FileText, Scale, ChevronRight
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService } from '@/services/iaService';
import { useToast } from '@/components/ui/Toast';

const sugerenciasIniciales = [
  { 
    icon: BookOpen, 
    titulo: 'Consulta legislativa', 
    descripcion: 'Pregunta sobre artículos, leyes o normativa',
    ejemplo: '¿Qué dice el artículo 49 del Estatuto de los Trabajadores?' 
  },
  { 
    icon: Scale, 
    titulo: 'Análisis de jurisprudencia', 
    descripcion: 'Busca sentencias y resoluciones relevantes',
    ejemplo: 'Busca jurisprudencia sobre despido improcedente' 
  },
  { 
    icon: FileText, 
    titulo: 'Redacción de documentos', 
    descripcion: 'Obtén ayuda para redactar escritos',
    ejemplo: 'Ayúdame a redactar una demanda laboral' 
  },
  { 
    icon: Briefcase, 
    titulo: 'Análisis de caso', 
    descripcion: 'Analiza un caso específico',
    ejemplo: 'Analiza este caso de incumplimiento contractual' 
  },
];

const conversacionesRecientes = [
  { id: '1', titulo: 'Análisis de contrato laboral', fecha: 'Hace 2 horas' },
  { id: '2', titulo: 'Demanda por despido', fecha: 'Ayer' },
  { id: '3', titulo: 'Cláusulas suelo', fecha: 'Hace 3 días' },
];

export default function NuevaConversacion() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [mensajeInicial, setMensajeInicial] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const iniciarConversacion = async (mensaje?: string) => {
    const mensajeAEnviar = mensaje || mensajeInicial;
    if (!mensajeAEnviar.trim()) return;

    setIsLoading(true);
    try {
      // Crear nueva conversación
      const conversacion = await iaService.crearConversacion();
      
      // Enviar primer mensaje
      await iaService.enviarMensaje(mensajeAEnviar, conversacion.id);
      
      // Redirigir al chat
      navigate(`/ia/chat/${conversacion.id}`);
      
      showToast({
        type: 'success',
        title: 'Conversación iniciada',
        message: 'Tu conversación con el asistente IA ha comenzado',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo iniciar la conversación. Intenta de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const usarSugerencia = (ejemplo: string) => {
    setMensajeInicial(ejemplo);
  };

  const continuarConversacion = (id: string) => {
    navigate(`/ia/chat/${id}`);
  };

  return (
    <AppLayout title="Nueva Conversación" subtitle="Inicia una conversación con el asistente IA">
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/ia/chat')}
            className="p-2 hover:bg-theme-tertiary rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Nueva Conversación</h1>
            <p className="text-theme-secondary">Inicia una conversación con tu asistente legal de IA</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input inicial */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-theme-card border border-theme rounded-xl p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-accent to-purple-500 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-theme-primary">¿En qué puedo ayudarte?</h2>
                  <p className="text-sm text-theme-muted">Describe tu consulta legal o situación</p>
                </div>
              </div>

              <textarea
                value={mensajeInicial}
                onChange={(e) => setMensajeInicial(e.target.value)}
                placeholder="Escribe tu consulta legal..."
                rows={4}
                className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent resize-none"
              />

              <div className="flex justify-end mt-4">
                <button
                  onClick={() => iniciarConversacion()}
                  disabled={!mensajeInicial.trim() || isLoading}
                  className="px-6 py-3 bg-gradient-to-r from-accent to-purple-500 text-white font-medium rounded-xl hover:from-accent-hover hover:to-purple-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Iniciando...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-5 h-5" />
                      Iniciar Conversación
                    </>
                  )}
                </button>
              </div>
            </motion.div>

            {/* Sugerencias */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="font-semibold text-theme-primary mb-4">Sugerencias de inicio</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sugerenciasIniciales.map((sugerencia, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.05 }}
                    onClick={() => usarSugerencia(sugerencia.ejemplo)}
                    className="text-left p-4 bg-theme-card border border-theme rounded-xl hover:border-accent/50 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                        <sugerencia.icon className="w-5 h-5 text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-theme-primary">{sugerencia.titulo}</h4>
                        <p className="text-sm text-theme-secondary mb-2">{sugerencia.descripcion}</p>
                        <p className="text-xs text-theme-muted truncate">"{sugerencia.ejemplo}"</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-theme-muted flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Conversaciones recientes */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-theme-card border border-theme rounded-xl p-4"
            >
              <h3 className="font-semibold text-theme-primary mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Conversaciones recientes
              </h3>
              
              <div className="space-y-2">
                {conversacionesRecientes.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => continuarConversacion(conv.id)}
                    className="w-full text-left p-3 rounded-xl hover:bg-theme-tertiary transition-colors group"
                  >
                    <p className="font-medium text-theme-primary text-sm group-hover:text-accent transition-colors">
                      {conv.titulo}
                    </p>
                    <p className="text-xs text-theme-muted mt-1">{conv.fecha}</p>
                  </button>
                ))}
              </div>

              <button
                onClick={() => navigate('/ia/chat/historial')}
                className="w-full mt-4 py-2 text-sm text-accent hover:bg-accent/10 rounded-xl transition-colors"
              >
                Ver todo el historial
              </button>
            </motion.div>

            {/* Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-accent/10 to-purple-500/10 border border-accent/20 rounded-xl p-4"
            >
              <h3 className="font-semibold text-theme-primary mb-3">💡 Consejos</h3>
              <ul className="space-y-2 text-sm text-theme-secondary">
                <li className="flex gap-2">
                  <span className="text-accent">•</span>
                  Sé específico en tus consultas
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">•</span>
                  Proporciona contexto del caso
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">•</span>
                  Menciona la jurisdicción relevante
                </li>
                <li className="flex gap-2">
                  <span className="text-accent">•</span>
                  Verifica siempre la información
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
