import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, Mail, Smartphone, Bell, ChevronRight, Save, 
  Loader2, CheckCircle, AlertCircle, X, Info
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { notificacionesService, type ConfigNotificacion, type TipoNotificacion } from '@/services';
import { useToast } from '@/hooks/useToast';

const TIPOS_NOTIFICACION: Record<TipoNotificacion, { label: string; icon: typeof AlertCircle; description: string }> = {
  system: { 
    label: 'Sistema', 
    icon: Settings,
    description: 'Notificaciones sobre actualizaciones y mantenimiento'
  },
  deadline: { 
    label: 'Vencimientos', 
    icon: AlertCircle,
    description: 'Alertas sobre plazos y vencimientos de expedientes'
  },
  task: { 
    label: 'Tareas', 
    icon: CheckCircle,
    description: 'Nuevas tareas asignadas y actualizaciones'
  },
  message: { 
    label: 'Mensajes', 
    icon: Mail,
    description: 'Nuevos mensajes y comunicaciones'
  },
  hearing: { 
    label: 'Audiencias', 
    icon: Info,
    description: 'Recordatorios de audiencias y citas'
  },
  document: { 
    label: 'Documentos', 
    icon: Info,
    description: 'Nuevos documentos compartidos'
  },
  approval: { 
    label: 'Aprobaciones', 
    icon: CheckCircle,
    description: 'Solicitudes de aprobación pendientes'
  },
  expense: { 
    label: 'Gastos', 
    icon: Info,
    description: 'Notificaciones sobre gastos y facturación'
  },
};

export default function ConfigNotificaciones() {
  const { showToast } = useToast();
  const [config, setConfig] = useState<ConfigNotificacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedType, setExpandedType] = useState<TipoNotificacion | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const cargarConfiguracion = async () => {
    try {
      const response = await notificacionesService.getConfiguracion();
      setConfig(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar configuración:', error);
      showToast('Error al cargar la configuración', 'error');
      setLoading(false);
    }
  };

  const toggleEnabled = (tipo: TipoNotificacion) => {
    setConfig(prev => prev.map(c => 
      c.tipo === tipo ? { ...c, enabled: !c.enabled } : c
    ));
    setHasChanges(true);
  };

  const toggleChannel = (tipo: TipoNotificacion, channel: 'email' | 'push' | 'sms') => {
    setConfig(prev => prev.map(c => 
      c.tipo === tipo ? { ...c, [channel]: !c[channel] } : c
    ));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await notificacionesService.actualizarConfiguracion(config);
      showToast('Configuración guardada correctamente', 'success');
      setHasChanges(false);
    } catch (error) {
      console.error('Error al guardar:', error);
      showToast('Error al guardar la configuración', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    cargarConfiguracion();
    setHasChanges(false);
    showToast('Configuración restaurada', 'info');
  };

  if (loading) {
    return (
      <AppLayout title="Configuración" subtitle="Notificaciones">
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      title="Configuración de Notificaciones"
      subtitle="Personaliza cómo recibes tus alertas"
      headerActions={
        <div className="flex items-center gap-2">
          {hasChanges && (
            <>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-theme-secondary hover:text-theme-primary transition-colors"
              >
                Descartar
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Guardar
                  </>
                )}
              </button>
            </>
          )}
        </div>
      }
    >
      <div className="max-w-3xl mx-auto p-6">
        {/* Info banner */}
        <div className="mb-6 p-4 bg-accent/10 border border-accent/20 rounded-xl flex items-start gap-3">
          <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-accent">Nota importante</p>
            <p className="text-sm text-theme-secondary mt-1">
              Las notificaciones urgentes siempre se enviarán por todos los canales activos, 
              independientemente de tu configuración.
            </p>
          </div>
        </div>

        {/* Lista de configuraciones */}
        <div className="space-y-3">
          {config.map((item) => {
            const tipoInfo = TIPOS_NOTIFICACION[item.tipo];
            const Icon = tipoInfo.icon;
            const isExpanded = expandedType === item.tipo;

            return (
              <motion.div
                key={item.tipo}
                layout
                className={`bg-theme-secondary border rounded-xl overflow-hidden transition-colors ${
                  item.enabled ? 'border-theme' : 'border-transparent opacity-60'
                }`}
              >
                <button
                  onClick={() => setExpandedType(isExpanded ? null : item.tipo)}
                  className="w-full flex items-center gap-4 p-4"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    item.enabled ? 'bg-accent/20' : 'bg-theme-tertiary'
                  }`}>
                    <Icon className={`w-5 h-5 ${item.enabled ? 'text-accent' : 'text-theme-tertiary'}`} />
                  </div>
                  
                  <div className="flex-1 text-left">
                    <h4 className="font-medium text-theme-primary">{tipoInfo.label}</h4>
                    <p className="text-xs text-theme-secondary">{tipoInfo.description}</p>
                  </div>

                  {/* Toggle de activación */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleEnabled(item.tipo);
                    }}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      item.enabled ? 'bg-accent' : 'bg-theme-hover'
                    }`}
                  >
                    <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      item.enabled ? 'translate-x-6' : 'translate-x-0'
                    }`} />
                  </button>
                </button>

                <AnimatePresence>
                  {item.enabled && isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-theme"
                    >
                      <div className="p-4 pl-18">
                        <p className="text-sm text-theme-secondary mb-3">Canales de notificación</p>
                        
                        <div className="flex gap-4">
                          {[
                            { key: 'email', icon: Mail, label: 'Email' },
                            { key: 'push', icon: Bell, label: 'Push' },
                            { key: 'sms', icon: Smartphone, label: 'SMS' },
                          ].map(({ key, icon: ChannelIcon, label }) => (
                            <label
                              key={key}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={item[key as keyof ConfigNotificacion] as boolean}
                                onChange={() => toggleChannel(item.tipo, key as 'email' | 'push' | 'sms')}
                                className="w-4 h-4 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
                              />
                              <ChannelIcon className="w-4 h-4 text-theme-secondary" />
                              <span className="text-sm text-theme-secondary">{label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Resumen */}
        <div className="mt-6 p-4 bg-theme-secondary border border-theme rounded-xl">
          <h4 className="font-medium text-theme-primary mb-3">Resumen</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">
                {config.filter(c => c.enabled).length}
              </p>
              <p className="text-sm text-theme-secondary">Activas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">
                {config.filter(c => c.email).length}
              </p>
              <p className="text-sm text-theme-secondary">Por email</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">
                {config.filter(c => c.push).length}
              </p>
              <p className="text-sm text-theme-secondary">Push</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
