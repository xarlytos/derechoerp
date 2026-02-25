// M13 - Integraciones: API REST
// Gestión de acceso a la API del sistema - CONECTADO AL BACKEND

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Code, Key, RefreshCw, Copy, CheckCircle, ArrowLeft,
  Shield, Eye, EyeOff, Trash2, Plus, Terminal,
  AlertTriangle, Loader2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { apiKeysService, type ApiKey, type ApiKeyStats, type ServicioApi } from '@/services/apikeysService';
import { toast } from 'sonner';

export default function APIRest() {
  const navigate = useNavigate();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [estadisticas, setEstadisticas] = useState<ApiKeyStats | null>(null);
  const [servicios, setServicios] = useState<ServicioApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarKey, setMostrarKey] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [creando, setCreando] = useState(false);
  const [nuevaKeyNombre, setNuevaKeyNombre] = useState('');
  const [nuevoServicio, setNuevoServicio] = useState('');
  const [nuevosPermisos, setNuevosPermisos] = useState<string[]>([]);
  const [filtroServicio, setFiltroServicio] = useState('all');
  const [filtroEstado, setFiltroEstado] = useState('all');

  // Cargar datos del backend
  useEffect(() => {
    cargarDatos();
    cargarServicios();
  }, []);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [keysData, statsData] = await Promise.all([
        apiKeysService.getApiKeys({
          servicio: filtroServicio,
          estado: filtroEstado,
        }),
        apiKeysService.getEstadisticas(),
      ]);
      setApiKeys(keysData);
      setEstadisticas(statsData);
    } catch (error: any) {
      console.error('Error al cargar API keys:', error);
      toast.error('Error al cargar las API keys: ' + error.message);
    } finally {
      setCargando(false);
    }
  };

  const cargarServicios = async () => {
    try {
      const serviciosData = await apiKeysService.getServicios();
      setServicios(serviciosData);
    } catch (error: any) {
      console.error('Error al cargar servicios:', error);
    }
  };

  const handleCopy = async (key: string, id: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiado(id);
      toast.success('API key copiada al portapapeles');
      setTimeout(() => setCopiado(null), 2000);
    } catch (error) {
      toast.error('Error al copiar');
    }
  };

  const handleCreate = async () => {
    if (!nuevaKeyNombre.trim()) {
      toast.error('Ingresa un nombre para la API key');
      return;
    }
    if (!nuevoServicio) {
      toast.error('Selecciona un servicio');
      return;
    }

    try {
      setCreando(true);
      await apiKeysService.createApiKey({
        nombre: nuevaKeyNombre.trim(),
        servicio: nuevoServicio as any,
        permisos: nuevosPermisos,
      });

      toast.success('API key creada exitosamente');
      setNuevaKeyNombre('');
      setNuevoServicio('');
      setNuevosPermisos([]);
      setCreando(false);
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al crear:', error);
      toast.error('Error al crear API key: ' + error.message);
      setCreando(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta API key? Esta acción no se puede deshacer.')) return;
    
    try {
      await apiKeysService.deleteApiKey(id);
      toast.success('API key eliminada');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al eliminar:', error);
      toast.error('Error al eliminar: ' + error.message);
    }
  };

  const handleToggleEstado = async (key: ApiKey) => {
    try {
      const nuevoEstado = key.estado === 'ACTIVA' ? 'INACTIVA' : 'ACTIVA';
      await apiKeysService.updateApiKey(key.id, {
        estado: nuevoEstado,
      });
      toast.success(`API key ${nuevoEstado === 'ACTIVA' ? 'activada' : 'desactivada'}`);
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al cambiar estado:', error);
      toast.error('Error: ' + error.message);
    }
  };

  const handleRegenerate = async (id: string) => {
    if (!confirm('¿Regenerar esta API key? La clave anterior dejará de funcionar.')) return;
    
    try {
      await apiKeysService.regenerarApiKey(id);
      toast.success('API key regenerada exitosamente');
      await cargarDatos();
    } catch (error: any) {
      console.error('Error al regenerar:', error);
      toast.error('Error al regenerar: ' + error.message);
    }
  };

  const togglePermiso = (permiso: string) => {
    setNuevosPermisos(prev =>
      prev.includes(permiso)
        ? prev.filter(p => p !== permiso)
        : [...prev, permiso]
    );
  };

  const getServicioInfo = (tipo: string) => {
    return servicios.find(s => s.tipo === tipo);
  };

  const permisosDisponibles = nuevoServicio 
    ? getServicioInfo(nuevoServicio)?.permisos || []
    : [];

  if (cargando) {
    return (
      <AppLayout title="API REST" subtitle="Gestión de claves de acceso">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
            <p className="text-theme-secondary">Cargando API keys...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="API REST" subtitle="Gestión de claves de acceso">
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
            <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-800 rounded-xl flex items-center justify-center">
              <Code className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">API REST</h1>
              <p className="text-theme-secondary">Gestión de claves de acceso</p>
            </div>
          </div>
        </div>

        {/* Info card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6"
        >
          <div className="flex items-start gap-3">
            <Terminal className="w-5 h-5 text-blue-400 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-400">Acceso programático</h3>
              <p className="text-sm text-blue-400/80 mt-1">
                Utiliza estas claves para acceder a la API del ERP desde aplicaciones externas. 
                <button 
                  onClick={() => navigate('/integraciones/api/docs')}
                  className="underline hover:text-blue-300 ml-1"
                >
                  Ver documentación
                </button>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        {estadisticas && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <p className="text-sm text-theme-secondary">Total</p>
              <p className="text-2xl font-bold text-theme-primary">{estadisticas.total}</p>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <p className="text-sm text-theme-secondary">Activas</p>
              <p className="text-2xl font-bold text-emerald-400">{estadisticas.activas}</p>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <p className="text-sm text-theme-secondary">Peticiones totales</p>
              <p className="text-2xl font-bold text-theme-primary">
                {estadisticas.peticionesTotal.toLocaleString()}
              </p>
            </div>
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <p className="text-sm text-theme-secondary">Próximas a expirar</p>
              <p className="text-2xl font-bold text-amber-400">
                {estadisticas.proximasExpirar}
              </p>
            </div>
          </div>
        )}

        {/* Filtros y crear */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 flex gap-3">
            <select
              value={filtroServicio}
              onChange={(e) => {
                setFiltroServicio(e.target.value);
                cargarDatos();
              }}
              className="px-3 py-2 bg-theme-card border border-theme rounded-xl text-theme-primary text-sm"
            >
              <option value="all">Todos los servicios</option>
              {servicios.map(s => (
                <option key={s.tipo} value={s.tipo}>
                  {apiKeysService.getServicioLabel(s.tipo)}
                </option>
              ))}
            </select>
            <select
              value={filtroEstado}
              onChange={(e) => {
                setFiltroEstado(e.target.value);
                cargarDatos();
              }}
              className="px-3 py-2 bg-theme-card border border-theme rounded-xl text-theme-primary text-sm"
            >
              <option value="all">Todos los estados</option>
              <option value="ACTIVA">Activa</option>
              <option value="INACTIVA">Inactiva</option>
              <option value="EXPIRADA">Expirada</option>
            </select>
            <button
              onClick={cargarDatos}
              className="px-3 py-2 bg-theme-card border border-theme rounded-xl text-theme-secondary hover:text-theme-primary transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setCreando(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nueva API Key
          </button>
        </div>

        {/* Crear nueva key */}
        {creando && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-theme-card border border-theme rounded-xl p-6 mb-6"
          >
            <h3 className="text-lg font-semibold text-theme-primary mb-4">Crear nueva API Key</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-theme-secondary mb-2">Nombre *</label>
                <input
                  type="text"
                  placeholder="Ej: App Móvil de Producción"
                  value={nuevaKeyNombre}
                  onChange={(e) => setNuevaKeyNombre(e.target.value)}
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                />
              </div>

              <div>
                <label className="block text-sm text-theme-secondary mb-2">Servicio *</label>
                <select
                  value={nuevoServicio}
                  onChange={(e) => {
                    setNuevoServicio(e.target.value);
                    setNuevosPermisos([]);
                  }}
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                >
                  <option value="">Selecciona un servicio...</option>
                  {servicios.map(s => (
                    <option key={s.tipo} value={s.tipo}>
                      {apiKeysService.getServicioIcon(s.tipo)} {apiKeysService.getServicioLabel(s.tipo)}
                    </option>
                  ))}
                </select>
              </div>

              {permisosDisponibles.length > 0 && (
                <div>
                  <label className="block text-sm text-theme-secondary mb-2">Permisos</label>
                  <div className="flex flex-wrap gap-2">
                    {permisosDisponibles.map(permiso => (
                      <button
                        key={permiso}
                        onClick={() => togglePermiso(permiso)}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                          nuevosPermisos.includes(permiso)
                            ? 'bg-accent/20 border-accent text-accent'
                            : 'bg-theme-tertiary border-theme text-theme-secondary'
                        }`}
                      >
                        {permiso}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setCreando(false);
                    setNuevaKeyNombre('');
                    setNuevoServicio('');
                    setNuevosPermisos([]);
                  }}
                  className="flex-1 px-4 py-2 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreate}
                  disabled={creando || !nuevaKeyNombre.trim() || !nuevoServicio}
                  className="flex-1 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creando ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creando...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Crear API Key
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Lista de API keys */}
        <div className="space-y-3">
          {apiKeys.length === 0 ? (
            <div className="text-center py-12 bg-theme-card border border-theme rounded-xl">
              <Key className="w-12 h-12 text-theme-muted mx-auto mb-4" />
              <p className="text-theme-secondary mb-2">No hay API keys configuradas</p>
              <p className="text-sm text-theme-muted mb-4">
                Crea tu primera API key para empezar a usar la API del ERP
              </p>
              <button
                onClick={() => setCreando(true)}
                className="px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover"
              >
                Crear primera API key
              </button>
            </div>
          ) : (
            apiKeys.map((key) => (
              <motion.div
                key={key.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`bg-theme-card border rounded-xl p-4 ${
                  key.estado === 'ACTIVA' ? 'border-theme' : 'border-red-500/30 bg-red-500/5'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg">{apiKeysService.getServicioIcon(key.servicio)}</span>
                      <h3 className="font-medium text-theme-primary">{key.nombre}</h3>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        key.estado === 'ACTIVA' 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : key.estado === 'INACTIVA'
                          ? 'bg-gray-500/20 text-gray-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {apiKeysService.getEstadoLabel(key.estado)}
                      </span>
                      <span className="text-xs text-theme-muted">
                        {apiKeysService.getServicioLabel(key.servicio)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-2 bg-theme-tertiary rounded-lg px-3 py-2">
                        <Key className="w-4 h-4 text-theme-muted" />
                        <code className="text-sm font-mono text-theme-primary">
                          {mostrarKey === key.id ? key.clave : key.ultimosDigitos}
                        </code>
                        <button
                          onClick={() => setMostrarKey(mostrarKey === key.id ? null : key.id)}
                          className="p-1 hover:bg-theme-border rounded"
                        >
                          {mostrarKey === key.id ? (
                            <EyeOff className="w-4 h-4 text-theme-muted" />
                          ) : (
                            <Eye className="w-4 h-4 text-theme-muted" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCopy(key.clave, key.id)}
                          className="p-1 hover:bg-theme-border rounded"
                        >
                          {copiado === key.id ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-theme-muted" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-2">
                      {key.permisos.map(permiso => (
                        <span key={permiso} className="px-2 py-0.5 text-xs bg-theme-tertiary rounded text-theme-secondary">
                          {permiso}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-theme-muted">
                      <span>Creada: {apiKeysService.formatDate(key.createdAt)}</span>
                      {key.fechaExpiracion && (
                        <span>Expira: {apiKeysService.formatDate(key.fechaExpiracion)}</span>
                      )}
                      <span>Último uso: {apiKeysService.formatDateTime(key.ultimoUso)}</span>
                      <span>Peticiones: {key.peticiones.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleEstado(key)}
                      className={`p-2 rounded-lg transition-colors ${
                        key.estado === 'ACTIVA' 
                          ? 'hover:bg-amber-500/20 hover:text-amber-400' 
                          : 'hover:bg-emerald-500/20 hover:text-emerald-400'
                      }`}
                      title={key.estado === 'ACTIVA' ? 'Desactivar' : 'Activar'}
                    >
                      <Shield className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRegenerate(key.id)}
                      className="p-2 hover:bg-blue-500/20 hover:text-blue-400 rounded-lg transition-colors"
                      title="Regenerar"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(key.id)}
                      className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Base URL */}
        <div className="mt-6 bg-theme-card border border-theme rounded-xl p-4">
          <h3 className="font-medium text-theme-primary mb-2">Base URL de la API</h3>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-2 bg-theme-tertiary rounded-lg text-sm font-mono text-theme-primary">
              {API_URL}
            </code>
            <button
              onClick={() => handleCopy(API_URL, 'baseurl')}
              className="p-2 hover:bg-theme-tertiary rounded-lg"
            >
              {copiado === 'baseurl' ? (
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
