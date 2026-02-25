/**
 * Hook para gestionar doctrina legal
 */

import { useState, useCallback } from 'react';
import {
  buscarDoctrina,
  obtenerDoctrinaPorId,
  agregarAFavoritos,
  eliminarDeFavoritos,
  obtenerFavoritos,
  type DoctrinaItem,
  type BuscarDoctrinaParams,
} from '@/services/bibliotecaLegalApi';

export interface UseDoctrinaReturn {
  doctrinas: DoctrinaItem[];
  doctrina: DoctrinaItem | null;
  favoritos: Array<{ id: string; tipo: string; titulo: string; fechaGuardado: string }>;
  cargando: boolean;
  error: string | null;
  total: number;
  pagina: number;
  totalPaginas: number;
  
  // Acciones
  buscar: (params: BuscarDoctrinaParams) => Promise<void>;
  cargarDoctrina: (id: string) => Promise<void>;
  agregarFavorito: (id: string) => Promise<boolean>;
  eliminarFavorito: (id: string) => Promise<boolean>;
  cargarFavoritos: () => Promise<void>;
  limpiarError: () => void;
}

export function useDoctrina(): UseDoctrinaReturn {
  const [doctrinas, setDoctrinas] = useState<DoctrinaItem[]>([]);
  const [doctrina, setDoctrina] = useState<DoctrinaItem | null>(null);
  const [favoritos, setFavoritos] = useState<UseDoctrinaReturn['favoritos']>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const limpiarError = useCallback(() => setError(null), []);

  const buscar = useCallback(async (params: BuscarDoctrinaParams) => {
    setCargando(true);
    setError(null);

    try {
      const response = await buscarDoctrina(params);
      setDoctrinas(response.resultados);
      setTotal(response.total);
      setPagina(response.pagina);
      setTotalPaginas(response.totalPaginas);
    } catch (err) {
      setError('Error al buscar doctrina');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarDoctrina = useCallback(async (id: string) => {
    setCargando(true);
    setError(null);

    try {
      const data = await obtenerDoctrinaPorId(id);
      setDoctrina(data);
    } catch (err) {
      setError('Error al cargar la doctrina');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  const agregarFavorito = useCallback(async (id: string): Promise<boolean> => {
    try {
      await agregarAFavoritos('doctrina', id);
      return true;
    } catch (err) {
      setError('Error al agregar a favoritos');
      console.error(err);
      return false;
    }
  }, []);

  const eliminarFavorito = useCallback(async (id: string): Promise<boolean> => {
    try {
      await eliminarDeFavoritos('doctrina', id);
      setFavoritos(prev => prev.filter(f => f.id !== id));
      return true;
    } catch (err) {
      setError('Error al eliminar de favoritos');
      console.error(err);
      return false;
    }
  }, []);

  const cargarFavoritos = useCallback(async () => {
    try {
      const favs = await obtenerFavoritos();
      setFavoritos(favs);
    } catch (err) {
      console.error('Error al cargar favoritos:', err);
    }
  }, []);

  return {
    doctrinas,
    doctrina,
    favoritos,
    cargando,
    error,
    total,
    pagina,
    totalPaginas,
    buscar,
    cargarDoctrina,
    agregarFavorito,
    eliminarFavorito,
    cargarFavoritos,
    limpiarError,
  };
}
