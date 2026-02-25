/**
 * Página de BOE (Boletín Oficial del Estado)
 * 
 * Integra búsqueda y consulta de documentos del BOE español
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Search,
  Calendar,
  Download,
  ExternalLink,
  Filter,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  AlertCircle,
  RefreshCw,
  X,
  Eye,
  Share2,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { buscarBoe } from '@/services/bibliotecaLegalApi';
import type { BoeDocumento } from '@/types/legislacion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface BOEState {
  documentos: BoeDocumento[];
  documentoSeleccionado: BoeDocumento | null;
  busqueda: string;
  fechaDesde: string;
  fechaHasta: string;
  materia: string;
  pagina: number;
  totalPaginas: number;
  cargando: boolean;
  error: string | null;
}

export default function BOE() {
  const [state, setState] = useState<BOEState>({
    documentos: [],
    documentoSeleccionado: null,
    busqueda: '',
    fechaDesde: '',
    fechaHasta: '',
    materia: '',
    pagina: 1,
    totalPaginas: 1,
    cargando: false,
    error: null,
  });

  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [vistaDetalle, setVistaDetalle] = useState(false);

  // Materias disponibles
  const materias = [
    { id: '', nombre: 'Todas las materias' },
    { id: 'administrativo', nombre: 'Administrativo' },
    { id: 'civil', nombre: 'Civil' },
    { id: 'penal', nombre: 'Penal' },
    { id: 'laboral', nombre: 'Laboral' },
    { id: 'mercantil', nombre: 'Mercantil' },
    { id: 'tributario', nombre: 'Tributario' },
    { id: 'constitucional', nombre: 'Constitucional' },
    { id: 'procesal', nombre: 'Procesal' },
    { id: 'union_europea', nombre: 'Unión Europea' },
  ];

  // Cargar documentos del BOE
  const cargarDocumentos = async () => {
    setState(prev => ({ ...prev, cargando: true, error: null }));
    
    try {
      // Llamada real a la API
      const documentos = await buscarBoe({
        query: state.busqueda,
        fechaDesde: state.fechaDesde ? new Date(state.fechaDesde) : undefined,
        fechaHasta: state.fechaHasta ? new Date(state.fechaHasta) : undefined,
        pagina: state.pagina,
        limit: 20,
      });
      
      setState(prev => ({
        ...prev,
        documentos,
        totalPaginas: Math.ceil(documentos.length / 20) || 1,
        cargando: false,
      }));
    } catch (error) {
      console.error('Error cargando BOE:', error);
      // Si la API falla, mostrar mensaje de error pero no datos mock
      setState(prev => ({
        ...prev,
        error: 'Error al conectar con el servidor. Verifica que el backend esté corriendo.',
        cargando: false,
        documentos: [],
      }));
    }
  };

  useEffect(() => {
    cargarDocumentos();
  }, [state.pagina]);

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    setState(prev => ({ ...prev, pagina: 1 }));
    cargarDocumentos();
  };

  const handleLimpiarFiltros = () => {
    setState(prev => ({
      ...prev,
      busqueda: '',
      fechaDesde: '',
      fechaHasta: '',
      materia: '',
      pagina: 1,
    }));
    cargarDocumentos();
  };

  const verDetalle = (documento: BoeDocumento) => {
    setState(prev => ({ ...prev, documentoSeleccionado: documento }));
    setVistaDetalle(true);
  };

  const getMateriaColor = (materia: string) => {
    const colors: Record<string, string> = {
      administrativo: 'bg-blue-500/20 text-blue-400',
      civil: 'bg-emerald-500/20 text-emerald-400',
      penal: 'bg-red-500/20 text-red-400',
      laboral: 'bg-amber-500/20 text-amber-400',
      mercantil: 'bg-purple-500/20 text-purple-400',
      tributario: 'bg-cyan-500/20 text-cyan-400',
      constitucional: 'bg-rose-500/20 text-rose-400',
      procesal: 'bg-indigo-500/20 text-indigo-400',
      union_europea: 'bg-orange-500/20 text-orange-400',
    };
    return colors[materia] || 'bg-gray-500/20 text-gray-400';
  };

  const getMateriaNombre = (materia: string) => {
    const found = materias.find(m => m.id === materia);
    return found ? found.nombre : materia;
  };

  return (
    <AppLayout title="BOE - Boletín Oficial del Estado">
      <div className="min-h-screen bg-theme-primary">
        {/* Header */}
        <div className="px-6 py-6 border-b border-theme">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-theme-primary">BOE</h1>
                <p className="text-theme-secondary">
                  Boletín Oficial del Estado - Legislación vigente
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMostrarFiltros(!mostrarFiltros)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                  mostrarFiltros
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-theme-secondary border-theme text-theme-secondary hover:text-emerald-400'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filtros
              </button>
              <button
                onClick={cargarDocumentos}
                disabled={state.cargando}
                className="flex items-center gap-2 px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-secondary hover:text-emerald-400 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${state.cargando ? 'animate-spin' : ''}`} />
                Actualizar
              </button>
            </div>
          </div>
        </div>

        {/* Búsqueda y Filtros */}
        <div className="px-6 py-4 border-b border-theme bg-theme-secondary/50">
          <form onSubmit={handleBuscar} className="space-y-4">
            {/* Barra de búsqueda principal */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
              <input
                type="text"
                placeholder="Buscar en el BOE por título, número o contenido..."
                value={state.busqueda}
                onChange={(e) => setState(prev => ({ ...prev, busqueda: e.target.value }))}
                className="w-full pl-12 pr-4 py-3 bg-theme-secondary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-emerald-500 transition-colors"
              />
              {state.busqueda && (
                <button
                  type="button"
                  onClick={() => setState(prev => ({ ...prev, busqueda: '' }))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filtros expandibles */}
            <AnimatePresence>
              {mostrarFiltros && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden"
                >
                  <div>
                    <label className="block text-sm text-theme-secondary mb-2">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Desde
                    </label>
                    <input
                      type="date"
                      value={state.fechaDesde}
                      onChange={(e) => setState(prev => ({ ...prev, fechaDesde: e.target.value }))}
                      className="w-full px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-theme-secondary mb-2">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Hasta
                    </label>
                    <input
                      type="date"
                      value={state.fechaHasta}
                      onChange={(e) => setState(prev => ({ ...prev, fechaHasta: e.target.value }))}
                      className="w-full px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-theme-secondary mb-2">
                      <Filter className="w-4 h-4 inline mr-1" />
                      Materia
                    </label>
                    <select
                      value={state.materia}
                      onChange={(e) => setState(prev => ({ ...prev, materia: e.target.value }))}
                      className="w-full px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-emerald-500"
                    >
                      {materias.map(m => (
                        <option key={m.id} value={m.id}>{m.nombre}</option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Botones de acción */}
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={state.cargando}
                className="flex items-center gap-2 px-6 py-2 bg-emerald-500 text-slate-950 font-medium rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50"
              >
                <Search className="w-4 h-4" />
                Buscar
              </button>
              {(state.busqueda || state.fechaDesde || state.fechaHasta || state.materia) && (
                <button
                  type="button"
                  onClick={handleLimpiarFiltros}
                  className="flex items-center gap-2 px-4 py-2 text-theme-secondary hover:text-theme-primary transition-colors"
                >
                  <X className="w-4 h-4" />
                  Limpiar filtros
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Contenido */}
        <div className="px-6 py-6">
          {state.cargando ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
            </div>
          ) : state.error ? (
            <div className="p-8 text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
              <p className="text-theme-secondary">{state.error}</p>
              <button
                onClick={cargarDocumentos}
                className="mt-4 px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg"
              >
                Reintentar
              </button>
            </div>
          ) : state.documentos.length === 0 ? (
            <div className="p-12 text-center bg-theme-secondary border border-theme rounded-xl">
              <FileText className="w-12 h-12 mx-auto mb-4 text-theme-tertiary" />
              <h3 className="text-lg font-medium text-theme-primary mb-2">
                No se encontraron documentos
              </h3>
              <p className="text-theme-secondary">
                Intenta ajustar tus filtros o términos de búsqueda
              </p>
            </div>
          ) : (
            <>
              {/* Lista de documentos */}
              <div className="space-y-4">
                {state.documentos.map((doc, index) => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-6 bg-theme-secondary border border-theme rounded-xl hover:border-emerald-500/40 transition-all cursor-pointer group"
                    onClick={() => verDetalle(doc)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/20 transition-colors">
                        <FileText className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-theme-primary group-hover:text-emerald-400 transition-colors line-clamp-2">
                              {doc.titulo}
                            </h3>
                            <p className="text-sm text-theme-secondary mt-1">
                              {doc.id} · BOE Nº {doc.numeroDiario} · {format(doc.fechaPublicacion, 'dd/MM/yyyy', { locale: es })}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getMateriaColor(doc.materia)}`}>
                            {getMateriaNombre(doc.materia)}
                          </span>
                        </div>
                        
                        <p className="text-sm text-theme-secondary mt-3 line-clamp-2">
                          {doc.resumen}
                        </p>
                        
                        <div className="flex items-center gap-2 mt-3">
                          {doc.palabrasClave.slice(0, 3).map((kw, i) => (
                            <span key={i} className="px-2 py-0.5 bg-theme-tertiary/50 text-theme-muted rounded text-xs">
                              {kw}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-theme">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              verDetalle(doc);
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            Ver detalle
                          </button>
                          {doc.urlPdf && (
                            <a
                              href={doc.urlPdf}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm text-theme-secondary hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              PDF
                            </a>
                          )}
                          {doc.urlHtml && (
                            <a
                              href={doc.urlHtml}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm text-theme-secondary hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                              BOE.es
                            </a>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              // TODO: Implementar favoritos
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm text-theme-secondary hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                          >
                            <Bookmark className="w-4 h-4" />
                            Guardar
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Paginación */}
              {state.totalPaginas > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <button
                    onClick={() => setState(prev => ({ ...prev, pagina: prev.pagina - 1 }))}
                    disabled={state.pagina === 1}
                    className="flex items-center gap-2 px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-secondary hover:text-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-theme-secondary">
                      Página {state.pagina} de {state.totalPaginas}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => setState(prev => ({ ...prev, pagina: prev.pagina + 1 }))}
                    disabled={state.pagina === state.totalPaginas}
                    className="flex items-center gap-2 px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-secondary hover:text-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal de Detalle */}
        <AnimatePresence>
          {vistaDetalle && state.documentoSeleccionado && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setVistaDetalle(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-theme-secondary border border-theme rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              >
                {/* Header del modal */}
                <div className="p-6 border-b border-theme bg-gradient-to-r from-emerald-500/10 to-transparent">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <FileText className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-theme-primary">
                          {state.documentoSeleccionado.id}
                        </h2>
                        <p className="text-sm text-theme-secondary">
                          BOE Nº {state.documentoSeleccionado.numeroDiario} · {format(state.documentoSeleccionado.fechaPublicacion, 'dd/MM/yyyy', { locale: es })}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setVistaDetalle(false)}
                      className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Contenido del modal */}
                <div className="p-6 overflow-y-auto flex-1">
                  <h3 className="text-lg font-semibold text-theme-primary mb-3">
                    {state.documentoSeleccionado.titulo}
                  </h3>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getMateriaColor(state.documentoSeleccionado.materia)}`}>
                      {getMateriaNombre(state.documentoSeleccionado.materia)}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400">
                      {state.documentoSeleccionado.vigencia === 'vigente' ? '✓ Vigente' : state.documentoSeleccionado.vigencia}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                      <h4 className="text-sm font-medium text-theme-muted mb-2">Resumen</h4>
                      <p className="text-theme-secondary">{state.documentoSeleccionado.resumen}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                        <h4 className="text-sm font-medium text-theme-muted mb-2">Departamento</h4>
                        <p className="text-theme-primary">{state.documentoSeleccionado.departamento}</p>
                      </div>
                      <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                        <h4 className="text-sm font-medium text-theme-muted mb-2">Sección</h4>
                        <p className="text-theme-primary">{state.documentoSeleccionado.seccion} - {state.documentoSeleccionado.apartado}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                      <h4 className="text-sm font-medium text-theme-muted mb-2">Palabras clave</h4>
                      <div className="flex flex-wrap gap-2">
                        {state.documentoSeleccionado.palabrasClave.map((kw, i) => (
                          <span key={i} className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-sm">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer del modal */}
                <div className="p-6 border-t border-theme flex justify-between items-center">
                  <div className="flex gap-2">
                    {state.documentoSeleccionado.urlPdf && (
                      <a
                        href={state.documentoSeleccionado.urlPdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-slate-950 font-medium rounded-lg hover:bg-emerald-400 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Descargar PDF
                      </a>
                    )}
                    {state.documentoSeleccionado.urlHtml && (
                      <a
                        href={state.documentoSeleccionado.urlHtml}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-theme-tertiary text-theme-primary font-medium rounded-lg hover:bg-theme-hover transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Ver en BOE.es
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        // TODO: Implementar compartir
                      }}
                      className="p-2 text-theme-secondary hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                    >
                      <Share2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        // TODO: Implementar favoritos
                      }}
                      className="p-2 text-theme-secondary hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                    >
                      <Bookmark className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
