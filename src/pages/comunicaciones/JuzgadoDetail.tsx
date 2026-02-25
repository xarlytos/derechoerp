import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, Phone, Mail, MapPin, ArrowLeft, Send, 
  Clock, CheckCircle, AlertCircle, FileText, ChevronRight,
  Loader2, ExternalLink
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { juzgadosService, type Juzgado, type ComunicacionJuzgado } from '@/services';
import { useToast } from '@/hooks/useToast';

export default function JuzgadoDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [juzgado, setJuzgado] = useState<Juzgado | null>(null);
  const [comunicaciones, setComunicaciones] = useState<ComunicacionJuzgado[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'comunicaciones'>('info');

  useEffect(() => {
    if (id) {
      cargarJuzgado();
      cargarComunicaciones();
    }
  }, [id]);

  const cargarJuzgado = async () => {
    try {
      const response = await juzgadosService.getJuzgadoById(id!);
      setJuzgado(response.data);
    } catch (error) {
      console.error('Error al cargar juzgado:', error);
      showToast('Error al cargar el juzgado', 'error');
    }
  };

  const cargarComunicaciones = async () => {
    try {
      const response = await juzgadosService.getComunicacionesPorJuzgado(id!);
      setComunicaciones(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar comunicaciones:', error);
      setLoading(false);
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'respondido': return 'text-emerald-400';
      case 'en_proceso': return 'text-blue-400';
      case 'pendiente': return 'text-amber-400';
      case 'archivado': return 'text-theme-tertiary';
      default: return 'text-theme-secondary';
    }
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case 'respondido': return CheckCircle;
      case 'en_proceso': return Clock;
      case 'pendiente': return AlertCircle;
      default: return FileText;
    }
  };

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case 'urgente': return 'bg-red-500/20 text-red-400';
      case 'alta': return 'bg-orange-500/20 text-orange-400';
      case 'normal': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-theme-tertiary text-theme-secondary';
    }
  };

  if (loading) {
    return (
      <AppLayout title="Juzgado" subtitle="Cargando...">
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  if (!juzgado) {
    return (
      <AppLayout title="Error" subtitle="Juzgado no encontrado">
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <Building2 className="w-16 h-16 text-theme-tertiary mb-4" />
          <h2 className="text-xl font-semibold text-theme-primary mb-2">Juzgado no encontrado</h2>
          <button
            onClick={() => navigate('/comunicaciones/juzgados')}
            className="mt-4 px-6 py-2 bg-accent text-slate-950 rounded-xl font-medium"
          >
            Volver a juzgados
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      title={juzgado.nombre}
      subtitle={`${juzgado.ciudad} • ${juzgado.tipo}`}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/comunicaciones/juzgados/nueva-comunicacion', { 
              state: { juzgadoId: juzgado.id } 
            })}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Nueva Comunicación</span>
          </button>
        </div>
      }
    >
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/comunicaciones/juzgados')}
            className="flex items-center gap-2 text-theme-secondary hover:text-theme-primary transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a juzgados
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-theme mb-6">
          {[
            { id: 'info', label: 'Información' },
            { id: 'comunicaciones', label: 'Comunicaciones', count: comunicaciones.length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-accent text-accent'
                  : 'border-transparent text-theme-secondary hover:text-theme-primary'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="px-2 py-0.5 text-xs bg-theme-tertiary rounded-full">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'info' ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Información principal */}
            <div className="bg-theme-secondary border border-theme rounded-2xl p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 bg-theme-tertiary rounded-2xl flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-accent" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-theme-primary mb-1">{juzgado.nombre}</h2>
                  <p className="text-theme-secondary">{juzgado.tipo}</p>
                </div>
              </div>

              <div className="space-y-4">
                {juzgado.direccion && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-theme-tertiary mt-0.5" />
                    <div>
                      <p className="text-sm text-theme-secondary">Dirección</p>
                      <p className="text-theme-primary">{juzgado.direccion}</p>
                      {(juzgado.codigoPostal || juzgado.ciudad) && (
                        <p className="text-theme-secondary text-sm">
                          {juzgado.codigoPostal} {juzgado.ciudad}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {juzgado.telefono && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-theme-tertiary" />
                    <div>
                      <p className="text-sm text-theme-secondary">Teléfono</p>
                      <a 
                        href={`tel:${juzgado.telefono}`}
                        className="text-theme-primary hover:text-accent transition-colors"
                      >
                        {juzgado.telefono}
                      </a>
                    </div>
                  </div>
                )}

                {juzgado.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-theme-tertiary" />
                    <div>
                      <p className="text-sm text-theme-secondary">Email</p>
                      <a 
                        href={`mailto:${juzgado.email}`}
                        className="text-theme-primary hover:text-accent transition-colors"
                      >
                        {juzgado.email}
                      </a>
                    </div>
                  </div>
                )}

                {juzgado.numeroJuzgado && (
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-theme-tertiary" />
                    <div>
                      <p className="text-sm text-theme-secondary">Número de Juzgado</p>
                      <p className="text-theme-primary">{juzgado.numeroJuzgado}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Estadísticas */}
            <div className="bg-theme-secondary border border-theme rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Resumen</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <p className="text-3xl font-bold text-accent">{comunicaciones.length}</p>
                  <p className="text-sm text-theme-secondary">Comunicaciones</p>
                </div>
                
                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <p className="text-3xl font-bold text-accent">
                    {comunicaciones.filter(c => c.tipo === 'enviado').length}
                  </p>
                  <p className="text-sm text-theme-secondary">Enviados</p>
                </div>
                
                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <p className="text-3xl font-bold text-accent">
                    {comunicaciones.filter(c => c.tipo === 'recibido').length}
                  </p>
                  <p className="text-sm text-theme-secondary">Recibidos</p>
                </div>
                
                <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                  <p className="text-3xl font-bold text-amber-400">
                    {comunicaciones.filter(c => c.estado === 'pendiente').length}
                  </p>
                  <p className="text-sm text-theme-secondary">Pendientes</p>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {comunicaciones.length === 0 ? (
              <div className="text-center py-12 bg-theme-secondary border border-theme rounded-2xl">
                <Send className="w-12 h-12 text-theme-tertiary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-theme-primary mb-2">Sin comunicaciones</h3>
                <p className="text-theme-secondary mb-4">No hay comunicaciones registradas con este juzgado</p>
                <button
                  onClick={() => navigate('/comunicaciones/juzgados/nueva-comunicacion', { 
                    state: { juzgadoId: juzgado.id } 
                  })}
                  className="px-4 py-2 bg-accent text-slate-950 rounded-xl font-medium"
                >
                  Crear primera comunicación
                </button>
              </div>
            ) : (
              comunicaciones.map((com) => {
                const EstadoIcon = getEstadoIcon(com.estado);
                return (
                  <div
                    key={com.id}
                    onClick={() => navigate(`/comunicaciones/juzgados/comunicacion/${com.id}`)}
                    className="bg-theme-secondary border border-theme rounded-xl p-4 hover:border-accent/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`mt-1 ${getEstadoColor(com.estado)}`}>
                        <EstadoIcon className="w-5 h-5" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-medium text-theme-primary truncate">{com.asunto}</h3>
                          <span className={`px-2 py-0.5 text-xs rounded-full ${getPrioridadColor(com.prioridad)}`}>
                            {com.prioridad}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-theme-secondary">
                            Exp: {com.expediente.numeroExpediente}
                          </span>
                          <span className={`text-xs ${getEstadoColor(com.estado)}`}>
                            {com.estado.replace('_', ' ')}
                          </span>
                        </div>
                        
                        <p className="text-xs text-theme-tertiary mt-2">
                          {new Date(com.createdAt).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                      
                      <ChevronRight className="w-5 h-5 text-theme-tertiary" />
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
