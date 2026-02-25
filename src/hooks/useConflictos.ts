import { useState, useCallback, useMemo, useEffect } from 'react';
import { useRole } from './useRole';
import type { UserRole } from '@/types/roles';
import type {
  Conflicto,
  AnalisisConflicto,
  TipoConflicto,
  EstadoConflicto,
  SeveridadConflicto,
  ReglaConflicto
} from '@/types/conflictos';
import { conflictosService } from '@/services/conflictosService';

// ============================================
// TIPOS DE PERMISOS
// ============================================

interface PermisosConflictos {
  puedeVer: boolean;
  puedeEjecutarAnalisis: boolean;
  puedeResolver: boolean;
  puedeConfigurarReglas: boolean;
  puedeVerRelaciones: boolean;
  puedeExportar: boolean;
}

// ============================================
// CONFIGURACIÓN DE PERMISOS POR ROL
// ============================================

const PERMISOS_POR_ROL: Record<UserRole, PermisosConflictos> = {
  super_admin: {
    puedeVer: true,
    puedeEjecutarAnalisis: true,
    puedeResolver: true,
    puedeConfigurarReglas: true,
    puedeVerRelaciones: true,
    puedeExportar: true
  },
  socio: {
    puedeVer: true,
    puedeEjecutarAnalisis: true,
    puedeResolver: true,
    puedeConfigurarReglas: true,
    puedeVerRelaciones: true,
    puedeExportar: true
  },
  abogado_senior: {
    puedeVer: true,
    puedeEjecutarAnalisis: true,
    puedeResolver: true,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: true,
    puedeExportar: true
  },
  abogado_junior: {
    puedeVer: true,
    puedeEjecutarAnalisis: false,
    puedeResolver: false,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: true,
    puedeExportar: false
  },
  paralegal: {
    puedeVer: true,
    puedeEjecutarAnalisis: false,
    puedeResolver: false,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: false,
    puedeExportar: false
  },
  secretario: {
    puedeVer: false,
    puedeEjecutarAnalisis: false,
    puedeResolver: false,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: false,
    puedeExportar: false
  },
  administrador: {
    puedeVer: true,
    puedeEjecutarAnalisis: false,
    puedeResolver: false,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: true,
    puedeExportar: true
  },
  contador: {
    puedeVer: false,
    puedeEjecutarAnalisis: false,
    puedeResolver: false,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: false,
    puedeExportar: false
  },
  recepcionista: {
    puedeVer: false,
    puedeEjecutarAnalisis: false,
    puedeResolver: false,
    puedeConfigurarReglas: false,
    puedeVerRelaciones: false,
    puedeExportar: false
  }
};

// ============================================
// INTERFACES
// ============================================

interface FiltrosConflicto {
  tipo?: TipoConflicto;
  estado?: EstadoConflicto;
  severidad?: SeveridadConflicto;
  expedienteId?: string;
  busqueda?: string;
}

interface UseConflictosReturn {
  // Datos
  conflictos: Conflicto[];
  analisis: AnalisisConflicto[];
  reglas: ReglaConflicto[];
  
  // Estados
  isLoading: boolean;
  isAnalizando: boolean;
  error: string | null;
  
  // Permisos
  permisos: PermisosConflictos;
  
  // CRUD Conflictos
  crearConflicto: (datos: Partial<Conflicto>) => Promise<Conflicto>;
  actualizarConflicto: (id: string, datos: Partial<Conflicto>) => Promise<Conflicto>;
  resolverConflicto: (id: string, resolucion: string, justificacion: string) => Promise<Conflicto>;
  
  // Motor de detección
  ejecutarAnalisis: (expedienteId: string) => Promise<AnalisisConflicto>;
  analizarExpedienteEnTiempoReal: (expedienteId: string) => Promise<Conflicto[]>;
  verificarConflictosExpediente: (expedienteId: string) => Promise<boolean>;
  
  // Búsqueda y filtros
  getConflictosByExpediente: (expedienteId: string) => Promise<Conflicto[]>;
  getAnalisisByExpediente: (expedienteId: string) => Promise<AnalisisConflicto[]>;
  filtrarConflictos: (filtros: FiltrosConflicto) => Conflicto[];
  
  // Estadísticas
  estadisticas: {
    total: number;
    detectados: number;
    enAnalisis: number;
    resueltos: number;
    criticos: number;
    altos: number;
    medios: number;
    bajos: number;
  };
  
  // Configuración
  activarRegla: (reglaId: string) => Promise<void>;
  desactivarRegla: (reglaId: string) => Promise<void>;
  
  // Refetch
  refetch: () => Promise<void>;
}

// ============================================
// HOOK PRINCIPAL
// ============================================

export function useConflictos(): UseConflictosReturn {
  const { role } = useRole();
  
  // Estados
  const [conflictos, setConflictos] = useState<Conflicto[]>([]);
  const [analisis, setAnalisis] = useState<AnalisisConflicto[]>([]);
  const [reglas, setReglas] = useState<ReglaConflicto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalizando, setIsAnalizando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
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
      const [conflictosData, reglasData, stats] = await Promise.all([
        conflictosService.obtenerConflictos(),
        conflictosService.obtenerReglas(),
        conflictosService.obtenerEstadisticasConflictos()
      ]);
      
      setConflictos(conflictosData);
      setReglas(reglasData);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al cargar datos';
      setError(errorMsg);
      console.error('Error cargando datos de conflictos:', err);
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeVer]);
  
  // Cargar datos al montar
  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);
  
  // ============================================
  // CRUD OPERACIONES
  // ============================================
  
  const crearConflicto = useCallback(async (datos: Partial<Conflicto>): Promise<Conflicto> => {
    if (!permisos.puedeEjecutarAnalisis) {
      throw new Error('No tiene permisos para crear conflictos');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const nuevoConflicto = await conflictosService.crearConflicto({
        expedienteId: datos.expedienteId || '',
        tipoConflicto: datos.tipoConflicto || 'potencial',
        severidad: datos.severidad || 'baja',
        entidadA: datos.entidadA || { tipo: 'cliente', id: '', nombre: '' },
        entidadB: datos.entidadB || { tipo: 'parte_contraria', id: '', nombre: '' },
        descripcion: datos.descripcion || '',
        documentosSoporte: datos.documentosSoporte || []
      });
      
      setConflictos(prev => [nuevoConflicto, ...prev]);
      return nuevoConflicto;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al crear conflicto';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEjecutarAnalisis]);
  
  const actualizarConflicto = useCallback(async (
    id: string,
    datos: Partial<Conflicto>
  ): Promise<Conflicto> => {
    if (!permisos.puedeResolver) {
      throw new Error('No tiene permisos para actualizar conflictos');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const conflictoActualizado = await conflictosService.actualizarConflicto(id, datos);
      
      setConflictos(prev => 
        prev.map(c => c.id === id ? conflictoActualizado : c)
      );
      
      return conflictoActualizado;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al actualizar conflicto';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeResolver]);
  
  const resolverConflicto = useCallback(async (
    id: string,
    resolucion: string,
    justificacion: string
  ): Promise<Conflicto> => {
    if (!permisos.puedeResolver) {
      throw new Error('No tiene permisos para resolver conflictos');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const conflictoResuelto = await conflictosService.resolverConflicto(id, {
        resolucion,
        justificacion,
        estado: 'resuelto'
      });
      
      setConflictos(prev => 
        prev.map(c => c.id === id ? conflictoResuelto : c)
      );
      
      return conflictoResuelto;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al resolver conflicto';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeResolver]);
  
  // ============================================
  // MOTOR DE ANÁLISIS
  // ============================================
  
  const ejecutarAnalisis = useCallback(async (expedienteId: string): Promise<AnalisisConflicto> => {
    if (!permisos.puedeEjecutarAnalisis) {
      throw new Error('No tiene permisos para ejecutar análisis');
    }
    
    setIsAnalizando(true);
    setError(null);
    
    try {
      const resultado = await conflictosService.ejecutarAnalisis(expedienteId);
      
      // Actualizar lista de conflictos con los nuevos detectados
      if (resultado.conflictosEncontrados.length > 0) {
        setConflictos(prev => [...resultado.conflictosEncontrados, ...prev]);
      }
      
      // Agregar al historial de análisis
      setAnalisis(prev => [resultado, ...prev]);
      
      return resultado;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al ejecutar análisis';
      setError(errorMsg);
      throw err;
    } finally {
      setIsAnalizando(false);
    }
  }, [permisos.puedeEjecutarAnalisis]);
  
  const analizarExpedienteEnTiempoReal = useCallback(async (
    expedienteId: string
  ): Promise<Conflicto[]> => {
    if (!permisos.puedeEjecutarAnalisis) {
      throw new Error('No tiene permisos para ejecutar análisis');
    }
    
    setIsAnalizando(true);
    setError(null);
    
    try {
      const conflictosDetectados = await conflictosService.analizarExpedienteEnTiempoReal(expedienteId);
      return conflictosDetectados;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error en análisis en tiempo real';
      setError(errorMsg);
      throw err;
    } finally {
      setIsAnalizando(false);
    }
  }, [permisos.puedeEjecutarAnalisis]);
  
  const verificarConflictosExpediente = useCallback(async (expedienteId: string): Promise<boolean> => {
    try {
      const resultado = await conflictosService.verificarConflictosExpediente(expedienteId);
      return resultado.tieneConflictos;
    } catch (err) {
      console.error('Error verificando conflictos:', err);
      return false;
    }
  }, []);
  
  // ============================================
  // BÚSQUEDA Y FILTROS
  // ============================================
  
  const getConflictosByExpediente = useCallback(async (expedienteId: string): Promise<Conflicto[]> => {
    try {
      return await conflictosService.obtenerConflictosPorExpediente(expedienteId);
    } catch (err) {
      console.error('Error obteniendo conflictos por expediente:', err);
      return [];
    }
  }, []);
  
  const getAnalisisByExpediente = useCallback(async (expedienteId: string): Promise<AnalisisConflicto[]> => {
    try {
      return await conflictosService.obtenerHistorialAnalisis(expedienteId);
    } catch (err) {
      console.error('Error obteniendo análisis por expediente:', err);
      return [];
    }
  }, []);
  
  const filtrarConflictos = useCallback((filtros: FiltrosConflicto): Conflicto[] => {
    return conflictos.filter(c => {
      if (filtros.tipo && c.tipoConflicto !== filtros.tipo) return false;
      if (filtros.estado && c.estado !== filtros.estado) return false;
      if (filtros.severidad && c.severidad !== filtros.severidad) return false;
      if (filtros.expedienteId && c.expedienteId !== filtros.expedienteId) return false;
      if (filtros.busqueda) {
        const query = filtros.busqueda.toLowerCase();
        const matchDescripcion = c.descripcion.toLowerCase().includes(query);
        const matchEntidadA = c.entidadA.nombre.toLowerCase().includes(query);
        const matchEntidadB = c.entidadB.nombre.toLowerCase().includes(query);
        if (!matchDescripcion && !matchEntidadA && !matchEntidadB) return false;
      }
      return true;
    });
  }, [conflictos]);
  
  // ============================================
  // CONFIGURACIÓN DE REGLAS
  // ============================================
  
  const activarRegla = useCallback(async (reglaId: string) => {
    if (!permisos.puedeConfigurarReglas) {
      throw new Error('No tiene permisos para configurar reglas');
    }
    
    try {
      const reglaActualizada = await conflictosService.activarRegla(reglaId);
      setReglas(prev => prev.map(r => r.id === reglaId ? reglaActualizada : r));
    } catch (err) {
      console.error('Error activando regla:', err);
      throw err;
    }
  }, [permisos.puedeConfigurarReglas]);
  
  const desactivarRegla = useCallback(async (reglaId: string) => {
    if (!permisos.puedeConfigurarReglas) {
      throw new Error('No tiene permisos para configurar reglas');
    }
    
    try {
      const reglaActualizada = await conflictosService.desactivarRegla(reglaId);
      setReglas(prev => prev.map(r => r.id === reglaId ? reglaActualizada : r));
    } catch (err) {
      console.error('Error desactivando regla:', err);
      throw err;
    }
  }, [permisos.puedeConfigurarReglas]);
  
  // ============================================
  // ESTADÍSTICAS
  // ============================================
  
  const estadisticas = useMemo(() => ({
    total: conflictos.length,
    detectados: conflictos.filter(c => c.estado === 'detectado').length,
    enAnalisis: conflictos.filter(c => c.estado === 'en_analisis').length,
    resueltos: conflictos.filter(c => c.estado === 'resuelto').length,
    criticos: conflictos.filter(c => c.severidad === 'critica').length,
    altos: conflictos.filter(c => c.severidad === 'alta').length,
    medios: conflictos.filter(c => c.severidad === 'media').length,
    bajos: conflictos.filter(c => c.severidad === 'baja').length
  }), [conflictos]);
  
  return {
    conflictos,
    analisis,
    reglas,
    isLoading,
    isAnalizando,
    error,
    permisos,
    crearConflicto,
    actualizarConflicto,
    resolverConflicto,
    ejecutarAnalisis,
    analizarExpedienteEnTiempoReal,
    verificarConflictosExpediente,
    getConflictosByExpediente,
    getAnalisisByExpediente,
    filtrarConflictos,
    estadisticas,
    activarRegla,
    desactivarRegla,
    refetch: cargarDatos
  };
}

export default useConflictos;
