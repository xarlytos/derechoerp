/**
 * Servicio de Biblioteca Forense (M12)
 * 
 * Maneja verificación de documentos de identidad, verificación de firmas,
 * e informes periciales.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// ==================== TIPOS ====================

export type TipoDocumento = 'dni' | 'pasaporte' | 'nie' | 'permiso_conducir' | 'otro';
export type EstadoVerificacion = 'valido' | 'invalido' | 'sospechoso' | 'pendiente';
export type TipoInforme = 'documentoscopia' | 'caligrafia' | 'documento' | 'firma' | 'otro';
export type EstadoInforme = 'borrador' | 'pendiente' | 'en_proceso' | 'completado' | 'archivado';

export interface VerificacionDocumento {
  id: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento?: string;
  nombreTitular?: string;
  fechaNacimiento?: string;
  fechaExpedicion?: string;
  fechaCaducidad?: string;
  nacionalidad?: string;
  resultado: EstadoVerificacion;
  confianza: number;
  verificaciones: {
    chip: boolean;
    foto: boolean;
    firma: boolean;
    mrz: boolean;
    seguridad: boolean;
  };
  detalles: string;
  imagenUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerificacionFirma {
  id: string;
  tipo: 'digital' | 'manuscrita';
  nombreDocumento: string;
  resultado: EstadoVerificacion;
  confianza: number;
  firmante?: {
    nombre: string;
    dni: string;
    cargo?: string;
  };
  detallesTecnicos: {
    algoritmo: string;
    certificado?: string;
    validez?: string;
    entidadEmisora?: string;
  };
  observaciones: string;
  imagenUrl?: string;
  createdAt: Date;
}

export interface InformePericial {
  id: string;
  numeroReferencia: string;
  tipo: TipoInforme;
  titulo: string;
  descripcion: string;
  clienteId?: string;
  clienteNombre?: string;
  expedienteId?: string;
  expedienteReferencia?: string;
  peritoId: string;
  peritoNombre: string;
  estado: EstadoInforme;
  fechaSolicitud: Date;
  fechaEntrega?: Date;
  documentos: DocumentoInforme[];
  conclusiones?: string;
  recomendaciones?: string;
  contenido?: string;
  honorarios?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentoInforme {
  id: string;
  nombre: string;
  tipo: string;
  url: string;
  size: number;
  uploadedAt: Date;
}

export interface CrearVerificacionDocumentoDTO {
  tipoDocumento: TipoDocumento;
  imagenBase64: string;
  nombreArchivo: string;
}

export interface CrearVerificacionFirmaDTO {
  tipo: 'digital' | 'manuscrita';
  imagenBase64: string;
  nombreDocumento: string;
  referenciaDocumento?: string;
}

export interface CrearInformePericialDTO {
  tipo: TipoInforme;
  titulo: string;
  descripcion: string;
  clienteId?: string;
  expedienteId?: string;
  peritoId: string;
}

export interface ActualizarInformePericialDTO {
  titulo?: string;
  descripcion?: string;
  estado?: EstadoInforme;
  conclusiones?: string;
  recomendaciones?: string;
  contenido?: string;
  honorarios?: number;
  fechaEntrega?: Date;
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

class ForenseService {
  // ==================== VERIFICACIÓN DE DOCUMENTOS ====================
  
  /**
   * Verificar documento de identidad (DNI, pasaporte, etc.)
   */
  async verificarDocumento(datos: CrearVerificacionDocumentoDTO): Promise<VerificacionDocumento> {
    const response = await apiCall<{ success: boolean; data: VerificacionDocumento }>('/forense/verificar/documento', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Obtener historial de verificaciones de documentos
   */
  async obtenerHistorialDocumentos(limit: number = 20): Promise<VerificacionDocumento[]> {
    const response = await apiCall<{ success: boolean; data: VerificacionDocumento[] }>(`/forense/verificar/documento?limit=${limit}`);
    return response.data;
  }

  /**
   * Obtener detalle de una verificación de documento
   */
  async obtenerVerificacionDocumento(id: string): Promise<VerificacionDocumento> {
    const response = await apiCall<{ success: boolean; data: VerificacionDocumento }>(`/forense/verificar/documento/${id}`);
    return response.data;
  }

  /**
   * Eliminar verificación de documento
   */
  async eliminarVerificacionDocumento(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/forense/verificar/documento/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== VERIFICACIÓN DE FIRMAS ====================
  
  /**
   * Verificar firma digital o manuscrita
   */
  async verificarFirma(datos: CrearVerificacionFirmaDTO): Promise<VerificacionFirma> {
    const response = await apiCall<{ success: boolean; data: VerificacionFirma }>('/forense/verificar/firma', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Obtener historial de verificaciones de firmas
   */
  async obtenerHistorialFirmas(limit: number = 20): Promise<VerificacionFirma[]> {
    const response = await apiCall<{ success: boolean; data: VerificacionFirma[] }>(`/forense/verificar/firma?limit=${limit}`);
    return response.data;
  }

  /**
   * Obtener detalle de una verificación de firma
   */
  async obtenerVerificacionFirma(id: string): Promise<VerificacionFirma> {
    const response = await apiCall<{ success: boolean; data: VerificacionFirma }>(`/forense/verificar/firma/${id}`);
    return response.data;
  }

  /**
   * Eliminar verificación de firma
   */
  async eliminarVerificacionFirma(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/forense/verificar/firma/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== INFORMES PERICIALES ====================
  
  /**
   * Crear nuevo informe pericial
   */
  async crearInforme(datos: CrearInformePericialDTO): Promise<InformePericial> {
    const response = await apiCall<{ success: boolean; data: InformePericial }>('/forense/informes', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Listar informes periciales
   */
  async listarInformes(filtros?: {
    estado?: EstadoInforme;
    tipo?: TipoInforme;
    peritoId?: string;
    clienteId?: string;
    limit?: number;
  }): Promise<InformePericial[]> {
    const queryParams = new URLSearchParams();
    if (filtros?.estado) queryParams.append('estado', filtros.estado);
    if (filtros?.tipo) queryParams.append('tipo', filtros.tipo);
    if (filtros?.peritoId) queryParams.append('peritoId', filtros.peritoId);
    if (filtros?.clienteId) queryParams.append('clienteId', filtros.clienteId);
    if (filtros?.limit) queryParams.append('limit', filtros.limit.toString());

    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    const response = await apiCall<{ success: boolean; data: InformePericial[] }>(`/forense/informes${query}`);
    return response.data;
  }

  /**
   * Obtener informe pericial por ID
   */
  async obtenerInforme(id: string): Promise<InformePericial> {
    const response = await apiCall<{ success: boolean; data: InformePericial }>(`/forense/informes/${id}`);
    return response.data;
  }

  /**
   * Actualizar informe pericial
   */
  async actualizarInforme(id: string, datos: ActualizarInformePericialDTO): Promise<InformePericial> {
    const response = await apiCall<{ success: boolean; data: InformePericial }>(`/forense/informes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
    return response.data;
  }

  /**
   * Eliminar informe pericial
   */
  async eliminarInforme(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/forense/informes/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Subir documento a un informe
   */
  async subirDocumentoInforme(informeId: string, archivo: File): Promise<DocumentoInforme> {
    const token = authService.getAccessToken();
    const formData = new FormData();
    formData.append('archivo', archivo);

    const response = await fetch(`${API_URL}/forense/informes/${informeId}/documentos`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: formData,
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || `Error en la petición: ${response.status}`);
    }

    return data.data;
  }

  /**
   * Eliminar documento de un informe
   */
  async eliminarDocumentoInforme(informeId: string, documentoId: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/forense/informes/${informeId}/documentos/${documentoId}`, {
      method: 'DELETE',
    });
  }

  // ==================== ESTADÍSTICAS ====================
  
  /**
   * Obtener estadísticas del módulo forense
   */
  async obtenerEstadisticas(): Promise<{
    totalVerificacionesDocumentos: number;
    totalVerificacionesFirmas: number;
    totalInformes: number;
    verificacionesValidas: number;
    verificacionesSospechosas: number;
    informesPendientes: number;
    informesCompletados: number;
  }> {
    const response = await apiCall<{ success: boolean; data: any }>('/forense/estadisticas');
    return response.data;
  }
}

export const forenseService = new ForenseService();
export default forenseService;
