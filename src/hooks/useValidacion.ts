import { useState, useCallback, useMemo, useEffect } from 'react';
import { useRole } from './useRole';
import type { UserRole } from '@/types/roles';
import type {
  ValidacionExpediente,
  ItemChecklist,
  Conflicto
} from '@/types/conflictos';
import { conflictosService } from '@/services/conflictosService';

// ============================================
// TIPOS DE PERMISOS
// ============================================

interface PermisosValidacion {
  puedeVer: boolean;
  puedeEjecutarValidacion: boolean;
  puedeAprobar: boolean;
  puedeRechazar: boolean;
  puedeEscalar: boolean;
  puedeVerTodas: boolean;
}

// ============================================
// CONFIGURACIÓN DE PERMISOS POR ROL
// ============================================

const PERMISOS_POR_ROL: Record<UserRole, PermisosValidacion> = {
  super_admin: {
    puedeVer: true,
    puedeEjecutarValidacion: true,
    puedeAprobar: true,
    puedeRechazar: true,
    puedeEscalar: true,
    puedeVerTodas: true
  },
  socio: {
    puedeVer: true,
    puedeEjecutarValidacion: true,
    puedeAprobar: true,
    puedeRechazar: true,
    puedeEscalar: false,
    puedeVerTodas: true
  },
  abogado_senior: {
    puedeVer: true,
    puedeEjecutarValidacion: true,
    puedeAprobar: true,
    puedeRechazar: true,
    puedeEscalar: true,
    puedeVerTodas: false
  },
  abogado_junior: {
    puedeVer: true,
    puedeEjecutarValidacion: false,
    puedeAprobar: false,
    puedeRechazar: false,
    puedeEscalar: false,
    puedeVerTodas: false
  },
  paralegal: {
    puedeVer: true,
    puedeEjecutarValidacion: false,
    puedeAprobar: false,
    puedeRechazar: false,
    puedeEscalar: false,
    puedeVerTodas: false
  },
  secretario: {
    puedeVer: false,
    puedeEjecutarValidacion: false,
    puedeAprobar: false,
    puedeRechazar: false,
    puedeEscalar: false,
    puedeVerTodas: false
  },
  administrador: {
    puedeVer: true,
    puedeEjecutarValidacion: false,
    puedeAprobar: false,
    puedeRechazar: false,
    puedeEscalar: false,
    puedeVerTodas: true
  },
  contador: {
    puedeVer: false,
    puedeEjecutarValidacion: false,
    puedeAprobar: false,
    puedeRechazar: false,
    puedeEscalar: false,
    puedeVerTodas: false
  },
  recepcionista: {
    puedeVer: false,
    puedeEjecutarValidacion: false,
    puedeAprobar: false,
    puedeRechazar: false,
    puedeEscalar: false,
    puedeVerTodas: false
  }
};

// ============================================
// CHECKLIST PREDEFINIDO
// ============================================

export const CHECKLIST_PREDEFINIDO: Omit<ItemChecklist, 'id' | 'completado'>[] = [
  {
    categoria: 'parte_contraria',
    descripcion: 'Verificar base de datos de partes contrarias',
    requerido: true
  },
  {
    categoria: 'cliente',
    descripcion: 'Revisar conflictos con clientes actuales',
    requerido: true
  },
  {
    categoria: 'abogado',
    descripcion: 'Validar disponibilidad del abogado asignado',
    requerido: true
  },
  {
    categoria: 'materia',
    descripcion: 'Confirmar competencia en la materia del caso',
    requerido: true
  },
  {
    categoria: 'cliente',
    descripcion: 'Revisar honorarios y forma de pago acordada',
    requerido: true
  },
  {
    categoria: 'cliente',
    descripcion: 'Verificar documentación completa del cliente',
    requerido: true
  },
  {
    categoria: 'materia',
    descripcion: 'Analizar viabilidad del caso y posibilidades de éxito',
    requerido: false
  },
  {
    categoria: 'cliente',
    descripcion: 'Confirmar que no existe inhabilitación del cliente',
    requerido: true
  }
];

// ============================================
// HOOK PRINCIPAL
// ============================================

export function useValidacion() {
  const { role } = useRole();
  const [validaciones, setValidaciones] = useState<ValidacionExpediente[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Permisos basados en rol
  const permisos = useMemo(() => {
    return PERMISOS_POR_ROL[role];
  }, [role]);

  // ============================================
  // CARGA INICIAL
  // ============================================

  const cargarDatos = useCallback(async () => {
    if (!permisos.puedeVer) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const validacionesData = await conflictosService.obtenerValidaciones();
      setValidaciones(validacionesData);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al cargar validaciones';
      setError(errorMsg);
      console.error('Error cargando validaciones:', err);
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeVer]);

  // Cargar datos al montar
  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Filtrar validaciones según permisos (frontend)
  const validacionesFiltradas = useMemo(() => {
    if (permisos.puedeVerTodas) {
      return validaciones;
    }
    
    // En producción, esto filtraría por el usuario actual
    // Por ahora retornamos todas
    return validaciones;
  }, [validaciones, permisos]);

  // Estadísticas
  const estadisticas = useMemo(() => {
    const pendientes = validaciones.filter(v => v.estadoValidacion === 'pendiente').length;
    const enProceso = validaciones.filter(v => v.estadoValidacion === 'en_proceso').length;
    const aprobadas = validaciones.filter(v => v.estadoValidacion === 'aprobado').length;
    const rechazadas = validaciones.filter(v => v.estadoValidacion === 'rechazado').length;
    const escaladas = validaciones.filter(v => v.estadoValidacion === 'escalado').length;
    const requierenAprobacionSocio = validaciones.filter(v => v.requiereAprobacionSocio && v.estadoValidacion !== 'aprobado').length;

    return {
      pendientes,
      enProceso,
      aprobadas,
      rechazadas,
      escaladas,
      requierenAprobacionSocio,
      total: validaciones.length
    };
  }, [validaciones]);

  // Obtener validación por ID
  const obtenerValidacion = useCallback(async (id: string): Promise<ValidacionExpediente | undefined> => {
    try {
      return await conflictosService.obtenerValidacion(id);
    } catch (err) {
      console.error('Error obteniendo validación:', err);
      return undefined;
    }
  }, []);

  // Obtener validación por expediente
  const obtenerValidacionPorExpediente = useCallback(async (expedienteId: string): Promise<ValidacionExpediente | undefined> => {
    try {
      const validacionesExp = await conflictosService.obtenerValidaciones(expedienteId);
      return validacionesExp[0]; // Retorna la más reciente
    } catch (err) {
      console.error('Error obteniendo validación por expediente:', err);
      return undefined;
    }
  }, []);

  // Crear nueva validación
  const crearValidacion = useCallback(async (expedienteId: string, conflictos: Conflicto[] = []): Promise<ValidacionExpediente> => {
    if (!permisos.puedeEjecutarValidacion) {
      throw new Error('No tiene permisos para crear validaciones');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const nuevaValidacion = await conflictosService.crearValidacion({
        expedienteId,
        conflictos: conflictos.map(c => c.id)
      });
      
      setValidaciones(prev => [nuevaValidacion, ...prev]);
      return nuevaValidacion;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al crear validación';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEjecutarValidacion]);

  // Iniciar validación (cambiar estado a en_proceso)
  const iniciarValidacion = useCallback(async (validacionId: string) => {
    if (!permisos.puedeEjecutarValidacion) {
      throw new Error('No tiene permisos para iniciar validaciones');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const validacionActualizada = await conflictosService.iniciarValidacion(validacionId);
      setValidaciones(prev => prev.map(v => v.id === validacionId ? validacionActualizada : v));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al iniciar validación';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEjecutarValidacion]);

  // Actualizar item del checklist
  const actualizarChecklist = useCallback(async (validacionId: string, itemId: string, completado: boolean, notas?: string) => {
    if (!permisos.puedeEjecutarValidacion) {
      throw new Error('No tiene permisos para actualizar el checklist');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const validacionActualizada = await conflictosService.actualizarChecklist(validacionId, {
        itemId,
        completado,
        notas
      });
      
      setValidaciones(prev => prev.map(v => v.id === validacionId ? validacionActualizada : v));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al actualizar checklist';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEjecutarValidacion]);

  // Verificar si todos los items requeridos están completados
  const checklistCompleto = useCallback((validacion: ValidacionExpediente): boolean => {
    const itemsRequeridos = validacion.checklist.filter(item => item.requerido);
    return itemsRequeridos.every(item => item.completado);
  }, []);

  // Calcular progreso del checklist
  const progresoChecklist = useCallback((validacion: ValidacionExpediente): number => {
    const total = validacion.checklist.length;
    const completados = validacion.checklist.filter(item => item.completado).length;
    return total === 0 ? 0 : Math.round((completados / total) * 100);
  }, []);

  // Aprobar validación
  const aprobarValidacion = useCallback(async (validacionId: string, justificacion: string) => {
    if (!permisos.puedeAprobar) {
      throw new Error('No tiene permisos para aprobar validaciones');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const validacionActualizada = await conflictosService.resolverValidacion(validacionId, {
        decision: 'aprobar',
        justificacion
      });
      
      setValidaciones(prev => prev.map(v => v.id === validacionId ? validacionActualizada : v));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al aprobar validación';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeAprobar]);

  // Rechazar validación
  const rechazarValidacion = useCallback(async (validacionId: string, justificacion: string) => {
    if (!permisos.puedeRechazar) {
      throw new Error('No tiene permisos para rechazar validaciones');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const validacionActualizada = await conflictosService.resolverValidacion(validacionId, {
        decision: 'rechazar',
        justificacion
      });
      
      setValidaciones(prev => prev.map(v => v.id === validacionId ? validacionActualizada : v));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al rechazar validación';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeRechazar]);

  // Escalar a socio
  const escalarValidacion = useCallback(async (validacionId: string, justificacion: string) => {
    if (!permisos.puedeEscalar) {
      throw new Error('No tiene permisos para escalar validaciones');
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const validacionActualizada = await conflictosService.resolverValidacion(validacionId, {
        decision: 'escalar',
        justificacion
      });
      
      setValidaciones(prev => prev.map(v => v.id === validacionId ? validacionActualizada : v));
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error al escalar validación';
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permisos.puedeEscalar]);

  // Determinar si se puede aprobar según rol y nivel de riesgo
  const puedeAprobarSegunRiesgo = useCallback((validacion: ValidacionExpediente): boolean => {
    if (role === 'socio' || role === 'super_admin') return true;
    if (role === 'abogado_senior') {
      return validacion.nivelRiesgo === 'bajo' || validacion.nivelRiesgo === 'medio';
    }
    return false;
  }, [role]);

  return {
    validaciones: validacionesFiltradas,
    todasLasValidaciones: validaciones,
    permisos,
    estadisticas,
    isLoading,
    error,
    obtenerValidacion,
    obtenerValidacionPorExpediente,
    crearValidacion,
    iniciarValidacion,
    actualizarChecklist,
    checklistCompleto,
    progresoChecklist,
    aprobarValidacion,
    rechazarValidacion,
    escalarValidacion,
    puedeAprobarSegunRiesgo,
    refetch: cargarDatos
  };
}

export default useValidacion;
