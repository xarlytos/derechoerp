// M13 - Integraciones: Configuración Office 365
// Página de configuración de Microsoft 365

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Cloud, ArrowLeft, Save, RefreshCw, Mail, Calendar, 
  HardDrive, ToggleLeft, ToggleRight, CheckCircle
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { integracionesService, type Integracion } from '@/services/integracionesService';
import { toast } from 'sonner';

export default function ConfigOffice() {
  const navigate = useNavigate();
  const [integracion, setIntegracion] = useState<Integracion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  
  const [config, setConfig] = useState({
    syncEmails: true,
    syncCalendar: true,
    syncDrive: false,
    autoSync: true,
    syncInterval: '30',
    emailNotifications: true,
    calendarNotifications: true,
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const integraciones = await integracionesService.getIntegraciones({ tipo: 'MICROSOFT' });
      
      if (integraciones.length > 0) {
        setIntegracion(integraciones[0]);
        // Cargar configuración si existe
        if (integraciones[0].configuracion) {
          setConfig(prev => ({
            ...prev,
            ...integraciones[0].configuracion,
          }));
        }
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al cargar configuración');
    } finally {
      setCargando(false);
    }
  };

  const handleSave = async () => {
    if (!integracion) return;
    
    try {
      setGuardando(true);
      await integracionesService.updateIntegracion(integracion.id, {
        configuracion: config,
      });
      toast.success('Configuración guardada correctamente');
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al guardar: ' + error.message);
    } finally {
      setGuardando(false);
    }
  };

  const toggleOption = (key: keyof typeof config) => {
    setConfig(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (cargando) {
    return (
      <AppLayout title="Configuración Office" subtitle="Ajustes de Microsoft 365">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-theme-secondary">Cargando...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Configuración Office" subtitle="Ajustes de Microsoft 365">
      <div className="p-6 max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/integraciones/office')}
            className="p-2 hover:bg-theme-tertiary rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">Configuración Office 365</h1>
              <p className="text-theme-secondary">Ajustes de sincronización</p>
            </div>
          </div>
        </div>

        {integracion?.estado !== 'CONECTADO' && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6">
            <p className="text-amber-400">
              Debes conectar Microsoft 365 primero para acceder a la configuración.
            </p>
            <button
              onClick={() => navigate('/integraciones/office')}
              className="mt-2 text-accent hover:underline"
            >
              Ir a conectar
            </button>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-theme-card border border-theme rounded-xl overflow-hidden"
        >
          {/* Servicios a sincronizar */}
          <div className="p-6 border-b border-theme">
            <h2 className="text-lg font-semibold text-theme-primary mb-4">Servicios a sincronizar</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-theme-tertiary rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-theme-primary">Outlook</p>
                    <p className="text-sm text-theme-secondary">Sincronizar correos electrónicos</p>
                  </div>
                </div>
                
                <button
                  onClick={() => toggleOption('syncEmails')}
                  className={`transition-colors ${config.syncEmails ? 'text-accent' : 'text-theme-muted'}`}
                >
                  {config.syncEmails ? (
                    <ToggleRight className="w-12 h-6" />
                  ) : (
                    <ToggleLeft className="w-12 h-6" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-theme-tertiary rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-theme-primary">Calendar</p>
                    <p className="text-sm text-theme-secondary">Sincronizar eventos del calendario</p>
                  </div>
                </div>
                
                <button
                  onClick={() => toggleOption('syncCalendar')}
                  className={`transition-colors ${config.syncCalendar ? 'text-accent' : 'text-theme-muted'}`}
                >
                  {config.syncCalendar ? (
                    <ToggleRight className="w-12 h-6" />
                  ) : (
                    <ToggleLeft className="w-12 h-6" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-theme-tertiary rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <HardDrive className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-medium text-theme-primary">OneDrive</p>
                    <p className="text-sm text-theme-secondary">Sincronizar archivos de OneDrive</p>
                  </div>
                </div>
                
                <button
                  onClick={() => toggleOption('syncDrive')}
                  className={`transition-colors ${config.syncDrive ? 'text-accent' : 'text-theme-muted'}`}
                >
                  {config.syncDrive ? (
                    <ToggleRight className="w-12 h-6" />
                  ) : (
                    <ToggleLeft className="w-12 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Configuración general */}
          <div className="p-6 border-b border-theme">
            <h2 className="text-lg font-semibold text-theme-primary mb-4">Configuración general</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-theme-primary">Sincronización automática</p>
                  <p className="text-sm text-theme-secondary">Sincronizar automáticamente cada cierto tiempo</p>
                </div>
                
                <button
                  onClick={() => toggleOption('autoSync')}
                  className={`transition-colors ${config.autoSync ? 'text-accent' : 'text-theme-muted'}`}
                >
                  {config.autoSync ? (
                    <ToggleRight className="w-12 h-6" />
                  ) : (
                    <ToggleLeft className="w-12 h-6" />
                  )}
                </button>
              </div>

              {config.autoSync && (
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">
                    Intervalo de sincronización
                  </label>
                  <select
                    value={config.syncInterval}
                    onChange={(e) => setConfig({ ...config, syncInterval: e.target.value })}
                    className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-lg text-theme-primary"
                  >
                    <option value="15">Cada 15 minutos</option>
                    <option value="30">Cada 30 minutos</option>
                    <option value="60">Cada hora</option>
                    <option value="360">Cada 6 horas</option>
                    <option value="720">Cada 12 horas</option>
                    <option value="1440">Una vez al día</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Notificaciones */}
          <div className="p-6">
            <h2 className="text-lg font-semibold text-theme-primary mb-4">Notificaciones</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-theme-primary">Notificaciones de correo</p>
                  <p className="text-sm text-theme-secondary">Recibir notificaciones de nuevos correos</p>
                </div>
                
                <button
                  onClick={() => toggleOption('emailNotifications')}
                  className={`transition-colors ${config.emailNotifications ? 'text-accent' : 'text-theme-muted'}`}
                >
                  {config.emailNotifications ? (
                    <ToggleRight className="w-12 h-6" />
                  ) : (
                    <ToggleLeft className="w-12 h-6" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-theme-primary">Notificaciones de calendario</p>
                  <p className="text-sm text-theme-secondary">Recibir notificaciones de eventos próximos</p>
                </div>
                
                <button
                  onClick={() => toggleOption('calendarNotifications')}
                  className={`transition-colors ${config.calendarNotifications ? 'text-accent' : 'text-theme-muted'}`}
                >
                  {config.calendarNotifications ? (
                    <ToggleRight className="w-12 h-6" />
                  ) : (
                    <ToggleLeft className="w-12 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="p-6 border-t border-theme flex justify-end gap-3">
            <button
              onClick={() => navigate('/integraciones/office')}
              className="px-6 py-2 border border-theme text-theme-secondary rounded-lg hover:bg-theme-tertiary"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={guardando || integracion?.estado !== 'CONECTADO'}
              className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover disabled:opacity-50 flex items-center gap-2"
            >
              {guardando ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar configuración
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
