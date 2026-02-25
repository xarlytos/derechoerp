/**
 * Página de Doctrina Legal
 * 
 * Acceso a doctrina, comentarios y análisis jurídicos
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Search,
  ExternalLink,
  Filter,
  ChevronRight,
  FileText,
  GraduationCap,
  Library,
  AlertCircle,
  X,
  Download,
  Bookmark,
  Share2,
  Eye,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { buscarDoctrina } from '@/services/bibliotecaLegalApi';
import type { DoctrinaItem as DoctrinaItemType } from '@/services/bibliotecaLegalApi';

interface DoctrinaItem extends DoctrinaItemType {
  id: string;
  titulo: string;
  autor: string;
  revista: string;
  fecha: string;
  materia: string;
  resumen: string;
  palabrasClave: string[];
  tipo: 'articulo' | 'monografia' | 'comentario' | 'estudio';
  url?: string;
  pdfUrl?: string;
}

export default function Doctrina() {
  const [busqueda, setBusqueda] = useState('');
  const [materia, setMateria] = useState('');
  const [tipo, setTipo] = useState('');
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [itemSeleccionado, setItemSeleccionado] = useState<DoctrinaItem | null>(null);
  const [doctrinas, setDoctrinas] = useState<DoctrinaItem[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalResultados, setTotalResultados] = useState(0);

  // Materias disponibles
  const materias = [
    { id: '', nombre: 'Todas las materias' },
    { id: 'civil', nombre: 'Derecho Civil' },
    { id: 'penal', nombre: 'Derecho Penal' },
    { id: 'laboral', nombre: 'Derecho Laboral' },
    { id: 'administrativo', nombre: 'Derecho Administrativo' },
    { id: 'mercantil', nombre: 'Derecho Mercantil' },
    { id: 'constitucional', nombre: 'Derecho Constitucional' },
    { id: 'procesal', nombre: 'Derecho Procesal' },
    { id: 'tributario', nombre: 'Derecho Tributario' },
  ];

  const tipos = [
    { id: '', nombre: 'Todos los tipos' },
    { id: 'articulo', nombre: 'Artículo' },
    { id: 'monografia', nombre: 'Monografía' },
    { id: 'comentario', nombre: 'Comentario' },
    { id: 'estudio', nombre: 'Estudio' },
  ];

  // Cargar doctrinas desde el backend
  useEffect(() => {
    const cargarDoctrinas = async () => {
      setCargando(true);
      setError(null);
      
      try {
        const response = await buscarDoctrina({
          query: busqueda,
          materia: materia,
          tipo: tipo,
          pagina: 1,
          limit: 50,
        });
        
        setDoctrinas(response.resultados);
        setTotalResultados(response.total);
      } catch (err) {
        console.error('Error cargando doctrina:', err);
        setError('Error al conectar con el servidor. Verifica que el backend esté corriendo.');
        setDoctrinas([]);
      } finally {
        setCargando(false);
      }
    };

    cargarDoctrinas();
  }, [busqueda, materia, tipo]);

  const getMateriaColor = (materia: string) => {
    const colors: Record<string, string> = {
      civil: 'bg-blue-500/20 text-blue-400',
      penal: 'bg-red-500/20 text-red-400',
      laboral: 'bg-amber-500/20 text-amber-400',
      administrativo: 'bg-emerald-500/20 text-emerald-400',
      mercantil: 'bg-purple-500/20 text-purple-400',
      constitucional: 'bg-rose-500/20 text-rose-400',
      procesal: 'bg-indigo-500/20 text-indigo-400',
      tributario: 'bg-cyan-500/20 text-cyan-400',
    };
    return colors[materia] || 'bg-gray-500/20 text-gray-400';
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'articulo': return <FileText className="w-4 h-4" />;
      case 'monografia': return <BookOpen className="w-4 h-4" />;
      case 'comentario': return <Library className="w-4 h-4" />;
      case 'estudio': return <GraduationCap className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const doctrinasFiltradas = doctrinas;

  return (
    <AppLayout title="Doctrina Legal">
      <div className="min-h-screen bg-theme-primary">
        {/* Header */}
        <div className="px-6 py-6 border-b border-theme">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-theme-primary">Doctrina Legal</h1>
                <p className="text-theme-secondary">
                  Artículos, estudios y comentarios jurídicos
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMostrarFiltros(!mostrarFiltros)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                  mostrarFiltros
                    ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400'
                    : 'bg-theme-secondary border-theme text-theme-secondary hover:text-indigo-400'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filtros
              </button>
            </div>
          </div>
        </div>

        {/* Búsqueda y Filtros */}
        <div className="px-6 py-4 border-b border-theme bg-theme-secondary/50">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
              <input
                type="text"
                placeholder="Buscar en doctrina por título, autor o palabras clave..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-theme-secondary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-indigo-500 transition-colors"
              />
              {busqueda && (
                <button
                  onClick={() => setBusqueda('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <AnimatePresence>
              {mostrarFiltros && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden"
                >
                  <div>
                    <label className="block text-sm text-theme-secondary mb-2">
                      <Filter className="w-4 h-4 inline mr-1" />
                      Materia
                    </label>
                    <select
                      value={materia}
                      onChange={(e) => setMateria(e.target.value)}
                      className="w-full px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-indigo-500"
                    >
                      {materias.map(m => (
                        <option key={m.id} value={m.id}>{m.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-theme-secondary mb-2">
                      <FileText className="w-4 h-4 inline mr-1" />
                      Tipo de documento
                    </label>
                    <select
                      value={tipo}
                      onChange={(e) => setTipo(e.target.value)}
                      className="w-full px-4 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-indigo-500"
                    >
                      {tipos.map(t => (
                        <option key={t.id} value={t.id}>{t.nombre}</option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {(busqueda || materia || tipo) && (
              <button
                onClick={() => {
                  setBusqueda('');
                  setMateria('');
                  setTipo('');
                }}
                className="flex items-center gap-2 text-sm text-theme-secondary hover:text-theme-primary transition-colors"
              >
                <X className="w-4 h-4" />
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        {/* Contenido */}
        <div className="px-6 py-6">
          {cargando ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400"></div>
            </div>
          ) : error ? (
            <div className="p-8 text-center bg-theme-secondary border border-theme rounded-xl">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
              <p className="text-theme-secondary">{error}</p>
              <button
                onClick={() => {
                  setBusqueda('');
                  setMateria('');
                  setTipo('');
                }}
                className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-400 transition-colors"
              >
                Reintentar
              </button>
            </div>
          ) : doctrinasFiltradas.length === 0 ? (
            <div className="p-12 text-center bg-theme-secondary border border-theme rounded-xl">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-theme-tertiary" />
              <h3 className="text-lg font-medium text-theme-primary mb-2">
                No se encontraron documentos
              </h3>
              <p className="text-theme-secondary">
                Intenta ajustar tus filtros o términos de búsqueda
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {doctrinasFiltradas.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 bg-theme-secondary border border-theme rounded-xl hover:border-indigo-500/40 transition-all cursor-pointer group"
                  onClick={() => setItemSeleccionado(item)}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      {getTipoIcon(item.tipo)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-theme-primary group-hover:text-indigo-400 transition-colors line-clamp-2">
                            {item.titulo}
                          </h3>
                          <p className="text-sm text-theme-secondary mt-1">
                            {item.autor} · {item.revista} · {new Date(item.fecha).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getMateriaColor(item.materia)}`}>
                          {materias.find(m => m.id === item.materia)?.nombre || item.materia}
                        </span>
                      </div>

                      <p className="text-sm text-theme-secondary mt-3 line-clamp-2">
                        {item.resumen}
                      </p>

                      <div className="flex items-center gap-2 mt-3">
                        {item.palabrasClave.slice(0, 3).map((kw, i) => (
                          <span key={i} className="px-2 py-0.5 bg-theme-tertiary/50 text-theme-muted rounded text-xs">
                            {kw}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-theme">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setItemSeleccionado(item);
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Ver detalle
                        </button>
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1 px-3 py-1.5 text-sm text-theme-secondary hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Ver online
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
          )}
        </div>

        {/* Modal de Detalle */}
        <AnimatePresence>
          {itemSeleccionado && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setItemSeleccionado(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-theme-secondary border border-theme rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              >
                {/* Header */}
                <div className="p-6 border-b border-theme bg-gradient-to-r from-indigo-500/10 to-transparent">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                        {getTipoIcon(itemSeleccionado.tipo)}
                      </div>
                      <div>
                        <span className="text-xs text-indigo-400 font-medium uppercase">
                          {tipos.find(t => t.id === itemSeleccionado.tipo)?.nombre}
                        </span>
                        <h2 className="text-xl font-bold text-theme-primary">
                          {itemSeleccionado.titulo}
                        </h2>
                      </div>
                    </div>
                    <button
                      onClick={() => setItemSeleccionado(null)}
                      className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-6 overflow-y-auto flex-1">
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getMateriaColor(itemSeleccionado.materia)}`}>
                        {materias.find(m => m.id === itemSeleccionado.materia)?.nombre}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                        <h4 className="text-sm font-medium text-theme-muted mb-2">Autor</h4>
                        <p className="text-theme-primary">{itemSeleccionado.autor}</p>
                      </div>
                      <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                        <h4 className="text-sm font-medium text-theme-muted mb-2">Publicación</h4>
                        <p className="text-theme-primary">{itemSeleccionado.revista}</p>
                        <p className="text-sm text-theme-secondary">
                          {new Date(itemSeleccionado.fecha).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                      <h4 className="text-sm font-medium text-theme-muted mb-2">Resumen</h4>
                      <p className="text-theme-secondary">{itemSeleccionado.resumen}</p>
                    </div>

                    <div className="p-4 bg-theme-tertiary/50 rounded-xl">
                      <h4 className="text-sm font-medium text-theme-muted mb-2">Palabras clave</h4>
                      <div className="flex flex-wrap gap-2">
                        {itemSeleccionado.palabrasClave.map((kw, i) => (
                          <span key={i} className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded text-sm">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-theme flex justify-between items-center">
                  <div className="flex gap-2">
                    {itemSeleccionado.url && (
                      <a
                        href={itemSeleccionado.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white font-medium rounded-lg hover:bg-indigo-400 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Ver en revista
                      </a>
                    )}
                    {itemSeleccionado.pdfUrl && (
                      <button
                        onClick={() => {
                          // TODO: Implementar descarga
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-theme-tertiary text-theme-primary font-medium rounded-lg hover:bg-theme-hover transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Descargar PDF
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        // TODO: Implementar compartir
                      }}
                      className="p-2 text-theme-secondary hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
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
