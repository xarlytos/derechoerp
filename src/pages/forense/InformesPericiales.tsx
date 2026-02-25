// M12 - Biblioteca Forense: Informes Periciales
// Listado y gestión de informes periciales

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, Plus, Search, Filter, MoreVertical, Eye, Edit, Trash2,
  CheckCircle, Clock, AlertCircle, Archive, User, Calendar,
  ChevronDown, Download, RefreshCw, X
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  forenseService, 
  InformePericial,
  EstadoInforme,
  TipoInforme 
} from '@/services/forenseService';
import { toast } from 'sonner';

const estadosConfig: Record<EstadoInforme, { label: string; color: string; bg: string; icon: any }> = {
  borrador: { 
    label: 'Borrador', 
    color: 'text-gray-400', 
    bg: 'bg-gray-500/10',
    icon: FileText
  },
  pendiente: { 
    label: 'Pendiente', 
    color: 'text-amber-400', 
    bg: 'bg-amber-500/10',
    icon: Clock
  },
  en_proceso: { 
    label: 'En Proceso', 
    color: 'text-blue-400', 
    bg: 'bg-blue-500/10',
    icon: RefreshCw
  },
  completado: { 
    label: 'Completado', 
    color: 'text-emerald-400', 
    bg: 'bg-emerald-500/10',
    icon: CheckCircle
  },
  archivado: { 
    label: 'Archivado', 
    color: 'text-purple-400', 
    bg: 'bg-purple-500/10',
    icon: Archive
  },
};

const tiposConfig: Record<TipoInforme, string> = {
  documentoscopia: 'Documentoscopia',
  caligrafia: 'Caligrafía',
  documento: 'Documento',
  firma: 'Firma',
  otro: 'Otro',
};

export default function InformesPericiales() {
  const navigate = useNavigate();
  const [informes, setInformes] = useState<InformePericial[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<EstadoInforme | ''>('');
  const [filtroTipo, setFiltroTipo] = useState<TipoInforme | ''>('');
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  useEffect(() => {
    cargarInformes();
  }, [filtroEstado, filtroTipo]);

  const cargarInformes = async () => {
    try {
      setLoading(true);
      const filtros: any = {};
      if (filtroEstado) filtros.estado = filtroEstado;
      if (filtroTipo) filtros.tipo = filtroTipo;
      
      const data = await forenseService.listarInformes(filtros);
      setInformes(data);
    } catch (error) {
      console.error('Error al cargar informes:', error);
      toast.error('No se pudieron cargar los informes');
    } finally {
      setLoading(false);
    }
  };

  const eliminarInforme = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este informe?')) {
      return;
    }

    try {
      await forenseService.eliminarInforme(id);
      toast.success('Informe eliminado');
      await cargarInformes();
    } catch (error) {
      toast.error('Error al eliminar el informe');
    }
  };

  const informesFiltrados = informes.filter(informe => {
    const searchLower = searchTerm.toLowerCase();
    return (
      informe.titulo.toLowerCase().includes(searchLower) ||
      informe.numeroReferencia.toLowerCase().includes(searchLower) ||
      informe.clienteNombre?.toLowerCase().includes(searchLower) ||
      informe.peritoNombre.toLowerCase().includes(searchLower)
    );
  });

  const limpiarFiltros = () => {
    setFiltroEstado('');
    setFiltroTipo('');
    setSearchTerm('');
  };

  const hayFiltrosActivos = filtroEstado || filtroTipo || searchTerm;

  return (
    <AppLayout title="Informes Periciales" subtitle="Gestión de informes periciales">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Informes Periciales</h1>
            <p className="text-theme-secondary">Gestiona los informes periciales del bufete</p>
          </div>
          
          <button
            onClick={() => navigate('/forense/informes/nuevo')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nuevo Informe
          </button>
        </div>

        {/* Búsqueda y filtros */}
        <div className="bg-theme-card border border-theme rounded-xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-theme-muted" />
              <input
                type="text"
                placeholder="Buscar por título, referencia, cliente o perito..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-theme-tertiary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
              />
            </div>
            
            <button
              onClick={() => setMostrarFiltros(!mostrarFiltros)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${
                mostrarFiltros 
                  ? 'border-accent text-accent bg-accent/10' 
                  : 'border-theme text-theme-secondary hover:border-accent/50'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filtros
              {hayFiltrosActivos && (
                <span className="ml-1 px-2 py-0.5 bg-accent text-white text-xs rounded-full">
                  {[filtroEstado, filtroTipo].filter(Boolean).length + (searchTerm ? 1 : 0)}
                </span>
              )}
            </button>

            {hayFiltrosActivos && (
              <button
                onClick={limpiarFiltros}
                className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 transition-colors"
              >
                <X className="w-4 h-4" />
                Limpiar
              </button>
            )}
          </div>

          {mostrarFiltros && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-4 border-t border-theme grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Estado</label>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value as EstadoInforme)}
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-accent"
                >
                  <option value="">Todos los estados</option>
                  {Object.entries(estadosConfig).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">Tipo</label>
                <select
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value as TipoInforme)}
                  className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-accent"
                >
                  <option value="">Todos los tipos</option>
                  {Object.entries(tiposConfig).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}
        </div>

        {/* Lista de informes */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
              <p className="mt-4 text-theme-secondary">Cargando informes...</p>
            </div>
          </div>
        ) : informesFiltrados.length === 0 ? (
          <div className="bg-theme-card border border-theme rounded-xl p-12 text-center">
            <FileText className="w-16 h-16 text-theme-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-theme-primary mb-2">No hay informes</h3>
            <p className="text-theme-secondary mb-6">
              {hayFiltrosActivos 
                ? 'No se encontraron informes con los filtros aplicados.' 
                : 'Comienza creando tu primer informe pericial.'}
            </p>
            {hayFiltrosActivos ? (
              <button
                onClick={limpiarFiltros}
                className="px-6 py-2 border border-theme text-theme-secondary rounded-lg hover:bg-theme-tertiary transition-colors"
              >
                Limpiar filtros
              </button>
            ) : (
              <button
                onClick={() => navigate('/forense/informes/nuevo')}
                className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors"
              >
                Crear Informe
              </button>
            )}
          </div>
        ) : (
          <div className="bg-theme-card border border-theme rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-theme-tertiary/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-theme-muted uppercase tracking-wider">
                      Informe
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-theme-muted uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-theme-muted uppercase tracking-wider">
                      Perito
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-theme-muted uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-theme-muted uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-theme-muted uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme">
                  {informesFiltrados.map((informe, index) => {
                    const estadoConfig = estadosConfig[informe.estado];
                    const EstadoIcon = estadoConfig.icon;
                    
                    return (
                      <motion.tr
                        key={informe.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-theme-tertiary/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${estadoConfig.bg}`}>
                              <FileText className={`w-5 h-5 ${estadoConfig.color}`} />
                            </div>
                            <div>
                              <p className="font-medium text-theme-primary">{informe.titulo}</p>
                              <p className="text-sm text-theme-muted">
                                {informe.numeroReferencia} • {tiposConfig[informe.tipo]}
                              </p>
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <p className="text-theme-primary">{informe.clienteNombre || 'Sin cliente'}</p>
                          {informe.expedienteReferencia && (
                            <p className="text-sm text-theme-muted">Exp: {informe.expedienteReferencia}</p>
                          )}
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-theme-muted" />
                            <span className="text-theme-primary">{informe.peritoNombre}</span>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${estadoConfig.bg} ${estadoConfig.color}`}>
                            <EstadoIcon className="w-3.5 h-3.5" />
                            {estadoConfig.label}
                          </span>
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-theme-secondary">
                            <Calendar className="w-4 h-4" />
                            <span className="text-sm">
                              {new Date(informe.fechaSolicitud).toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => navigate(`/forense/informes/${informe.id}`)}
                              className="p-2 text-theme-secondary hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                              title="Ver detalle"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => navigate(`/forense/informes/${informe.id}/editar`)}
                              className="p-2 text-theme-secondary hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            
                            <button
                              onClick={() => eliminarInforme(informe.id)}
                              className="p-2 text-theme-secondary hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Resumen */}
        {!loading && informes.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(estadosConfig).map(([estado, config]) => {
              const count = informes.filter(i => i.estado === estado).length;
              const Icon = config.icon;
              return (
                <div key={estado} className="bg-theme-card border border-theme rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg ${config.bg}`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>
                    <span className="text-2xl font-bold text-theme-primary">{count}</span>
                  </div>
                  <p className={`mt-2 text-sm ${config.color}`}>{config.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
