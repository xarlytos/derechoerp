/**
 * Hook para gestionar plantillas de documentos
 */

import { useState, useEffect, useCallback } from 'react';
import {
  obtenerPlantillas,
  obtenerPlantillaPorId,
  crearPlantilla,
  actualizarPlantilla,
  eliminarPlantilla,
  generarDocumento,
  descargarDocumento,
  obtenerCategoriasPlantillas,
  type Plantilla,
  type CrearPlantillaData,
  type GenerarDocumentoData,
} from '@/services/bibliotecaLegalApi';

export interface UsePlantillasReturn {
  plantillas: Plantilla[];
  plantilla: Plantilla | null;
  categorias: Array<{ id: string; nombre: string; descripcion: string; icono: string; count: number }>;
  cargando: boolean;
  error: string | null;
  total: number;
  pagina: number;
  totalPaginas: number;
  
  // Acciones
  cargarPlantillas: (params?: { categoria?: string; busqueda?: string; pagina?: number; limit?: number }) => Promise<void>;
  cargarPlantilla: (id: string) => Promise<void>;
  crear: (data: CrearPlantillaData) => Promise<Plantilla | null>;
  actualizar: (id: string, data: Partial<CrearPlantillaData>) => Promise<Plantilla | null>;
  eliminar: (id: string) => Promise<boolean>;
  generar: (data: GenerarDocumentoData) => Promise<{ documentoId: string; downloadUrl: string } | null>;
  descargar: (documentoId: string, nombreArchivo: string) => Promise<void>;
  cargarCategorias: () => Promise<void>;
  
  // Estado
  setPlantilla: (plantilla: Plantilla | null) => void;
  limpiarError: () => void;
}

export function usePlantillas(): UsePlantillasReturn {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [plantilla, setPlantillaState] = useState<Plantilla | null>(null);
  const [categorias, setCategorias] = useState<UsePlantillasReturn['categorias']>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const limpiarError = useCallback(() => setError(null), []);

  const cargarPlantillas = useCallback(async (params?: { categoria?: string; busqueda?: string; pagina?: number; limit?: number }) => {
    setCargando(true);
    setError(null);

    try {
      const response = await obtenerPlantillas(params);
      setPlantillas(response.plantillas);
      setTotal(response.total);
      setPagina(response.pagina);
      setTotalPaginas(response.totalPaginas);
    } catch (err) {
      setError('Error al cargar las plantillas');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarPlantilla = useCallback(async (id: string) => {
    setCargando(true);
    setError(null);

    try {
      const data = await obtenerPlantillaPorId(id);
      setPlantillaState(data);
    } catch (err) {
      setError('Error al cargar la plantilla');
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, []);

  const crear = useCallback(async (data: CrearPlantillaData): Promise<Plantilla | null> => {
    setCargando(true);
    setError(null);

    try {
      const nuevaPlantilla = await crearPlantilla(data);
      setPlantillas(prev => [nuevaPlantilla, ...prev]);
      return nuevaPlantilla;
    } catch (err) {
      setError('Error al crear la plantilla');
      console.error(err);
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const actualizar = useCallback(async (id: string, data: Partial<CrearPlantillaData>): Promise<Plantilla | null> => {
    setCargando(true);
    setError(null);

    try {
      const plantillaActualizada = await actualizarPlantilla(id, data);
      setPlantillas(prev => 
        prev.map(p => p.id === id ? plantillaActualizada : p)
      );
      if (plantilla?.id === id) {
        setPlantillaState(plantillaActualizada);
      }
      return plantillaActualizada;
    } catch (err) {
      setError('Error al actualizar la plantilla');
      console.error(err);
      return null;
    } finally {
      setCargando(false);
    }
  }, [plantilla]);

  const eliminar = useCallback(async (id: string): Promise<boolean> => {
    setCargando(true);
    setError(null);

    try {
      await eliminarPlantilla(id);
      setPlantillas(prev => prev.filter(p => p.id !== id));
      if (plantilla?.id === id) {
        setPlantillaState(null);
      }
      return true;
    } catch (err) {
      setError('Error al eliminar la plantilla');
      console.error(err);
      return false;
    } finally {
      setCargando(false);
    }
  }, [plantilla]);

  const generar = useCallback(async (data: GenerarDocumentoData): Promise<{ documentoId: string; downloadUrl: string } | null> => {
    setCargando(true);
    setError(null);

    try {
      const resultado = await generarDocumento(data);
      return resultado;
    } catch (err) {
      setError('Error al generar el documento');
      console.error(err);
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const descargar = useCallback(async (documentoId: string, nombreArchivo: string): Promise<void> => {
    try {
      const blob = await descargarDocumento(documentoId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Error al descargar el documento');
      console.error(err);
    }
  }, []);

  const cargarCategorias = useCallback(async () => {
    try {
      const cats = await obtenerCategoriasPlantillas();
      setCategorias(cats);
    } catch (err) {
      console.error('Error al cargar categorías:', err);
    }
  }, []);

  const setPlantilla = useCallback((p: Plantilla | null) => {
    setPlantillaState(p);
  }, []);

  return {
    plantillas,
    plantilla,
    categorias,
    cargando,
    error,
    total,
    pagina,
    totalPaginas,
    cargarPlantillas,
    cargarPlantilla,
    crear,
    actualizar,
    eliminar,
    generar,
    descargar,
    cargarCategorias,
    setPlantilla,
    limpiarError,
  };
}
