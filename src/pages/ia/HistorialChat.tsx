// M11 - IA Legal: Historial de Chat
// Gestión del historial de conversaciones con IA

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, Trash2, MessageSquare, Clock, ChevronRight,
  Plus, Filter, Download, Archive, MoreVertical,
  Calendar, Bot
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService, type Conversacion } from '@/services/iaService';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

export default function HistorialChat() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroFecha, setFiltroFecha] = useState('todos');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    cargarConversaciones();
  }, []);

  const cargarConversaciones = async () => {
    setIsLoading(true);
    try {
      const data = await iaService.obtenerConversaciones();
      setConversaciones(data);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo cargar el historial de conversaciones',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const eliminarConversacion = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta conversación?')) return;
    
    try {
      await iaService.eliminarConversacion(id);
      setConversaciones(prev => prev.filter(c => c.id !== id));
      showToast({
        type: 'success',
        title: 'Eliminada',
        message: 'Conversación eliminada correctamente',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo eliminar la conversación',
      });
    }
  };

  const eliminarSeleccionadas = async () => {
    if (!confirm(`¿Estás seguro de que deseas eliminar ${selectedIds.size} conversaciones?`)) return;
    
    try {
      const promises = Array.from(selectedIds).map(id => iaService.eliminarConversacion(id));
      await Promise.all(promises);
      setConversaciones(prev => prev.filter(c => !selectedIds.has(c.id)));
      setSelectedIds(new Set());
      showToast({
        type: 'success',
        title: 'Eliminadas',
        message: `${selectedIds.size} conversaciones eliminadas`,
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudieron eliminar todas las conversaciones',
      });
    }
  };

  const toggleSeleccion = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const seleccionarTodas = () => {
    if (selectedIds.size === conversacionesFiltradas.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(conversacionesFiltradas.map(c => c.id)));
    }
  };

  const formatearFecha = (fecha: Date) => {
    const date = new Date(fecha);
    const hoy = new Date();
    const ayer = new Date(hoy);
    ayer.setDate(ayer.getDate() - 1);

    if (date.toDateString() === hoy.toDateString()) {
      return `Hoy, ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === ayer.toDateString()) {
      return `Ayer, ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  };

  const conversacionesFiltradas = conversaciones.filter(conv => {
    const matchBusqueda = conv.title.toLowerCase().includes(busqueda.toLowerCase());
    
    if (filtroFecha === 'todos') return matchBusqueda;
    
    const fecha = new Date(conv.updatedAt);
    const hoy = new Date();
    
    switch (filtroFecha) {
      case 'hoy':
        return matchBusqueda && fecha.toDateString() === hoy.toDateString();
      case 'semana':
        const semanaAtras = new Date(hoy);
        semanaAtras.setDate(semanaAtras.getDate() - 7);
        return matchBusqueda && fecha >= semanaAtras;
      case 'mes':
        const mesAtras = new Date(hoy);
        mesAtras.setMonth(mesAtras.getMonth() - 1);
        return matchBusqueda && fecha >= mesAtras;
      default:
        return matchBusqueda;
    }
  });

  return (
    <AppLayout title="Historial de Chat" subtitle="Gestiona tus conversaciones con IA">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Historial de Conversaciones</h1>
            <p className="text-theme-secondary">Gestiona y accede a tus consultas anteriores</p>
          </div>
          <Button
            onClick={() => navigate('/ia/chat/nueva')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nueva Conversación
          </Button>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-theme-card border border-theme rounded-xl p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
              <input
                type="text"
                placeholder="Buscar conversaciones..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
              />
            </div>
            <select
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="px-4 py-2 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="todos">Todas las fechas</option>
              <option value="hoy">Hoy</option>
              <option value="semana">Última semana</option>
              <option value="mes">Último mes</option>
            </select>
          </div>

          {/* Barra de acciones masivas */}
          {selectedIds.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between mt-4 pt-4 border-t border-theme"
            >
              <span className="text-sm text-theme-secondary">
                {selectedIds.size} seleccionada{selectedIds.size !== 1 && 's'}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={eliminarSeleccionadas}
                  className="px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-xl flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Lista de conversaciones */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-theme-card border border-theme rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-5 h-5 bg-theme-tertiary rounded" />
                  <div className="w-10 h-10 bg-theme-tertiary rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-theme-tertiary rounded w-1/3" />
                    <div className="h-3 bg-theme-tertiary rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : conversacionesFiltradas.length > 0 ? (
          <div className="space-y-3">
            {/* Header de selección */}
            <div className="flex items-center gap-3 px-4 py-2">
              <input
                type="checkbox"
                checked={selectedIds.size > 0 && selectedIds.size === conversacionesFiltradas.length}
                onChange={seleccionarTodas}
                className="w-4 h-4 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
              />
              <span className="text-sm text-theme-muted">
                {selectedIds.size > 0 ? `${selectedIds.size} seleccionadas` : 'Seleccionar todas'}
              </span>
            </div>

            {conversacionesFiltradas.map((conv, index) => (
              <motion.div
                key={conv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-theme-card border border-theme rounded-xl p-4 hover:border-accent/30 transition-all group"
              >
                <div className="flex items-center gap-4"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(conv.id)}
                    onChange={() => toggleSeleccion(conv.id)}
                    className="w-4 h-4 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
                  />

                  <div className="w-10 h-10 bg-gradient-to-br from-accent/20 to-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0"
                  >
                    <Bot className="w-5 h-5 text-accent" />
                  </div>

                  <button
                    onClick={() => navigate(`/ia/chat/${conv.id}`)}
                    className="flex-1 text-left"
                  >
                    <h3 className="font-medium text-theme-primary group-hover:text-accent transition-colors">
                      {conv.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-theme-muted flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatearFecha(conv.updatedAt)}
                      </span>
                      <span className="text-xs text-theme-muted">
                        {conv.mensajes?.length || 0} mensajes
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => eliminarConversacion(conv.id)}
                    className="p-2 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                    title="Eliminar conversación"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <ChevronRight className="w-5 h-5 text-theme-muted" />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-theme-card border border-theme rounded-xl p-12 text-center"
          >
            <MessageSquare className="w-16 h-16 text-theme-muted mx-auto mb-4" />
            <p className="text-xl font-medium text-theme-primary">No hay conversaciones</p>
            <p className="text-theme-secondary mt-2">
              {busqueda ? 'No se encontraron conversaciones con ese término' : 'Aún no has iniciado ninguna conversación con el asistente IA'}
            </p>
            <button
              onClick={() => navigate('/ia/chat/nueva')}
              className="mt-6 px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors"
            >
              Iniciar primera conversación
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
