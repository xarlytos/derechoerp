import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderOpen, Calendar, ArrowRight, AlertCircle,
  FileText, Clock, ChevronLeft, Download, Eye,
  Search, Filter, X, CheckCircle, Gavel
} from 'lucide-react';
import type { PortalExpediente, PortalEvento, PortalDocumento } from '@/services/portalService';

interface PortalExpedientesProps {
  expedientes: PortalExpediente[];
  eventos: PortalEvento[];
  documentos: PortalDocumento[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

const getCaseStatusColor = (status: string) => {
  switch (status) {
    case 'ACTIVO':
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    case 'CERRADO':
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    case 'ARCHIVADO':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    case 'SUSPENDIDO':
      return 'bg-red-500/10 text-red-400 border-red-500/20';
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

const getCaseStatusText = (status: string) => {
  switch (status) {
    case 'ACTIVO': return 'Activo';
    case 'CERRADO': return 'Cerrado';
    case 'ARCHIVADO': return 'Archivado';
    case 'SUSPENDIDO': return 'Suspendido';
    default: return status;
  }
};

const getEventTypeColor = (tipo: string) => {
  switch (tipo) {
    case 'AUDIENCIA': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    case 'VISTA': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    case 'PLAZO': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }
};

export default function PortalExpedientes({
  expedientes,
  eventos,
  documentos,
  isLoading = false,
  onRefresh
}: PortalExpedientesProps) {
  const [selectedCase, setSelectedCase] = useState<PortalExpediente | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredExpedientes = useMemo(() => {
    return expedientes.filter(exp => {
      const matchesSearch = !searchQuery || 
        exp.numeroExpediente.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.descripcion?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || exp.estado === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [expedientes, searchQuery, statusFilter]);

  const getExpedienteEvents = (expedienteId: string) => {
    return eventos.filter(e => e.expedienteId === expedienteId);
  };

  const getExpedienteDocuments = (expedienteId: string) => {
    return documentos.filter(d => d.expedienteId === expedienteId);
  };

  if (selectedCase) {
    const caseEvents = getExpedienteEvents(selectedCase.id);
    const caseDocuments = getExpedienteDocuments(selectedCase.id);

    return (
      <div className="space-y-6">
        {/* Header con navegación */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedCase(null)}
            className="flex items-center gap-2 px-4 py-2 text-theme-secondary hover:text-theme-primary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Volver a expedientes
          </button>
        </div>

        {/* Info del expediente */}
        <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Gavel className="w-6 h-6 text-accent" />
                <h2 className="text-2xl font-bold text-theme-primary">
                  {selectedCase.numeroExpediente}
                </h2>
              </div>
              <p className="text-theme-secondary">{selectedCase.descripcion}</p>
            </div>
            <span className={`px-4 py-2 text-sm font-medium rounded-full border ${getCaseStatusColor(selectedCase.estado)}`}>
              {getCaseStatusText(selectedCase.estado)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-theme-tertiary/30 rounded-xl">
              <p className="text-theme-muted mb-1">Tipo</p>
              <p className="font-medium text-theme-primary">{selectedCase.tipo}</p>
            </div>
            <div className="p-4 bg-theme-tertiary/30 rounded-xl">
              <p className="text-theme-muted mb-1">Fecha de inicio</p>
              <p className="font-medium text-theme-primary">
                {new Date(selectedCase.createdAt).toLocaleDateString('es-ES')}
              </p>
            </div>
            <div className="p-4 bg-theme-tertiary/30 rounded-xl">
              <p className="text-theme-muted mb-1">Última actualización</p>
              <p className="font-medium text-theme-primary">
                {new Date(selectedCase.updatedAt).toLocaleDateString('es-ES')}
              </p>
            </div>
          </div>
        </div>

        {/* Eventos/Audiencias */}
        <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-accent" />
            Próximos eventos
          </h3>
          
          {caseEvents.length === 0 ? (
            <p className="text-theme-secondary text-center py-8">
              No hay eventos programados para este expediente
            </p>
          ) : (
            <div className="space-y-3">
              {caseEvents.map((evento) => (
                <motion.div
                  key={evento.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-theme-tertiary/30 rounded-xl flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <p className="font-medium text-theme-primary">{evento.titulo}</p>
                      <p className="text-sm text-theme-secondary">
                        {new Date(evento.fechaInicio).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      {evento.descripcion && (
                        <p className="text-sm text-theme-muted mt-1">{evento.descripcion}</p>
                      )}
                    </div>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getEventTypeColor(evento.tipo)}`}>
                    {evento.tipo}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Documentos del expediente */}
        <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" />
            Documentos relacionados
          </h3>
          
          {caseDocuments.length === 0 ? (
            <p className="text-theme-secondary text-center py-8">
              No hay documentos en este expediente
            </p>
          ) : (
            <div className="space-y-2">
              {caseDocuments.map((doc) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-3 bg-theme-tertiary/30 rounded-xl flex items-center justify-between group hover:bg-theme-tertiary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-theme-muted" />
                    <div>
                      <p className="font-medium text-theme-primary text-sm">{doc.nombre}</p>
                      <p className="text-xs text-theme-muted">
                        Subido el {new Date(doc.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 text-theme-secondary hover:text-accent transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-theme-secondary hover:text-accent transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header y filtros */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-theme-primary">Mis Expedientes</h2>
          <p className="text-sm text-theme-secondary">
            {filteredExpedientes.length} expediente{filteredExpedientes.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Actualizando...' : 'Actualizar'}
          </button>
        )}
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
          <input
            type="text"
            placeholder="Buscar por número o descripción..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-theme-secondary/60 border border-theme rounded-xl text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-accent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 bg-theme-secondary/60 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
        >
          <option value="all">Todos los estados</option>
          <option value="ACTIVO">Activos</option>
          <option value="CERRADO">Cerrados</option>
          <option value="ARCHIVADO">Archivados</option>
          <option value="SUSPENDIDO">Suspendidos</option>
        </select>
      </div>

      {/* Lista de expedientes */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-theme-secondary">Cargando expedientes...</p>
        </div>
      ) : filteredExpedientes.length === 0 ? (
        <div className="text-center py-12 bg-theme-secondary/60 border border-theme rounded-2xl">
          <FolderOpen className="w-16 h-16 text-theme-muted mx-auto mb-4" />
          <p className="text-theme-secondary">
            {searchQuery || statusFilter !== 'all' 
              ? 'No se encontraron expedientes con esos filtros' 
              : 'No tienes expedientes asignados'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredExpedientes.map((expediente) => (
            <motion.div
              key={expediente.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.01 }}
              className="p-6 bg-theme-secondary/60 border border-theme rounded-2xl cursor-pointer hover:border-accent/50 transition-all"
              onClick={() => setSelectedCase(expediente)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-theme-primary">{expediente.numeroExpediente}</h3>
                    <p className="text-sm text-theme-secondary">{expediente.tipo}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getCaseStatusColor(expediente.estado)}`}>
                  {getCaseStatusText(expediente.estado)}
                </span>
              </div>
              
              <p className="text-theme-secondary mb-4 line-clamp-2">{expediente.descripcion}</p>
              
              <div className="flex items-center gap-4 text-sm text-theme-muted">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Actualizado {new Date(expediente.updatedAt).toLocaleDateString('es-ES')}
                </span>
                
                {getExpedienteEvents(expediente.id).length > 0 && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {getExpedienteEvents(expediente.id).length} evento(s)
                  </span>
                )}
                
                {getExpedienteDocuments(expediente.id).length > 0 && (
                  <span className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    {getExpedienteDocuments(expediente.id).length} doc(s)
                  </span>
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t border-theme flex items-center justify-between">
                <span className="text-sm text-accent flex items-center gap-1 group">
                  Ver detalles
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export { PortalExpedientes };
export type { PortalExpedientesProps };
