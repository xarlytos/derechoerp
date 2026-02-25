import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Eye, Edit3, Trash2, X, Key, Copy, RefreshCw,
  CheckCircle, AlertTriangle, Info, Clock, Shield, Zap, Loader2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { apiKeysService, type ApiKey, type ApiKeyStats, type TipoServicioApi } from '@/services/apikeysService';

type ModalType = 'view' | 'edit' | 'delete' | 'create' | null;

const servicios: TipoServicioApi[] = ['OPENAI', 'ANTHROPIC', 'GOOGLE', 'STRIPE', 'AWS', 'OTHER'];

const permisosDisponibles: Record<TipoServicioApi, string[]> = {
  OPENAI: ['chat', 'embeddings', 'images', 'audio', 'moderation'],
  ANTHROPIC: ['chat', 'vision', 'claude'],
  GOOGLE: ['gemini', 'vision', 'speech'],
  STRIPE: ['payments', 'webhooks', 'subscriptions'],
  AWS: ['s3', 'lambda', 'cloudfront', 'ec2', 'rds'],
  OTHER: ['custom'],
};

const getServicioBadge = (servicio: string) => {
  const styles: Record<string, string> = {
    OPENAI: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    ANTHROPIC: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    GOOGLE: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    STRIPE: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    AWS: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    OTHER: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  };
  const labels: Record<string, string> = {
    OPENAI: 'OpenAI',
    ANTHROPIC: 'Anthropic',
    GOOGLE: 'Google',
    STRIPE: 'Stripe',
    AWS: 'AWS',
    OTHER: 'Otro',
  };
  return { style: styles[servicio] || styles.OTHER, label: labels[servicio] || servicio };
};

const getEstadoBadge = (estado: string) => {
  const styles: Record<string, string> = {
    ACTIVA: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    INACTIVA: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    EXPIRADA: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  const labels: Record<string, string> = {
    ACTIVA: 'Activa',
    INACTIVA: 'Inactiva',
    EXPIRADA: 'Expirada',
  };
  return { style: styles[estado] || styles.INACTIVA, label: labels[estado] || estado };
};

const getServicioIcon = (servicio: string) => {
  const icons: Record<string, string> = {
    OPENAI: '🤖',
    ANTHROPIC: '🧠',
    GOOGLE: '🔷',
    STRIPE: '💳',
    AWS: '☁️',
    OTHER: '🔑',
  };
  return icons[servicio] || '🔑';
};

export default function APIKeys() {
  const [apiKeys, setAPIKeys] = useState<ApiKey[]>([]);
  const [stats, setStats] = useState<ApiKeyStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterServicio, setFilterServicio] = useState<string>('all');
  const [filterEstado, setFilterEstado] = useState<string>('all');
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [showKey, setShowKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [newKeyForm, setNewKeyForm] = useState({
    nombre: '',
    clave: '',
    servicio: '' as TipoServicioApi | '',
    permisos: [] as string[],
    fechaExpiracion: '',
  });

  const [editKeyForm, setEditKeyForm] = useState({
    nombre: '',
    estado: '',
    permisos: [] as string[],
    fechaExpiracion: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [keysData, statsData] = await Promise.all([
        apiKeysService.getApiKeys(),
        apiKeysService.getEstadisticas(),
      ]);
      setAPIKeys(keysData);
      setStats(statsData);
    } catch (error) {
      showToast('Error al cargar datos', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filteredKeys = apiKeys.filter(key => {
    const matchesSearch = 
      key.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      key.servicio.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesServicio = filterServicio === 'all' || key.servicio === filterServicio;
    const matchesEstado = filterEstado === 'all' || key.estado === filterEstado;
    return matchesSearch && matchesServicio && matchesEstado;
  });

  const handleCreateKey = async () => {
    if (!newKeyForm.nombre || !newKeyForm.clave || !newKeyForm.servicio) {
      showToast('Por favor completa los campos obligatorios', 'error');
      return;
    }
    
    setActionLoading(true);
    try {
      await apiKeysService.createApiKey({
        nombre: newKeyForm.nombre,
        servicio: newKeyForm.servicio as TipoServicioApi,
        permisos: newKeyForm.permisos,
        fechaExpiracion: newKeyForm.fechaExpiracion || undefined,
      });
      
      setNewKeyForm({ nombre: '', clave: '', servicio: '', permisos: [], fechaExpiracion: '' });
      setActiveModal(null);
      showToast('Clave API creada correctamente');
      await loadData();
    } catch (error: any) {
      showToast(error.message || 'Error al crear clave API', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditKey = async () => {
    if (!selectedKey) return;
    
    setActionLoading(true);
    try {
      await apiKeysService.updateApiKey(selectedKey.id, {
        nombre: editKeyForm.nombre || undefined,
        estado: (editKeyForm.estado as any) || undefined,
        permisos: editKeyForm.permisos.length > 0 ? editKeyForm.permisos : undefined,
        fechaExpiracion: editKeyForm.fechaExpiracion || undefined,
      });
      
      setActiveModal(null);
      setSelectedKey(null);
      showToast('Clave API actualizada correctamente');
      await loadData();
    } catch (error: any) {
      showToast(error.message || 'Error al actualizar clave API', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!selectedKey) return;
    
    setActionLoading(true);
    try {
      await apiKeysService.deleteApiKey(selectedKey.id);
      setActiveModal(null);
      setSelectedKey(null);
      showToast('Clave API eliminada');
      await loadData();
    } catch (error: any) {
      showToast(error.message || 'Error al eliminar clave API', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleKey = async (key: ApiKey) => {
    const newEstado = key.estado === 'ACTIVA' ? 'INACTIVA' : 'ACTIVA';
    try {
      await apiKeysService.updateApiKey(key.id, { estado: newEstado as any });
      showToast(`Clave API ${newEstado === 'ACTIVA' ? 'activada' : 'desactivada'} correctamente`);
      await loadData();
    } catch (error: any) {
      showToast(error.message || 'Error al cambiar estado', 'error');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copiado al portapapeles', 'success');
  };

  const handleRegenerateKey = async (key: ApiKey) => {
    try {
      await apiKeysService.regenerarApiKey(key.id);
      showToast('Clave API regenerada correctamente');
      await loadData();
    } catch (error: any) {
      showToast(error.message || 'Error al regenerar clave', 'error');
    }
  };

  const openEditModal = (key: ApiKey) => {
    setSelectedKey(key);
    setEditKeyForm({
      nombre: key.nombre,
      estado: key.estado,
      permisos: key.permisos,
      fechaExpiracion: key.fechaExpiracion || '',
    });
    setActiveModal('edit');
  };

  const openViewModal = (key: ApiKey) => {
    setSelectedKey(key);
    setActiveModal('view');
  };

  const togglePermiso = (permiso: string, form: 'new' | 'edit') => {
    if (form === 'new') {
      setNewKeyForm(prev => ({
        ...prev,
        permisos: prev.permisos.includes(permiso)
          ? prev.permisos.filter(p => p !== permiso)
          : [...prev.permisos, permiso]
      }));
    } else {
      setEditKeyForm(prev => ({
        ...prev,
        permisos: prev.permisos.includes(permiso)
          ? prev.permisos.filter(p => p !== permiso)
          : [...prev.permisos, permiso]
      }));
    }
  };

  const headerActions = (
    <button
      onClick={() => setActiveModal('create')}
      className="hidden sm:flex items-center gap-2 px-4 py-2 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-400 transition-colors"
    >
      <Plus className="w-4 h-4" />
      <span className="hidden lg:inline">Nueva Clave API</span>
    </button>
  );

  return (
    <AppLayout
      title="Claves API"
      subtitle="Gestión de claves API del bufete"
      headerActions={headerActions}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
        >
          <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-blue-500/30 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Key className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-0.5">
              {loading ? '-' : stats?.total || 0}
            </h3>
            <p className="text-slate-400 text-sm">Total Claves</p>
          </div>

          <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-emerald-500/30 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-emerald-500" />
              </div>
              <span className="text-xs text-emerald-500 font-medium">
                {loading ? '-' : stats ? Math.round((stats.activas / stats.total) * 100) : 0}%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-0.5">
              {loading ? '-' : stats?.activas || 0}
            </h3>
            <p className="text-slate-400 text-sm">Activas</p>
          </div>

          <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-purple-500/30 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-purple-500" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-0.5">
              {loading ? '-' : stats?.peticionesTotal?.toLocaleString() || 0}
            </h3>
            <p className="text-slate-400 text-sm">Peticiones Totales</p>
          </div>

          <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-0.5">
              {loading ? '-' : stats?.proximasExpirar || 0}
            </h3>
            <p className="text-slate-400 text-sm">Por Expirar (30 días)</p>
          </div>
        </motion.div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar claves API..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div className="flex gap-3 flex-wrap">
              <select 
                value={filterServicio}
                onChange={(e) => setFilterServicio(e.target.value)}
                className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm"
              >
                <option value="all">Todos los servicios</option>
                {servicios.map(serv => (
                  <option key={serv} value={serv}>{getServicioBadge(serv).label}</option>
                ))}
              </select>
              <select 
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value)}
                className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm"
              >
                <option value="all">Todos los estados</option>
                <option value="ACTIVA">Activas</option>
                <option value="INACTIVA">Inactivas</option>
                <option value="EXPIRADA">Expiradas</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500 mb-4" />
              <p className="text-slate-400">Cargando claves API...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/80">
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Nombre</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Servicio</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Clave</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Estado</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Expiración</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase">Peticiones</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-400 uppercase"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredKeys.map((key, index) => (
                      <motion.tr
                        key={key.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors group"
                      >
                        <td className="py-3 px-4">
                          <span className="text-sm font-medium text-white block">{key.nombre}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getServicioIcon(key.servicio)}</span>
                            <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getServicioBadge(key.servicio).style}`}>
                              {getServicioBadge(key.servicio).label}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <code className="text-sm text-slate-400 font-mono">
                              {showKey === key.id ? key.clave : `••••••••${key.ultimosDigitos || '****'}`}
                            </code>
                            <button
                              onClick={() => setShowKey(showKey === key.id ? null : key.id)}
                              className="p-1 text-slate-500 hover:text-white transition-colors"
                              title={showKey === key.id ? 'Ocultar' : 'Mostrar'}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => copyToClipboard(key.clave)}
                              className="p-1 text-slate-500 hover:text-blue-400 transition-colors"
                              title="Copiar"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getEstadoBadge(key.estado).style}`}>
                            {getEstadoBadge(key.estado).label}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-400">
                            {key.fechaExpiracion ? apiKeysService.formatDate(key.fechaExpiracion) : 'Sin expiración'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-400">{key.peticiones.toLocaleString()}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => openViewModal(key)}
                              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg" 
                              title="Ver"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => openEditModal(key)}
                              className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg" 
                              title="Editar"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleToggleKey(key)}
                              className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg" 
                              title={key.estado === 'ACTIVA' ? 'Desactivar' : 'Activar'}
                            >
                              <Shield className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleRegenerateKey(key)}
                              className="p-1.5 text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg" 
                              title="Regenerar"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => { setSelectedKey(key); setActiveModal('delete'); }}
                              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg" 
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  Mostrando {filteredKeys.length} de {apiKeys.length} claves API
                </p>
              </div>
            </>
          )}
        </div>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-emerald-500' : 
              toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
            } text-slate-950 font-medium`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
             toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeModal === 'create' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Nueva Clave API</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Nombre *</label>
                  <input 
                    type="text" 
                    value={newKeyForm.nombre}
                    onChange={(e) => setNewKeyForm({...newKeyForm, nombre: e.target.value})}
                    placeholder="Mi Clave API" 
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Clave API *</label>
                  <input 
                    type="text" 
                    value={newKeyForm.clave}
                    onChange={(e) => setNewKeyForm({...newKeyForm, clave: e.target.value})}
                    placeholder="sk-..." 
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Servicio *</label>
                  <select 
                    value={newKeyForm.servicio}
                    onChange={(e) => setNewKeyForm({...newKeyForm, servicio: e.target.value as TipoServicioApi, permisos: []})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="">Seleccionar...</option>
                    {servicios.map(serv => (
                      <option key={serv} value={serv}>{getServicioBadge(serv).label}</option>
                    ))}
                  </select>
                </div>
                {newKeyForm.servicio && (
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Permisos</label>
                    <div className="flex flex-wrap gap-2">
                      {permisosDisponibles[newKeyForm.servicio]?.map(permiso => (
                        <button
                          key={permiso}
                          onClick={() => togglePermiso(permiso, 'new')}
                          className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                            newKeyForm.permisos.includes(permiso)
                              ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          {permiso}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Fecha de Expiración</label>
                  <input 
                    type="date" 
                    value={newKeyForm.fechaExpiracion}
                    onChange={(e) => setNewKeyForm({...newKeyForm, fechaExpiracion: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setActiveModal(null)} 
                  className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700"
                  disabled={actionLoading}
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleCreateKey} 
                  className="flex-1 px-4 py-2.5 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-400 flex items-center justify-center gap-2"
                  disabled={actionLoading}
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Crear Clave
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeModal === 'view' && selectedKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Detalle de Clave API</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl">
                  <div className="w-14 h-14 rounded-xl bg-blue-500/20 flex items-center justify-center text-2xl">
                    {getServicioIcon(selectedKey.servicio)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedKey.nombre}</h3>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getServicioBadge(selectedKey.servicio).style}`}>
                      {getServicioBadge(selectedKey.servicio).label}
                    </span>
                  </div>
                </div>
                
                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-slate-400">Clave API</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setShowKey(showKey === selectedKey.id ? null : selectedKey.id)}
                        className="p-1 text-slate-500 hover:text-white"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => copyToClipboard(selectedKey.clave)}
                        className="p-1 text-slate-500 hover:text-blue-400"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <code className="text-sm text-white font-mono break-all">
                    {showKey === selectedKey.id ? selectedKey.clave : `••••••••${selectedKey.ultimosDigitos || '****'}`}
                  </code>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">Estado</p>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getEstadoBadge(selectedKey.estado).style}`}>
                      {getEstadoBadge(selectedKey.estado).label}
                    </span>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">Peticiones</p>
                    <p className="text-sm text-white font-medium">{selectedKey.peticiones.toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">Creada</p>
                    <p className="text-sm text-white">{apiKeysService.formatDate(selectedKey.createdAt)}</p>
                  </div>
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-1">Expiración</p>
                    <p className="text-sm text-white">
                      {selectedKey.fechaExpiracion ? apiKeysService.formatDate(selectedKey.fechaExpiracion) : 'Sin expiración'}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/50 rounded-xl">
                  <p className="text-xs text-slate-400 mb-2">Último Uso</p>
                  <p className="text-sm text-white">
                    {selectedKey.ultimoUso ? apiKeysService.formatDateTime(selectedKey.ultimoUso) : 'Nunca'}
                  </p>
                </div>

                {selectedKey.permisos.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 mb-2">Permisos</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedKey.permisos.map(permiso => (
                        <span key={permiso} className="px-3 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-lg text-slate-300">
                          {permiso}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-6">
                <button onClick={() => setActiveModal(null)} className="w-full px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700">
                  Cerrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeModal === 'edit' && selectedKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Editar Clave API</h2>
                <button onClick={() => setActiveModal(null)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Nombre</label>
                  <input 
                    type="text" 
                    value={editKeyForm.nombre}
                    onChange={(e) => setEditKeyForm({...editKeyForm, nombre: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Estado</label>
                  <select 
                    value={editKeyForm.estado}
                    onChange={(e) => setEditKeyForm({...editKeyForm, estado: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="ACTIVA">Activa</option>
                    <option value="INACTIVA">Inactiva</option>
                    <option value="EXPIRADA">Expirada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Permisos</label>
                  <div className="flex flex-wrap gap-2">
                    {permisosDisponibles[selectedKey.servicio]?.map(permiso => (
                      <button
                        key={permiso}
                        onClick={() => togglePermiso(permiso, 'edit')}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                          editKeyForm.permisos.includes(permiso)
                            ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {permiso}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Fecha de Expiración</label>
                  <input 
                    type="date" 
                    value={editKeyForm.fechaExpiracion}
                    onChange={(e) => setEditKeyForm({...editKeyForm, fechaExpiracion: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white" 
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setActiveModal(null)} 
                  className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700"
                  disabled={actionLoading}
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleEditKey} 
                  className="flex-1 px-4 py-2.5 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-400 flex items-center justify-center gap-2"
                  disabled={actionLoading}
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Guardar Cambios
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeModal === 'delete' && selectedKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Eliminar Clave API</h2>
                <p className="text-slate-400 mb-6">
                  ¿Estás seguro de que deseas eliminar la clave <span className="text-white font-medium">{selectedKey.nombre}</span>? Esta acción no se puede deshacer.
                </p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setActiveModal(null)} 
                    className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700"
                    disabled={actionLoading}
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleDeleteKey} 
                    className="flex-1 px-4 py-2.5 bg-red-500 text-white font-medium rounded-xl hover:bg-red-400 flex items-center justify-center gap-2"
                    disabled={actionLoading}
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Eliminar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
