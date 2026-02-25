// M11 - IA Legal: Escritos Guardados
// Listado y gestión de escritos generados

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, Search, Trash2, Edit3, Download, Eye,
  Plus, Clock, FolderOpen, Filter, ChevronRight,
  Calendar, Tag, MoreVertical, Copy, CheckCircle2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService, type EscritoGenerado } from '@/services/iaService';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

export default function EscritosGuardados() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [escritos, setEscritos] = useState<EscritoGenerado[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    cargarEscritos();
  }, []);

  const cargarEscritos = async () => {
    setIsLoading(true);
    try {
      const data = await iaService.obtenerEscritosGuardados();
      setEscritos(data);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron cargar los escritos guardados',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const eliminarEscrito = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este escrito?')) return;
    
    try {
      await iaService.eliminarEscrito(id);
      setEscritos(prev => prev.filter(e => e.id !== id));
      if (selectedId === id) setSelectedId(null);
      showToast({
        type: 'success',
        title: 'Eliminado',
        message: 'Escrito eliminado correctamente',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar el escrito',
      });
    }
  };

  const copiarContenido = (contenido: string) => {
    navigator.clipboard.writeText(contenido);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
    showToast({
      type: 'success',
      title: 'Copiado',
      message: 'Contenido copiado al portapapeles',
    });
  };

  const descargarEscrito = (escrito: EscritoGenerado) => {
    const blob = new Blob([escrito.contenido], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${escrito.titulo.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatearFecha = (fecha: Date) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const escritosFiltrados = escritos.filter(escrito => {
    const matchBusqueda = escrito.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                         escrito.tipo.toLowerCase().includes(busqueda.toLowerCase());
    const matchTipo = filtroTipo === 'todos' || escrito.tipo === filtroTipo;
    return matchBusqueda && matchTipo;
  });

  const escritoSeleccionado = escritos.find(e => e.id === selectedId);

  const tiposUnicos = Array.from(new Set(escritos.map(e => e.tipo)));

  return (
    <AppLayout title="Escritos Guardados" subtitle="Gestiona tus escritos generados">
      <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-140px)]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* Panel izquierdo - Lista */}
          <div className="lg:col-span-1 flex flex-col h-full">
            {/* Header */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-bold text-theme-primary">Escritos Guardados</h1>
                <Button
                  size="sm"
                  onClick={() => navigate('/ia/generador/crear')}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Nuevo
                </Button>
              </div>

              {/* Búsqueda y filtros */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                  <input
                    type="text"
                    placeholder="Buscar escritos..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-theme-card border border-theme rounded-xl text-sm text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
                  />
                </div>

                <select
                  value={filtroTipo}
                  onChange={(e) => setFiltroTipo(e.target.value)}
                  className="w-full px-3 py-2 bg-theme-card border border-theme rounded-xl text-sm text-theme-primary"
                >
                  <option value="todos">Todos los tipos</option>
                  {tiposUnicos.map((tipo) => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Lista de escritos */}
            <div className="flex-1 overflow-y-auto space-y-2">
              {isLoading ? (
                <>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-theme-card border border-theme rounded-xl p-4 animate-pulse">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-theme-tertiary rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-theme-tertiary rounded w-3/4" />
                          <div className="h-3 bg-theme-tertiary rounded w-1/2" />
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              ) : escritosFiltrados.length > 0 ? (
                escritosFiltrados.map((escrito, index) => (
                  <motion.button
                    key={escrito.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedId(escrito.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      selectedId === escrito.id
                        ? 'border-accent bg-accent/10'
                        : 'border-theme bg-theme-card hover:border-accent/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-accent" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-theme-primary truncate">{escrito.titulo}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                            {escrito.tipo}
                          </span>
                          <span className="text-xs text-theme-muted">
                            {formatearFecha(escrito.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                ))
              ) : (
                <div className="text-center py-8">
                  <FolderOpen className="w-12 h-12 text-theme-muted mx-auto mb-3" />
                  <p className="text-theme-secondary">No hay escritos guardados</p>
                  <button
                    onClick={() => navigate('/ia/generador/crear')}
                    className="mt-4 text-accent hover:underline text-sm"
                  >
                    Crear tu primer escrito
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Panel derecho - Vista previa */}
          <div className="lg:col-span-2 bg-theme-card border border-theme rounded-xl overflow-hidden flex flex-col">
            {escritoSeleccionado ? (
              <>
                {/* Header del escrito */}
                <div className="p-4 border-b border-theme flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-theme-primary">{escritoSeleccionado.titulo}</h2>
                    <div className="flex items-center gap-3 mt-1 text-sm text-theme-muted">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {escritoSeleccionado.tipo}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatearFecha(escritoSeleccionado.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copiarContenido(escritoSeleccionado.contenido)}
                      className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-xl transition-colors"
                      title="Copiar contenido"
                    >
                      {copiado ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    
                    <button
                      onClick={() => descargarEscrito(escritoSeleccionado)}
                      className="p-2 text-theme-muted hover:text-theme-primary hover:bg-theme-tertiary rounded-xl transition-colors"
                      title="Descargar"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => eliminarEscrito(escritoSeleccionado.id)}
                      className="p-2 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Contenido */}
                <div className="flex-1 overflow-y-auto p-6">
                  <pre className="whitespace-pre-wrap text-sm text-theme-primary font-mono leading-relaxed">
                    {escritoSeleccionado.contenido}
                  </pre>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-theme bg-theme-tertiary/50">
                  <p className="text-xs text-theme-muted">
                    ⚠️ Este escrito fue generado por IA como borrador. Revísalo antes de su uso oficial.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-theme-muted mx-auto mb-4" />
                  <p className="text-theme-secondary">Selecciona un escrito para ver su contenido</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
