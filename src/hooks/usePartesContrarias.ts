import { useState, useCallback, useMemo, useEffect } from 'react';
import { useRole } from './useRole';
import type { UserRole } from '@/types/roles';
import type { 
  ParteContraria, 
  RelacionEntidad,
  TipoParte,
  TipoRelacion
} from '@/types/conflictos';
import { conflictosService } from '@/services/conflictosService';

// ============================================
// TIPOS DE PERMISOS
// ============================================

interface PermisosPartesContrarias {
  puedeVer: boolean;
  puedeCrear: boolean;
  puedeEditar: boolean;
  puedeEliminar: boolean;
  puedeImportar: boolean;
  puedeExportar: boolean;
  puedeVerRelaciones: boolean;
  puedeCrearRelaciones: boolean;
}

// ============================================
// CONFIGURACIÓN DE PERMISOS POR ROL
// ============================================

const PERMISOS_POR_ROL: Record<UserRole, PermisosPartesContrarias> = {
  super_admin: {
    puedeVer: true,
    puedeCrear: true,
    puedeEditar: true,
    puedeEliminar: true,
    puedeImportar: true,
    puedeExportar: true,
    puedeVerRelaciones: true,
    puedeCrearRelaciones: true
  },
  socio: {
    puedeVer: true,
    puedeCrear: true,
    puedeEditar: true,
    puedeEliminar: true,
    puedeImportar: true,
    puedeExportar: true,
    puedeVerRelaciones: true,
    puedeCrearRelaciones: true
  },
  abogado_senior: {
    puedeVer: true,
    puedeCrear: true,
    puedeEditar: true,
    puedeEliminar: false,
    puedeImportar: true,
    puedeExportar: true,
    puedeVerRelaciones: true,
    puedeCrearRelaciones: true
  },
  abogado_junior: {
    puedeVer: true,
    puedeCrear: false,
    puedeEditar: false,
    puedeEliminar: false,
    puedeImportar: false,
    puedeExportar: true,
    puedeVerRelaciones: true,
    puedeCrearRelaciones: false
  },
  paralegal: {
    puedeVer: true,
    puedeCrear: true,
    puedeEditar: false,
    puedeEliminar: false,
    puedeImportar: false,
    puedeExportar: false,
    puedeVerRelaciones: true,
    puedeCrearRelaciones: false
  },
  secretario: {
    puedeVer: true,
    puedeCrear: false,
    puedeEditar: false,
    puedeEliminar: false,
    puedeImportar: false,
    puedeExportar: false,
    puedeVerRelaciones: false,
    puedeCrearRelaciones: false
  },
  administrador: {
    puedeVer: true,
    puedeCrear: false,
    puedeEditar: false,
    puedeEliminar: false,
    puedeImportar: false,
    puedeExportar: true,
    puedeVerRelaciones: true,
    puedeCrearRelaciones: false
  },
  contador: {
    puedeVer: false,
    puedeCrear: false,
    puedeEditar: false,
    puedeEliminar: false,
    puedeImportar: false,
    puedeExportar: false,
    puedeVerRelaciones: false,
    puedeCrearRelaciones: false
  },
  recepcionista: {
    puedeVer: false,
    puedeCrear: false,
    puedeEditar: false,
    puedeEliminar: false,
    puedeImportar: false,
    puedeExportar: false,
    puedeVerRelaciones: false,
    puedeCrearRelaciones: false
  }
};

// ============================================
// INTERFACES
// ============================================

interface FiltrosParteContraria {
  tipo?: TipoParte;
  busqueda?: string;
  etiquetas?: string[];
  grupoEmpresarialId?: string;
  expedienteRelacionado?: string;
  abogadoRelacionado?: string;
  tieneConflictos?: boolean;
  fechaDesde?: Date;
  fechaHasta?: Date;
}

interface UsePartesContrariasReturn {
  // Datos
  partes: ParteContraria[];
  partesFiltradas: ParteContraria[];
  relaciones: RelacionEntidad[];
  
  // Estados
  isLoading: boolean;
  error: string | null;
  filtros: FiltrosParteContraria;
  
  // Permisos
  permisos: PermisosPartesContrarias;
  
  // CRUD
  crearParte: (datos: Partial<ParteContraria>) => Promise<ParteContraria>;
  actualizarParte: (id: string, datos: Partial<ParteContraria>) => Promise<ParteContraria>;
  eliminarParte: (id: string) => Promise<void>;
  
  // Búsqueda
  buscarPartes: (query: string, umbral?: number) => Promise<{ parte: ParteContraria; scoreSimilitud: number; camposCoincidentes: string[] }[]>;
  busquedaAvanzada: (filtros: FiltrosParteContraria) => Promise<void>;
  setFiltros: (filtros: FiltrosParteContraria) => void;
  limpiarFiltros: () => void;
  
  // Relaciones
  crearRelacion: (entidadAId: string, entidadBId: string, tipo: TipoRelacion, descripcion?: string) => Promise<RelacionEntidad>;
  eliminarRelacion: (id: string) => Promise<void>;
  obtenerRelaciones: (parteId: string) => Promise<RelacionEntidad[]>;
  obtenerEntidadesRelacionadas: (parteId: string, profundidad?: number) => Promise<{ parte: ParteContraria; nivel: number; tipoRelacion: TipoRelacion }[]>;
  
  // Utilidades
  verificarDuplicado: (nombre: string, documento?: string) => Promise<{ esDuplicado: boolean; parte?: ParteContraria }>;
  obtenerSugerenciasBusqueda: (query: string, limite?: number) => Promise<ParteContraria[]>;
  
  // Import/Export
  exportarCSV: () => Promise<string>;
  importarCSV: (csvContent: string) => Promise<{ exitosos: number; errores: number; mensajes: string[] }>;
  
  // Estadísticas
  estadisticas: {
    total: number;
    fisicas: number;
    juridicas: number;
    conExpedientes: number;
    conConflictos: number;
  };
  
  // Refetch
  refetch: () => Promise<void>;
}

// ============================================
// HOOK PRINCIPAL
// ============================================

export function usePartesContrarias(): UsePartesContrariasReturn {
  const { role } = useRole();
  
  // Estados
  const [partes, setPartes] = useState<ParteContraria[]>([]);
  const [relaciones, setRelaciones] = useState<RelacionEntidad[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filtros, setFiltrosState] = useState<FiltrosParteContraria>({});
  
  // Permisos del rol actual
  const permisos = PERMISOS_POR_ROL[role];
  
  // ============================================
  // CARGA INICIAL
  // ============================================
  
  const cargarDatos = useCallback(async () => {
    if (!permisos.puedeVer) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const partesData = await conflictosService.obtenerPartesContrarias(filtros);
      setPartes(partesData);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al cargar partes contrarias';
      setError(errorMsg);
      console.error('Error cargando partes contrarias:', err);
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeVer, filtros]);
  
  // Cargar datos al montar o cambiar filtros
  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);
  
  // ============================================
  // FILTRADO (Frontend para filtros simples)
  // ============================================
  
  const partesFiltradas = useMemo(() => {
    let resultado = [...partes];
    
    // Filtros que se aplican en frontend
    if (filtros.fechaDesde) {
      resultado = resultado.filter(p => new Date(p.fechaCreacion) >= filtros.fechaDesde!);
    }
    
    if (filtros.fechaHasta) {
      resultado = resultado.filter(p => new Date(p.fechaCreacion) <= filtros.fechaHasta!);
    }
    
    return resultado;
  }, [partes, filtros]);
  
  // ============================================
  // CRUD OPERACIONES
  // ============================================
  
  const crearParte = useCallback(async (datos: Partial<ParteContraria>): Promise<ParteContraria> => {
    if (!permisos.puedeCrear) {
      throw new Error('No tiene permisos para crear partes contrarias');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const nuevaParte = await conflictosService.crearParteContraria({
        tipo: datos.tipo || 'persona_fisica',
        nombreCompleto: datos.nombreCompleto,
        documentoIdentidad: datos.documentoIdentidad,
        razonSocial: datos.razonSocial,
        cifNif: datos.cifNif,
        direccion: datos.direccion,
        contacto: datos.contacto,
        representanteLegal: datos.representanteLegal,
        grupoEmpresarialId: datos.grupoEmpresarialId,
        empresaMatrizId: datos.empresaMatrizId,
        etiquetas: datos.etiquetas,
        notas: datos.notas
      });
      
      setPartes(prev => [nuevaParte, ...prev]);
      return nuevaParte;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al crear la parte contraria';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeCrear]);
  
  const actualizarParte = useCallback(async (id: string, datos: Partial<ParteContraria>): Promise<ParteContraria> => {
    if (!permisos.puedeEditar) {
      throw new Error('No tiene permisos para editar partes contrarias');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const parteActualizada = await conflictosService.actualizarParteContraria(id, {
        nombreCompleto: datos.nombreCompleto,
        documentoIdentidad: datos.documentoIdentidad,
        razonSocial: datos.razonSocial,
        cifNif: datos.cifNif,
        direccion: datos.direccion,
        contacto: datos.contacto,
        representanteLegal: datos.representanteLegal,
        etiquetas: datos.etiquetas,
        notas: datos.notas
      });
      
      setPartes(prev => prev.map(p => p.id === id ? parteActualizada : p));
      return parteActualizada;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al actualizar la parte contraria';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEditar]);
  
  const eliminarParte = useCallback(async (id: string): Promise<void> => {
    if (!permisos.puedeEliminar) {
      throw new Error('No tiene permisos para eliminar partes contrarias');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      await conflictosService.eliminarParteContraria(id);
      setPartes(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al eliminar la parte contraria';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEliminar]);
  
  // ============================================
  // BÚSQUEDA AVANZADA
  // ============================================
  
  const buscarPartes = useCallback(async (
    query: string, 
    umbral: number = 70
  ): Promise<{ parte: ParteContraria; scoreSimilitud: number; camposCoincidentes: string[] }[]> => {
    try {
      return await conflictosService.buscarPartesContrarias(query, umbral);
    } catch (err) {
      console.error('Error en búsqueda:', err);
      return [];
    }
  }, []);
  
  const busquedaAvanzada = useCallback(async (nuevosFiltros: FiltrosParteContraria) => {
    setFiltrosState(nuevosFiltros);
    // El useEffect se encargará de recargar los datos
  }, []);
  
  const setFiltros = useCallback((nuevosFiltros: FiltrosParteContraria) => {
    setFiltrosState(nuevosFiltros);
  }, []);
  
  const limpiarFiltros = useCallback(() => {
    setFiltrosState({});
  }, []);
  
  // ============================================
  // RELACIONES
  // ============================================
  
  const crearRelacion = useCallback(async (
    entidadAId: string, 
    entidadBId: string, 
    tipo: TipoRelacion,
    descripcion?: string
  ): Promise<RelacionEntidad> => {
    if (!permisos.puedeCrearRelaciones) {
      throw new Error('No tiene permisos para crear relaciones');
    }
    
    try {
      const nuevaRelacion = await conflictosService.crearRelacion({
        entidadAId,
        entidadBId,
        tipoRelacion: tipo,
        descripcion
      });
      
      setRelaciones(prev => [...prev, nuevaRelacion]);
      return nuevaRelacion;
    } catch (err) {
      console.error('Error creando relación:', err);
      throw err;
    }
  }, [permisos.puedeCrearRelaciones]);
  
  const eliminarRelacion = useCallback(async (id: string): Promise<void> => {
    if (!permisos.puedeCrearRelaciones) {
      throw new Error('No tiene permisos para eliminar relaciones');
    }
    
    try {
      await conflictosService.eliminarRelacion(id);
      setRelaciones(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error eliminando relación:', err);
      throw err;
    }
  }, [permisos.puedeCrearRelaciones]);
  
  const obtenerRelaciones = useCallback(async (parteId: string): Promise<RelacionEntidad[]> => {
    try {
      return await conflictosService.obtenerRelaciones(parteId);
    } catch (err) {
      console.error('Error obteniendo relaciones:', err);
      return [];
    }
  }, []);
  
  const obtenerEntidadesRelacionadas = useCallback(async (
    parteId: string, 
    profundidad: number = 2
  ): Promise<{ parte: ParteContraria; nivel: number; tipoRelacion: TipoRelacion }[]> => {
    try {
      return await conflictosService.obtenerArbolRelaciones(parteId, profundidad);
    } catch (err) {
      console.error('Error obteniendo árbol de relaciones:', err);
      return [];
    }
  }, []);
  
  // ============================================
  // UTILIDADES
  // ============================================
  
  const verificarDuplicado = useCallback(async (
    nombre: string, 
    documento?: string
  ): Promise<{ esDuplicado: boolean; parte?: ParteContraria }> => {
    try {
      return await conflictosService.verificarDuplicado(nombre, documento);
    } catch (err) {
      console.error('Error verificando duplicado:', err);
      return { esDuplicado: false };
    }
  }, []);
  
  const obtenerSugerenciasBusqueda = useCallback(async (
    query: string, 
    limite: number = 5
  ): Promise<ParteContraria[]> => {
    try {
      const resultados = await conflictosService.buscarPartesContrarias(query, 60);
      return resultados.slice(0, limite).map(r => r.parte);
    } catch (err) {
      console.error('Error obteniendo sugerencias:', err);
      return [];
    }
  }, []);
  
  // ============================================
  // IMPORT/EXPORT CSV
  // ============================================
  
  const exportarCSV = useCallback(async (): Promise<string> => {
    if (!permisos.puedeExportar) {
      throw new Error('No tiene permisos para exportar');
    }
    
    try {
      return await conflictosService.exportarPartesCSV();
    } catch (err) {
      console.error('Error exportando CSV:', err);
      throw err;
    }
  }, [permisos.puedeExportar]);
  
  const importarCSV = useCallback(async (csvContent: string): Promise<{ exitosos: number; errores: number; mensajes: string[] }> => {
    if (!permisos.puedeImportar) {
      throw new Error('No tiene permisos para importar');
    }
    
    try {
      const resultado = await conflictosService.importarPartesCSV(csvContent);
      // Recargar datos después de importar
      await cargarDatos();
      return resultado;
    } catch (err) {
      console.error('Error importando CSV:', err);
      throw err;
    }
  }, [permisos.puedeImportar, cargarDatos]);
  
  // ============================================
  // ESTADÍSTICAS
  // ============================================
  
  const estadisticas = useMemo(() => ({
    total: partes.length,
    fisicas: partes.filter(p => p.tipo === 'persona_fisica').length,
    juridicas: partes.filter(p => p.tipo === 'persona_juridica').length,
    conExpedientes: partes.filter(p => p.totalExpedientes > 0).length,
    conConflictos: partes.filter(p => p.conflictosDetectados > 0).length
  }), [partes]);
  
  return {
    partes,
    partesFiltradas,
    relaciones,
    isLoading,
    error,
    filtros,
    permisos,
    crearParte,
    actualizarParte,
    eliminarParte,
    buscarPartes,
    busquedaAvanzada,
    setFiltros,
    limpiarFiltros,
    crearRelacion,
    eliminarRelacion,
    obtenerRelaciones,
    obtenerEntidadesRelacionadas,
    verificarDuplicado,
    obtenerSugerenciasBusqueda,
    exportarCSV,
    importarCSV,
    estadisticas,
    refetch: cargarDatos
  };
}

export default usePartesContrarias;
