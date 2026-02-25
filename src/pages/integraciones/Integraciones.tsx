// M13 - Integraciones: Panel de Gestión de Integraciones Externas
// CONECTADO AL BACKEND

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Link, CheckCircle, XCircle, RefreshCw, Settings,
  Building2, Mail, Cloud, Database, FileText, Shield,
  Zap, Globe, Clock, AlertTriangle, Plus, Trash2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { integracionesService, type Integracion, type EstadisticasIntegraciones } from '@/services/integracionesService';
import { toast } from 'sonner';

// Iconos por tipo de integración
const iconosIntegracion: Record<string, React.ReactNode> = {
  'Building2': <Building2 className="w-6 h-6" />,
  'Database': <Database className="w-6 h-6" />,
  'Mail': <Mail className="w-6 h-6" />,
  'Cloud': <Cloud className="w-6 h-6" />,
  'FileText': <FileText className="w-6 h-6" />,
  'Shield': <Shield className="w-6 h-6" />,
  'Zap': <Zap className="w-6 h-6" />,
  'Globe': <Globe className="w-6 h-6" />,
};

const tipoLabels: Record<string, string> = {
  comunicaciones: 'Comunicaciones',
  almacenamiento: 'Almacenamiento',
  facturacion: 'Facturación',
  legal: 'Legal',
  analytics: 'Analytics',
  productividad: 'Productividad',
  desarrollo: 'Desarrollo',
};

export default function Integraciones() {
  const [integraciones, setIntegraciones] = useState<Integracion[]>([]);
  const [estadisticas, setEstadisticas] = useState<EstadisticasIntegraciones | null>(null);
  const [cargando, setCargando] = useState(true);
  const [sincronizando, setSincronizando] = useState<string | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');

  // Cargar datos del backend
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [integracionesData, estadisticasData] = await Promise.all([
        integracionesService.getIntegraciones(),
        integracionesService.getEstadisticasGenerales(),
      ]);
      setIntegraciones(integracionesData);
      setEstadisticas(estadisticasData);
    } catch (error: any) {
      console.error('Error al cargar integraciones:', error);
      toast.error('Error al cargar las integraciones');
    } finally {
      setCargando(false);
    }
  };

  const handleSync = async (id: string) => {
    try {
      setSincronizando(id);
      await integracionesService.sincronizar(id);
      toast.success('Integración sincronizada correctamente');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al sincronizar:', error);
      toast.error('Error al sincronizar: ' + error.message);
    } finally {
      setSincronizando(null);
    }
  };

  const handleConnect = async (id: string) => {
    try {
      await integracionesService.conectar(id, { 
        accessToken: 'mock-token-' + Date.now() 
      });
      toast.success('Integración conectada correctamente');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al conectar:', error);
      toast.error('Error al conectar: ' + error.message);
    }
  };

  const handleDisconnect = async (id: string) => {
    try {
      await integracionesService.desconectar(id);
      toast.success('Integración desconectada');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al desconectar:', error);
      toast.error('Error al desconectar: ' + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta integración?')) return;
    
    try {
      await integracionesService.deleteIntegracion(id);
      toast.success('Integración eliminada');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al eliminar:', error);
      toast.error('Error al eliminar: ' + error.message);
    }
  };

  const getEstadoBadge = (estado: Integracion['estado']) => {
    switch (estado) {
      case 'CONECTADO':
        return (
          <span className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            Conectado
          </span>
        );
      case 'DESCONECTADO':
        return (
          <span className="flex items-center gap-1.5 px-2 py-1 bg-gray-500/10 text-gray-400 rounded-full text-xs font-medium">
            <XCircle className="w-3 h-3" />
            Desconectado
          </span>
        );
      case 'ERROR':
        return (
          <span className="flex items-center gap-1.5 px-2 py-1 bg-red-500/10 text-red-400 rounded-full text-xs font-medium">
            <AlertTriangle className="w-3 h-3" />
            Error
          </span>
        );
      case 'SINCRONIZANDO':
        return (
          <span className="flex items-center gap-1.5 px-2 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs font-medium">
            <RefreshCw className="w-3 h-3 animate-spin" />
            Sincronizando
          </span>
        );
      case 'PENDIENTE_CONFIGURACION':
        return (
          <span className="flex items-center gap-1.5 px-2 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-medium">
            <Settings className="w-3 h-3" />
            Configuración
          </span>
        );
    }
  };

  const integracionesFiltradas = integraciones.filter(inv => {
    const matchesTipo = filtroTipo === 'todos' || inv.tipo === filtroTipo;
    const matchesEstado = filtroEstado === 'todos' || inv.estado === filtroEstado;
    return matchesTipo && matchesEstado;
  });

  if (cargando) {
    return (
      <AppLayout title="Integraciones" subtitle="Gestión de servicios externos">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="w-8 h-8 text-accent animate-spin" />
            <p className="text-theme-secondary">Cargando integraciones...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Integraciones" subtitle="Gestión de servicios externos">
      <div className="p-6 space-y-6">
        {/* Stats */}
        {estadisticas && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Link className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Total integraciones</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.total}</p>
                </div>
              </div>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Conectadas</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.conectadas}</p>
                </div>
              </div>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Errores</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.errores}</p>
                </div>
              </div>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-theme-secondary">Notificaciones</p>
                  <p className="text-2xl font-bold text-theme-primary">{estadisticas.notificaciones}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filtros */}
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm text-theme-secondary">Tipo:</span>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="px-3 py-1.5 bg-theme-card border border-theme rounded-lg text-theme-primary text-sm"
              >
                <option value="todos">Todos</option>
                <option value="LEXNET">LexNET</option>
                <option value="MICROSOFT">Microsoft 365</option>
                <option value="GOOGLE">Google Workspace</option>
                <option value="REGISTRO_CIVIL">Registro Civil</option>
                <option value="MINERVA">Minerva</option>
                <option value="E_NOTIFICA">e-Notifica</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-theme-secondary">Estado:</span>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="px-3 py-1.5 bg-theme-card border border-theme rounded-lg text-theme-primary text-sm"
              >
                <option value="todos">Todos</option>
                <option value="CONECTADO">Conectado</option>
                <option value="DESCONECTADO">Desconectado</option>
                <option value="ERROR">Error</option>
                <option value="SINCRONIZANDO">Sincronizando</option>
              </select>
            </div>
          </div>
          
          <button
            onClick={cargarDatos}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Actualizar
          </button>
        </div>

        {/* Grid de Integraciones */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {integracionesFiltradas.map((integracion, index) => (
            <motion.div
              key={integracion.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-theme-card border border-theme rounded-xl p-5 hover:border-accent/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${integracion.color || 'from-blue-500 to-blue-700'} rounded-xl flex items-center justify-center text-white`}>
                  {iconosIntegracion[integracion.icono || 'Building2'] || <Building2 className="w-6 h-6" />}
                </div>
                {getEstadoBadge(integracion.estado)}
              </div>

              <h3 className="font-semibold text-theme-primary mb-1">{integracion.nombre}</h3>
              <p className="text-sm text-theme-secondary mb-4">{integracion.descripcion}</p>

              <div className="flex items-center justify-between text-xs text-theme-muted mb-4">
                <span className="px-2 py-1 bg-theme-tertiary rounded-lg">
                  {integracion.tipo}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {integracion.ultimaSincronizacion 
                    ? new Date(integracion.ultimaSincronizacion).toLocaleString('es-ES')
                    : 'Nunca'
                  }
                </span>
              </div>

              {integracion.notificaciones > 0 && (
                <div className="flex items-center gap-2 mb-4 text-sm text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{integracion.notificaciones} notificaciones pendientes</span>
                </div>
              )}

              <div className="flex gap-2">
                {integracion.estado === 'CONECTADO' ? (
                  <>
                    <button
                      onClick={() => handleSync(integracion.id)}
                      disabled={sincronizando === integracion.id}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-theme-tertiary hover:bg-theme-border text-theme-secondary hover:text-theme-primary rounded-lg text-sm transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${sincronizando === integracion.id ? 'animate-spin' : ''}`} />
                      {sincronizando === integracion.id ? 'Sincronizando...' : 'Sincronizar'}
                    </button>
                    <button
                      onClick={() => handleDisconnect(integracion.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-theme-tertiary hover:bg-red-500/20 hover:text-red-400 text-theme-secondary rounded-lg text-sm transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      Desconectar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleConnect(integracion.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-sm transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Conectar
                    </button>
                    <button
                      onClick={() => handleDelete(integracion.id)}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-theme-tertiary hover:bg-red-500/20 hover:text-red-400 text-theme-secondary rounded-lg text-sm transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {integracionesFiltradas.length === 0 && !cargando && (
          <div className="text-center py-12 bg-theme-card border border-theme rounded-xl">
            <Link className="w-12 h-12 text-theme-muted mx-auto mb-4" />
            <p className="text-theme-secondary mb-4">No se encontraron integraciones con los filtros seleccionados</p>
            <button
              onClick={() => {
                setFiltroTipo('todos');
                setFiltroEstado('todos');
              }}
              className="text-accent hover:underline"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
