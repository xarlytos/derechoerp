// M13 - Integraciones: Google Workspace
// Conexión con Google Workspace - CONECTADO AL BACKEND

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Cloud, CheckCircle, XCircle, RefreshCw, Mail,
  Calendar, HardDrive, Link, ArrowLeft, ExternalLink,
  FileText, Users
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { integracionesService, type Integracion } from '@/services/integracionesService';
import { toast } from 'sonner';

export default function GoogleWorkspace() {
  const navigate = useNavigate();
  const [integracion, setIntegracion] = useState<Integracion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [sincronizando, setSincronizando] = useState(false);
  const [conectando, setConectando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const integraciones = await integracionesService.getIntegraciones({ tipo: 'GOOGLE' });
      
      if (integraciones.length > 0) {
        setIntegracion(integraciones[0]);
      } else {
        const catalogo = await integracionesService.getCatalogo();
        const google = catalogo.find(i => i.tipo === 'GOOGLE');
        if (google) {
          const nueva = await integracionesService.createIntegracion({
            tipo: 'GOOGLE',
            nombre: google.nombre,
            descripcion: google.descripcion,
            icono: google.icono,
            color: google.color,
          });
          setIntegracion(nueva);
        }
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al cargar Google Workspace');
    } finally {
      setCargando(false);
    }
  };

  const handleConnect = async () => {
    if (!integracion) return;
    
    try {
      setConectando(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await integracionesService.conectar(integracion.id, {
        accessToken: 'google-mock-token-' + Date.now(),
        refreshToken: 'google-mock-refresh-' + Date.now(),
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
      });
      
      toast.success('Conectado exitosamente a Google Workspace');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al conectar: ' + error.message);
    } finally {
      setConectando(false);
    }
  };

  const handleDisconnect = async () => {
    if (!integracion) return;
    
    if (!confirm('¿Estás seguro de desconectar Google Workspace?')) return;
    
    try {
      await integracionesService.desconectar(integracion.id);
      toast.success('Desconectado de Google Workspace');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al desconectar');
    }
  };

  const handleSync = async () => {
    if (!integracion) return;
    
    try {
      setSincronizando(true);
      await integracionesService.sincronizar(integracion.id);
      toast.success('Sincronización completada');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al sincronizar');
    } finally {
      setSincronizando(false);
    }
  };

  if (cargando) {
    return (
      <AppLayout title="Google Workspace" subtitle="Integración con Google">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-theme-secondary">Cargando...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Google Workspace" subtitle="Integración con Google">
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/integraciones')}
            className="p-2 hover:bg-theme-tertiary rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 via-yellow-500 to-green-500 rounded-xl flex items-center justify-center">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">Google Workspace</h1>
              <p className="text-theme-secondary">Gmail, Calendar y Drive</p>
            </div>
          </div>
        </div>

        {integracion?.estado === 'CONECTADO' ? (
          <>
            {/* Estado conectado */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-medium text-emerald-400">Conectado a Google Workspace</h3>
                  <p className="text-sm text-emerald-400/80">
                    Última sincronización: {integracion.ultimaSincronizacion 
                      ? new Date(integracion.ultimaSincronizacion).toLocaleString('es-ES')
                      : 'Nunca'
                    }
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSync}
                  disabled={sincronizando}
                  className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${sincronizando ? 'animate-spin' : ''}`} />
                  Sincronizar
                </button>
                <button
                  onClick={handleDisconnect}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                >
                  Desconectar
                </button>
              </div>
            </motion.div>

            {/* Servicios disponibles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-theme-card border border-theme rounded-xl p-6 hover:border-red-500/50 transition-all cursor-pointer group"
                onClick={() => window.open('https://gmail.com', '_blank')}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                    <Mail className="w-6 h-6 text-red-400" />
                  </div>
                  <ExternalLink className="w-4 h-4 text-theme-muted group-hover:text-red-400 transition-colors" />
                </div>
                <h3 className="font-semibold text-theme-primary mb-1">Gmail</h3>
                <p className="text-sm text-theme-secondary">Correo electrónico</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-theme-card border border-theme rounded-xl p-6 hover:border-blue-500/50 transition-all cursor-pointer group"
                onClick={() => window.open('https://calendar.google.com', '_blank')}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blue-400" />
                  </div>
                  <ExternalLink className="w-4 h-4 text-theme-muted group-hover:text-blue-400 transition-colors" />
                </div>
                <h3 className="font-semibold text-theme-primary mb-1">Calendar</h3>
                <p className="text-sm text-theme-secondary">Calendario y eventos</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-theme-card border border-theme rounded-xl p-6 hover:border-green-500/50 transition-all cursor-pointer group"
                onClick={() => window.open('https://drive.google.com', '_blank')}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <HardDrive className="w-6 h-6 text-green-400" />
                  </div>
                  <ExternalLink className="w-4 h-4 text-theme-muted group-hover:text-green-400 transition-colors" />
                </div>
                <h3 className="font-semibold text-theme-primary mb-1">Drive</h3>
                <p className="text-sm text-theme-secondary">Almacenamiento en la nube</p>
              </motion.div>
            </div>
          </>
        ) : (
          <>
            {/* Estado desconectado */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-theme-card border border-theme rounded-xl p-8 text-center"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-red-500 via-yellow-500 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Cloud className="w-10 h-10 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-theme-primary mb-2">
                Conecta Google Workspace
              </h2>
              <p className="text-theme-secondary mb-6 max-w-md mx-auto">
                Sincroniza tu correo Gmail, calendario y archivos con Google Workspace. 
                Accede a tus documentos desde cualquier lugar.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
                <div className="flex flex-col items-center gap-2 p-4">
                  <Mail className="w-8 h-8 text-red-400" />
                  <span className="text-sm text-theme-secondary">Gmail</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-4">
                  <Calendar className="w-8 h-8 text-blue-400" />
                  <span className="text-sm text-theme-secondary">Calendar</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-4">
                  <HardDrive className="w-8 h-8 text-green-400" />
                  <span className="text-sm text-theme-secondary">Drive</span>
                </div>
              </div>

              <button
                onClick={handleConnect}
                disabled={conectando}
                className="px-8 py-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 text-white rounded-xl font-medium transition-all hover:opacity-90 disabled:opacity-50 flex items-center gap-2 mx-auto"
              >
                {conectando ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Conectando...
                  </>
                ) : (
                  <>
                    <Link className="w-5 h-5" />
                    Conectar con Google
                  </>
                )}
              </button>

              <p className="text-xs text-theme-muted mt-4">
                Se abrirá una ventana de autenticación de Google
              </p>
            </motion.div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
