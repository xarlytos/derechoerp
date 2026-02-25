import { useState, useEffect, useCallback } from 'react';
import { tiempoService, type RegistroTiempo, type CreateRegistroTiempoData, type UpdateRegistroTiempoData, type QueryRegistrosTiempoParams } from '@/services/tiempoService';

interface UseTiempoReturn {
  registros: RegistroTiempo[];
  isLoading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  currentPage: number;
  estadisticas: {
    hoy: number;
    semana: number;
    mes: number;
    pendientes: number;
  } | null;
  timerActivo: { timerId: string; startTime: string; expedienteId?: string; descripcion?: string } | null;
  fetchRegistros: (params?: QueryRegistrosTiempoParams) => Promise<void>;
  createRegistro: (data: CreateRegistroTiempoData) => Promise<RegistroTiempo>;
  updateRegistro: (id: string, data: UpdateRegistroTiempoData) => Promise<RegistroTiempo>;
  deleteRegistro: (id: string) => Promise<void>;
  approveRegistro: (id: string) => Promise<RegistroTiempo>;
  iniciarTimer: (expedienteId?: string, descripcion?: string) => { timerId: string; startTime: string };
  detenerTimer: (descripcion: string, tipo?: string, facturable?: boolean, tarifa?: number) => Promise<RegistroTiempo>;
  refreshEstadisticas: () => Promise<void>;
}

export function useTiempo(): UseTiempoReturn {
  const [registros, setRegistros] = useState<RegistroTiempo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [estadisticas, setEstadisticas] = useState<UseTiempoReturn['estadisticas']>(null);
  const [timerActivo, setTimerActivo] = useState<UseTiempoReturn['timerActivo']>(null);

  const fetchRegistros = useCallback(async (params: QueryRegistrosTiempoParams = {}) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await tiempoService.listarRegistros({
        page: 1,
        limit: 20,
        ...params,
      });

      setRegistros(response.data);
      setTotal(response.meta.total);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
    } catch (e) {
      setError('Error al cargar los registros de tiempo');
      console.error('[Tiempo] Error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createRegistro = useCallback(async (data: CreateRegistroTiempoData): Promise<RegistroTiempo> => {
    const registro = await tiempoService.crearRegistro(data);
    setRegistros(prev => [registro, ...prev]);
    setTotal(prev => prev + 1);
    return registro;
  }, []);

  const updateRegistro = useCallback(async (id: string, data: UpdateRegistroTiempoData): Promise<RegistroTiempo> => {
    const registro = await tiempoService.actualizarRegistro(id, data);
    setRegistros(prev => prev.map(r => r.id === id ? registro : r));
    return registro;
  }, []);

  const deleteRegistro = useCallback(async (id: string): Promise<void> => {
    await tiempoService.eliminarRegistro(id);
    setRegistros(prev => prev.filter(r => r.id !== id));
    setTotal(prev => prev - 1);
  }, []);

  const approveRegistro = useCallback(async (id: string): Promise<RegistroTiempo> => {
    const registro = await tiempoService.aprobarRegistro(id);
    setRegistros(prev => prev.map(r => r.id === id ? registro : r));
    return registro;
  }, []);

  const iniciarTimer = useCallback((expedienteId?: string, descripcion?: string) => {
    const timer = tiempoService.iniciarTimer(expedienteId, descripcion);
    setTimerActivo(timer);
    return timer;
  }, []);

  const detenerTimer = useCallback(async (descripcion: string, tipo?: string, facturable?: boolean, tarifa?: number): Promise<RegistroTiempo> => {
    const registro = await tiempoService.detenerTimer(descripcion, tipo as any, facturable, tarifa);
    setRegistros(prev => [registro, ...prev]);
    setTotal(prev => prev + 1);
    setTimerActivo(null);
    return registro;
  }, []);

  const refreshEstadisticas = useCallback(async () => {
    try {
      const stats = await tiempoService.getEstadisticasDashboard();
      setEstadisticas(stats);
    } catch (e) {
      console.error('[Tiempo] Error loading estadisticas:', e);
    }
  }, []);

  useEffect(() => {
    fetchRegistros();
    refreshEstadisticas();
    
    // Verificar si hay un timer activo al cargar
    const timer = tiempoService.getTimerActivo();
    if (timer) {
      setTimerActivo(timer);
    }
  }, [fetchRegistros, refreshEstadisticas]);

  return {
    registros,
    isLoading,
    error,
    total,
    totalPages,
    currentPage,
    estadisticas,
    timerActivo,
    fetchRegistros,
    createRegistro,
    updateRegistro,
    deleteRegistro,
    approveRegistro,
    iniciarTimer,
    detenerTimer,
    refreshEstadisticas,
  };
}
