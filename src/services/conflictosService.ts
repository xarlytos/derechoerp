/**
 * Servicio de Gestión de Conflictos (M15)
 * 
 * Maneja verificación de conflictos de intereses, partes contrarias,
 * análisis de conflictos y reportes.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// ==================== TIPOS ====================

export type TipoConflicto = 'directo' | 'indirecto' | 'aparente' | 'potencial';
export type EstadoConflicto = 'detectado' | 'en_analisis' | 'resuelto' | 'descartado';
export type SeveridadConflicto = 'critica' | 'alta' | 'media' | 'baja';
export type TipoParte = 'persona_fisica' | 'persona_juridica';
export type TipoRelacion = 'matriz_filial' | 'socio' | 'familiar' | 'comercial' | 'otro';
export type EstadoValidacion = 'pendiente' | 'en_proceso' | 'aprobado' | 'rechazado' | 'escalado';

export interface EntidadConflicto {
  tipo: 'cliente' | 'parte_contraria' | 'abogado' | 'expediente';
  id: string;
  nombre: string;
}

export interface Conflicto {
  id: string;
  expedienteId: string;
  expedienteReferencia?: string;
  tipoConflicto: TipoConflicto;
  estado: EstadoConflicto;
  severidad: SeveridadConflicto;
  entidadA: EntidadConflicto;
  entidadB: EntidadConflicto;
  descripcion: string;
  fechaDeteccion: Date;
  fechaResolucion?: Date;
  resolucion?: string;
  justificacionResolucion?: string;
  documentosSoporte: string[];
  analizadoPor?: string;
  score?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParteContraria {
  id: string;
  tipo: TipoParte;
  nombreNormalizado: string;
  nombreCompleto?: string;
  documentoIdentidad?: string;
  razonSocial?: string;
  cifNif?: string;
  direccion?: {
    calle?: string;
    ciudad?: string;
    provincia?: string;
    codigoPostal?: string;
    pais?: string;
  };
  contacto?: {
    telefono?: string;
    email?: string;
  };
  representanteLegal?: string;
  grupoEmpresarialId?: string;
  empresaMatrizId?: string;
  empresasFiliales?: string[];
  expedientesRelacionados: string[];
  abogadosQueRepresentaron: string[];
  fechaCreacion: Date;
  ultimaActualizacion: Date;
  notas?: string;
  etiquetas: string[];
  totalExpedientes: number;
  expedientesActivos: number;
  conflictosDetectados: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface RelacionEntidad {
  id: string;
  entidadAId: string;
  entidadBId: string;
  tipoRelacion: TipoRelacion;
  descripcion?: string;
  activa: boolean;
  fechaInicio: Date;
  fechaFin?: Date;
}

export interface ItemChecklist {
  id: string;
  categoria: 'parte_contraria' | 'cliente' | 'abogado' | 'materia';
  descripcion: string;
  requerido: boolean;
  completado: boolean;
  verificadoPor?: string;
  fechaVerificacion?: Date;
  notas?: string;
}

export interface ValidacionExpediente {
  id: string;
  expedienteId: string;
  estadoValidacion: EstadoValidacion;
  fechaSolicitud: Date;
  fechaAprobacion?: Date;
  fechaLimite?: Date;
  solicitadoPor: string;
  aprobadoPor?: string;
  checklist: ItemChecklist[];
  conflictosDetectados: Conflicto[];
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'critico';
  requiereAprobacionSocio: boolean;
  justificacionDecision?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnalisisConflicto {
  id: string;
  expedienteId: string;
  fechaAnalisis: Date;
  resultado: 'sin_conflictos' | 'conflictos_detectados' | 'error';
  conflictosEncontrados: Conflicto[];
  analizadoPor: string;
  tiempoAnalisis: number;
  metodologiaUtilizada: string;
  basesDatosConsultadas: string[];
  scoringTotal: number;
  createdAt: Date;
}

export interface ReglaConflicto {
  id: string;
  nombre: string;
  descripcion: string;
  criterio: string;
  activa: boolean;
  severidadDefault: SeveridadConflicto;
  orden: number;
  createdAt: Date;
}

export interface ResultadoBusqueda {
  parte: ParteContraria;
  scoreSimilitud: number;
  camposCoincidentes: string[];
}

export interface EstadisticasConflictos {
  total: number;
  detectados: number;
  enAnalisis: number;
  resueltos: number;
  descartados: number;
  criticos: number;
  altos: number;
  medios: number;
  bajos: number;
}

export interface EstadisticasPartes {
  total: number;
  fisicas: number;
  juridicas: number;
  conExpedientes: number;
  conConflictos: number;
  promedioExpedientesPorParte: number;
}

export interface EstadisticasValidacion {
  total: number;
  pendientes: number;
  enProceso: number;
  aprobadas: number;
  rechazadas: number;
  escaladas: number;
  requierenAprobacionSocio: number;
  tiempoPromedioValidacion: number;
}

// ==================== DTOs ====================

export interface CrearConflictoDTO {
  expedienteId: string;
  tipoConflicto: TipoConflicto;
  severidad: SeveridadConflicto;
  entidadA: EntidadConflicto;
  entidadB: EntidadConflicto;
  descripcion: string;
  documentosSoporte?: string[];
}

export interface ResolverConflictoDTO {
  resolucion: string;
  justificacion: string;
  estado: 'resuelto' | 'descartado';
}

export interface CrearParteContrariaDTO {
  tipo: TipoParte;
  nombreCompleto?: string;
  documentoIdentidad?: string;
  razonSocial?: string;
  cifNif?: string;
  direccion?: {
    calle?: string;
    ciudad?: string;
    provincia?: string;
    codigoPostal?: string;
    pais?: string;
  };
  contacto?: {
    telefono?: string;
    email?: string;
  };
  representanteLegal?: string;
  grupoEmpresarialId?: string;
  empresaMatrizId?: string;
  etiquetas?: string[];
  notas?: string;
}

export interface ActualizarParteContrariaDTO {
  nombreCompleto?: string;
  documentoIdentidad?: string;
  razonSocial?: string;
  cifNif?: string;
  direccion?: {
    calle?: string;
    ciudad?: string;
    provincia?: string;
    codigoPostal?: string;
    pais?: string;
  };
  contacto?: {
    telefono?: string;
    email?: string;
  };
  representanteLegal?: string;
  etiquetas?: string[];
  notas?: string;
}

export interface CrearRelacionDTO {
  entidadAId: string;
  entidadBId: string;
  tipoRelacion: TipoRelacion;
  descripcion?: string;
}

export interface CrearValidacionDTO {
  expedienteId: string;
  conflictos?: string[];
}

export interface ActualizarChecklistDTO {
  itemId: string;
  completado: boolean;
  notas?: string;
}

export interface ResolucionValidacionDTO {
  decision: 'aprobar' | 'rechazar' | 'escalar';
  justificacion: string;
}

export interface FiltrosConflicto {
  tipo?: TipoConflicto;
  estado?: EstadoConflicto;
  severidad?: SeveridadConflicto;
  expedienteId?: string;
  busqueda?: string;
  fechaDesde?: Date;
  fechaHasta?: Date;
  limit?: number;
}

export interface FiltrosParteContraria {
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

// ==================== API CALL HELPER ====================

async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authService.getAccessToken();
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || `Error en la petición: ${response.status}`);
  }

  return data;
}

// ==================== SERVICIO ====================

class ConflictosService {
  // ==================== CONFLICTOS ====================
  
  /**
   * Obtener lista de conflictos con filtros opcionales
   */
  async obtenerConflictos(filtros?: FiltrosConflicto): Promise<Conflicto[]> {
    const params = new URLSearchParams();
    
    if (filtros?.tipo) params.append('tipo', filtros.tipo);
    if (filtros?.estado) params.append('estado', filtros.estado);
    if (filtros?.severidad) params.append('severidad', filtros.severidad);
    if (filtros?.expedienteId) params.append('expedienteId', filtros.expedienteId);
    if (filtros?.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros?.fechaDesde) params.append('fechaDesde', filtros.fechaDesde.toISOString());
    if (filtros?.fechaHasta) params.append('fechaHasta', filtros.fechaHasta.toISOString());
    if (filtros?.limit) params.append('limit', filtros.limit.toString());
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiCall<{ success: boolean; data: Conflicto[] }>(`/conflictos${queryString}`);
    return response.data;
  }

  /**
   * Obtener un conflicto por ID
   */
  async obtenerConflicto(id: string): Promise<Conflicto> {
    const response = await apiCall<{ success: boolean; data: Conflicto }>(`/conflictos/${id}`);
    return response.data;
  }

  /**
   * Crear nuevo conflicto
   */
  async crearConflicto(datos: CrearConflictoDTO): Promise<Conflicto> {
    const response = await apiCall<{ success: boolean; data: Conflicto }>('/conflictos', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Actualizar conflicto
   */
  async actualizarConflicto(id: string, datos: Partial<CrearConflictoDTO>): Promise<Conflicto> {
    const response = await apiCall<{ success: boolean; data: Conflicto }>(`/conflictos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Resolver conflicto
   */
  async resolverConflicto(id: string, datos: ResolverConflictoDTO): Promise<Conflicto> {
    const response = await apiCall<{ success: boolean; data: Conflicto }>(`/conflictos/${id}/resolver`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Eliminar conflicto
   */
  async eliminarConflicto(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/conflictos/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Obtener conflictos por expediente
   */
  async obtenerConflictosPorExpediente(expedienteId: string): Promise<Conflicto[]> {
    const response = await apiCall<{ success: boolean; data: Conflicto[] }>(`/conflictos/expediente/${expedienteId}`);
    return response.data;
  }

  /**
   * Verificar si un expediente tiene conflictos
   */
  async verificarConflictosExpediente(expedienteId: string): Promise<{ tieneConflictos: boolean; conflictos: Conflicto[] }> {
    const response = await apiCall<{ success: boolean; data: { tieneConflictos: boolean; conflictos: Conflicto[] } }>(`/conflictos/expediente/${expedienteId}/verificar`);
    return response.data;
  }

  // ==================== ANÁLISIS DE CONFLICTOS ====================
  
  /**
   * Ejecutar análisis de conflictos para un expediente
   */
  async ejecutarAnalisis(expedienteId: string): Promise<AnalisisConflicto> {
    const response = await apiCall<{ success: boolean; data: AnalisisConflicto }>(`/conflictos/analisis`, {
      method: 'POST',
      body: JSON.stringify({ expedienteId }),
    });
    return response.data;
  }

  /**
   * Analizar expediente en tiempo real (sin guardar)
   */
  async analizarExpedienteEnTiempoReal(expedienteId: string): Promise<Conflicto[]> {
    const response = await apiCall<{ success: boolean; data: Conflicto[] }>(`/conflictos/analisis/tiempo-real`, {
      method: 'POST',
      body: JSON.stringify({ expedienteId }),
    });
    return response.data;
  }

  /**
   * Obtener historial de análisis
   */
  async obtenerHistorialAnalisis(expedienteId?: string): Promise<AnalisisConflicto[]> {
    const query = expedienteId ? `?expedienteId=${expedienteId}` : '';
    const response = await apiCall<{ success: boolean; data: AnalisisConflicto[] }>(`/conflictos/analisis${query}`);
    return response.data;
  }

  // ==================== PARTES CONTRARIAS ====================
  
  /**
   * Obtener lista de partes contrarias
   */
  async obtenerPartesContrarias(filtros?: FiltrosParteContraria): Promise<ParteContraria[]> {
    const params = new URLSearchParams();
    
    if (filtros?.tipo) params.append('tipo', filtros.tipo);
    if (filtros?.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros?.etiquetas?.length) params.append('etiquetas', filtros.etiquetas.join(','));
    if (filtros?.grupoEmpresarialId) params.append('grupoEmpresarialId', filtros.grupoEmpresarialId);
    if (filtros?.expedienteRelacionado) params.append('expedienteRelacionado', filtros.expedienteRelacionado);
    if (filtros?.tieneConflictos !== undefined) params.append('tieneConflictos', String(filtros.tieneConflictos));
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiCall<{ success: boolean; data: ParteContraria[] }>(`/conflictos/partes${queryString}`);
    return response.data;
  }

  /**
   * Obtener parte contraria por ID
   */
  async obtenerParteContraria(id: string): Promise<ParteContraria> {
    const response = await apiCall<{ success: boolean; data: ParteContraria }>(`/conflictos/partes/${id}`);
    return response.data;
  }

  /**
   * Crear parte contraria
   */
  async crearParteContraria(datos: CrearParteContrariaDTO): Promise<ParteContraria> {
    const response = await apiCall<{ success: boolean; data: ParteContraria }>('/conflictos/partes', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Actualizar parte contraria
   */
  async actualizarParteContraria(id: string, datos: ActualizarParteContrariaDTO): Promise<ParteContraria> {
    const response = await apiCall<{ success: boolean; data: ParteContraria }>(`/conflictos/partes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Eliminar parte contraria
   */
  async eliminarParteContraria(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/conflictos/partes/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Buscar partes contrarias (búsqueda fuzzy)
   */
  async buscarPartesContrarias(query: string, umbral: number = 70): Promise<ResultadoBusqueda[]> {
    const response = await apiCall<{ success: boolean; data: ResultadoBusqueda[] }>(`/conflictos/partes/buscar?query=${encodeURIComponent(query)}&umbral=${umbral}`);
    return response.data;
  }

  /**
   * Verificar duplicado
   */
  async verificarDuplicado(nombre: string, documento?: string): Promise<{ esDuplicado: boolean; parte?: ParteContraria }> {
    const params = new URLSearchParams();
    params.append('nombre', nombre);
    if (documento) params.append('documento', documento);
    
    const response = await apiCall<{ success: boolean; data: { esDuplicado: boolean; parte?: ParteContraria } }>(`/conflictos/partes/verificar-duplicado?${params.toString()}`);
    return response.data;
  }

  /**
   * Exportar partes contrarias a CSV
   */
  async exportarPartesCSV(): Promise<string> {
    const response = await apiCall<{ success: boolean; data: string }>('/conflictos/partes/exportar/csv');
    return response.data;
  }

  /**
   * Importar partes contrarias desde CSV
   */
  async importarPartesCSV(csvContent: string): Promise<{ exitosos: number; errores: number; mensajes: string[] }> {
    const response = await apiCall<{ success: boolean; data: { exitosos: number; errores: number; mensajes: string[] } }>('/conflictos/partes/importar/csv', {
      method: 'POST',
      body: JSON.stringify({ csvContent }),
    });
    return response.data;
  }

  // ==================== RELACIONES ENTRE ENTIDADES ====================
  
  /**
   * Obtener relaciones de una parte
   */
  async obtenerRelaciones(parteId: string): Promise<RelacionEntidad[]> {
    const response = await apiCall<{ success: boolean; data: RelacionEntidad[] }>(`/conflictos/partes/${parteId}/relaciones`);
    return response.data;
  }

  /**
   * Crear relación entre entidades
   */
  async crearRelacion(datos: CrearRelacionDTO): Promise<RelacionEntidad> {
    const response = await apiCall<{ success: boolean; data: RelacionEntidad }>('/conflictos/relaciones', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Eliminar relación
   */
  async eliminarRelacion(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/conflictos/relaciones/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Obtener árbol de relaciones
   */
  async obtenerArbolRelaciones(parteId: string, profundidad: number = 2): Promise<{ parte: ParteContraria; nivel: number; tipoRelacion: TipoRelacion }[]> {
    const response = await apiCall<{ success: boolean; data: { parte: ParteContraria; nivel: number; tipoRelacion: TipoRelacion }[] }>(`/conflictos/partes/${parteId}/relaciones/arbol?profundidad=${profundidad}`);
    return response.data;
  }

  // ==================== VALIDACIÓN DE EXPEDIENTES ====================
  
  /**
   * Obtener validaciones
   */
  async obtenerValidaciones(expedienteId?: string): Promise<ValidacionExpediente[]> {
    const query = expedienteId ? `?expedienteId=${expedienteId}` : '';
    const response = await apiCall<{ success: boolean; data: ValidacionExpediente[] }>(`/conflictos/validaciones${query}`);
    return response.data;
  }

  /**
   * Obtener validación por ID
   */
  async obtenerValidacion(id: string): Promise<ValidacionExpediente> {
    const response = await apiCall<{ success: boolean; data: ValidacionExpediente }>(`/conflictos/validaciones/${id}`);
    return response.data;
  }

  /**
   * Crear validación
   */
  async crearValidacion(datos: CrearValidacionDTO): Promise<ValidacionExpediente> {
    const response = await apiCall<{ success: boolean; data: ValidacionExpediente }>('/conflictos/validaciones', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Iniciar validación (cambiar estado a en_proceso)
   */
  async iniciarValidacion(id: string): Promise<ValidacionExpediente> {
    const response = await apiCall<{ success: boolean; data: ValidacionExpediente }>(`/conflictos/validaciones/${id}/iniciar`, {
      method: 'POST',
    });
    return response.data;
  }

  /**
   * Actualizar item del checklist
   */
  async actualizarChecklist(id: string, datos: ActualizarChecklistDTO): Promise<ValidacionExpediente> {
    const response = await apiCall<{ success: boolean; data: ValidacionExpediente }>(`/conflictos/validaciones/${id}/checklist`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Resolver validación (aprobar, rechazar o escalar)
   */
  async resolverValidacion(id: string, datos: ResolucionValidacionDTO): Promise<ValidacionExpediente> {
    const response = await apiCall<{ success: boolean; data: ValidacionExpediente }>(`/conflictos/validaciones/${id}/resolver`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  // ==================== REGLAS DE CONFLICTO ====================
  
  /**
   * Obtener reglas de conflicto
   */
  async obtenerReglas(): Promise<ReglaConflicto[]> {
    const response = await apiCall<{ success: boolean; data: ReglaConflicto[] }>('/conflictos/reglas');
    return response.data;
  }

  /**
   * Activar regla
   */
  async activarRegla(id: string): Promise<ReglaConflicto> {
    const response = await apiCall<{ success: boolean; data: ReglaConflicto }>(`/conflictos/reglas/${id}/activar`, {
      method: 'POST',
    });
    return response.data;
  }

  /**
   * Desactivar regla
   */
  async desactivarRegla(id: string): Promise<ReglaConflicto> {
    const response = await apiCall<{ success: boolean; data: ReglaConflicto }>(`/conflictos/reglas/${id}/desactivar`, {
      method: 'POST',
    });
    return response.data;
  }

  // ==================== ESTADÍSTICAS ====================
  
  /**
   * Obtener estadísticas de conflictos
   */
  async obtenerEstadisticasConflictos(): Promise<EstadisticasConflictos> {
    const response = await apiCall<{ success: boolean; data: EstadisticasConflictos }>('/conflictos/estadisticas/conflictos');
    return response.data;
  }

  /**
   * Obtener estadísticas de partes contrarias
   */
  async obtenerEstadisticasPartes(): Promise<EstadisticasPartes> {
    const response = await apiCall<{ success: boolean; data: EstadisticasPartes }>('/conflictos/estadisticas/partes');
    return response.data;
  }

  /**
   * Obtener estadísticas de validaciones
   */
  async obtenerEstadisticasValidaciones(): Promise<EstadisticasValidacion> {
    const response = await apiCall<{ success: boolean; data: EstadisticasValidacion }>('/conflictos/estadisticas/validaciones');
    return response.data;
  }

  /**
   * Obtener reporte completo de conflictos
   */
  async obtenerReporte(fechaDesde?: Date, fechaHasta?: Date): Promise<{
    estadisticas: EstadisticasConflictos;
    conflictos: Conflicto[];
    tendencias: { fecha: Date; nuevos: number; resueltos: number }[];
  }> {
    const params = new URLSearchParams();
    if (fechaDesde) params.append('fechaDesde', fechaDesde.toISOString());
    if (fechaHasta) params.append('fechaHasta', fechaHasta.toISOString());
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiCall<{ success: boolean; data: any }>(`/conflictos/reporte${queryString}`);
    return response.data;
  }
}

export const conflictosService = new ConflictosService();
export default conflictosService;
