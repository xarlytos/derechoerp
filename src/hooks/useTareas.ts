import { useState, useEffect, useCallback } from 'react';
import { tareaService, type Tarea, type CreateTareaData, type UpdateTareaData, type QueryTareasParams } from '@/services/tareaService';

interface UseTareasReturn {
  tareas: Tarea[];
  isLoading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  currentPage: number;
  estadisticas: {
    total: number;
    pendientes: number;
    enProgreso: number;
    completadas: number;
    vencidas: number;
  } | null;
  fetchTareas: (params?: QueryTareasParams) => Promise<void>;
  createTarea: (data: CreateTareaData) => Promise<Tarea>;
  updateTarea: (id: string, data: UpdateTareaData) => Promise<Tarea>;
  deleteTarea: (id: string) => Promise<void>;
  completeTarea: (id: string) => Promise<Tarea>;
  addComentario: (tareaId: string, contenido: string) => Promise<void>;
  refreshEstadisticas: () => Promise<void>;
}

export function useTareas(): UseTareasReturn {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [estadisticas, setEstadisticas] = useState<UseTareasReturn['estadisticas']>(null);

  const fetchTareas = useCallback(async (params: QueryTareasParams = {}) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await tareaService.listarTareas({
        page: 1,
        limit: 20,
        ...params,
      });

      setTareas(response.data);
      setTotal(response.meta.total);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
    } catch (e) {
      setError('Error al cargar las tareas');
      console.error('[Tareas] Error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTarea = useCallback(async (data: CreateTareaData): Promise<Tarea> => {
    const tarea = await tareaService.crearTarea(data);
    setTareas(prev => [tarea, ...prev]);
    setTotal(prev => prev + 1);
    return tarea;
  }, []);

  const updateTarea = useCallback(async (id: string, data: UpdateTareaData): Promise<Tarea> => {
    const tarea = await tareaService.actualizarTarea(id, data);
    setTareas(prev => prev.map(t => t.id === id ? tarea : t));
    return tarea;
  }, []);

  const deleteTarea = useCallback(async (id: string): Promise<void> => {
    await tareaService.eliminarTarea(id);
    setTareas(prev => prev.filter(t => t.id !== id));
    setTotal(prev => prev - 1);
  }, []);

  const completeTarea = useCallback(async (id: string): Promise<Tarea> => {
    const tarea = await tareaService.completarTarea(id);
    setTareas(prev => prev.map(t => t.id === id ? tarea : t));
    return tarea;
  }, []);

  const addComentario = useCallback(async (tareaId: string, contenido: string): Promise<void> => {
    await tareaService.agregarComentario(tareaId, contenido);
    // Refrescar la tarea para obtener el nuevo comentario
    const tareaActualizada = await tareaService.obtenerTarea(tareaId);
    setTareas(prev => prev.map(t => t.id === tareaId ? tareaActualizada : t));
  }, []);

  const refreshEstadisticas = useCallback(async () => {
    try {
      const stats = await tareaService.getEstadisticas();
      setEstadisticas(stats);
    } catch (e) {
      console.error('[Tareas] Error loading estadisticas:', e);
    }
  }, []);

  useEffect(() => {
    fetchTareas();
    refreshEstadisticas();
  }, [fetchTareas, refreshEstadisticas]);

  return {
    tareas,
    isLoading,
    error,
    total,
    totalPages,
    currentPage,
    estadisticas,
    fetchTareas,
    createTarea,
    updateTarea,
    deleteTarea,
    completeTarea,
    addComentario,
    refreshEstadisticas,
  };
}
