const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';
import type { 
  SignatureRequest, 
  SignedDocument, 
  Signature,
  SignatureField,
  Timestamp,
  CreateSignatureRequestData,
  SignDocumentData,
  SignatureConfig
} from '@/types/signature';

// ============================================
// TIPOS DE RESPUESTA
// ============================================

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface QuerySignatureParams {
  page?: number;
  limit?: number;
  status?: string;
  signatureType?: string;
  workflow?: string;
  documentId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface SignatureStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  expired: number;
  cancelled: number;
  completionRate: number;
  byType: Record<string, number>;
  byMonth: Array<{ month: string; requests: number; completed: number }>;
  averageCompletionTime: number;
  withTimestamp: number;
}

// ============================================
// HELPER PARA LLAMADAS API
// ============================================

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

// ============================================
// SERVICIO DE FIRMAS
// ============================================

class SignatureService {
  // ============================================
  // SOLICITUDES DE FIRMA
  // ============================================

  /**
   * Listar solicitudes de firma con filtros
   */
  async listarSolicitudes(params: QuerySignatureParams = {}): Promise<PaginatedResponse<SignatureRequest>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.signatureType) queryParams.append('signatureType', params.signatureType);
    if (params.workflow) queryParams.append('workflow', params.workflow);
    if (params.documentId) queryParams.append('documentId', params.documentId);
    if (params.search) queryParams.append('search', params.search);
    if (params.dateFrom) queryParams.append('dateFrom', params.dateFrom);
    if (params.dateTo) queryParams.append('dateTo', params.dateTo);

    return apiCall<PaginatedResponse<SignatureRequest>>(`/firmas/solicitudes?${queryParams.toString()}`);
  }

  /**
   * Obtener una solicitud de firma por ID
   */
  async obtenerSolicitud(id: string): Promise<SignatureRequest> {
    const response = await apiCall<ApiResponse<SignatureRequest>>(`/firmas/solicitudes/${id}`);
    return response.data;
  }

  /**
   * Crear nueva solicitud de firma
   */
  async crearSolicitud(data: CreateSignatureRequestData): Promise<SignatureRequest> {
    const response = await apiCall<ApiResponse<SignatureRequest>>('/firmas/solicitudes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  /**
   * Cancelar una solicitud de firma
   */
  async cancelarSolicitud(id: string, reason?: string): Promise<void> {
    await apiCall<ApiResponse<void>>(`/firmas/solicitudes/${id}/cancelar`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  /**
   * Eliminar una solicitud de firma
   */
  async eliminarSolicitud(id: string): Promise<void> {
    await apiCall<ApiResponse<void>>(`/firmas/solicitudes/${id}`, {
      method: 'DELETE',
    });
  }

  // ============================================
  // FIRMAS
  // ============================================

  /**
   * Firmar un documento
   */
  async firmarDocumento(requestId: string, data: SignDocumentData): Promise<Signature> {
    const response = await apiCall<ApiResponse<Signature>>(`/firmas/solicitudes/${requestId}/firmar`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  /**
   * Verificar validez de una firma
   */
  async verificarFirma(signatureId: string): Promise<{
    valid: boolean;
    signature: Signature;
    certificateValid: boolean;
    timestampValid?: boolean;
    crlStatus: 'good' | 'revoked' | 'unknown';
  }> {
    const response = await apiCall<ApiResponse<{
      valid: boolean;
      signature: Signature;
      certificateValid: boolean;
      timestampValid?: boolean;
      crlStatus: 'good' | 'revoked' | 'unknown';
    }>>(`/firmas/firmas/${signatureId}/verificar`);
    return response.data;
  }

  // ============================================
  // DOCUMENTOS FIRMADOS
  // ============================================

  /**
   * Obtener documento firmado
   */
  async obtenerDocumentoFirmado(documentId: string): Promise<SignedDocument> {
    const response = await apiCall<ApiResponse<SignedDocument>>(`/firmas/documentos/${documentId}`);
    return response.data;
  }

  /**
   * Descargar documento firmado (PDF)
   */
  async descargarDocumentoFirmado(documentId: string): Promise<Blob> {
    const token = authService.getAccessToken();
    const response = await fetch(`${API_URL}/firmas/documentos/${documentId}/descargar`, {
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Error al descargar el documento');
    }

    return response.blob();
  }

  /**
   * Descargar trail de auditoría
   */
  async descargarAuditTrail(requestId: string): Promise<Blob> {
    const token = authService.getAccessToken();
    const response = await fetch(`${API_URL}/firmas/solicitudes/${requestId}/audit-trail`, {
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Error al descargar el audit trail');
    }

    return response.blob();
  }

  // ============================================
  // FIRMANTES
  // ============================================

  /**
   * Enviar recordatorio a firmante
   */
  async enviarRecordatorio(requestId: string, signerId?: string): Promise<void> {
    await apiCall<ApiResponse<void>>(`/firmas/solicitudes/${requestId}/recordatorio`, {
      method: 'POST',
      body: JSON.stringify({ signerId }),
    });
  }

  /**
   * Rechazar firma (como firmante)
   */
  async rechazarFirma(requestId: string, reason: string): Promise<void> {
    await apiCall<ApiResponse<void>>(`/firmas/solicitudes/${requestId}/rechazar`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  /**
   * Agregar firmante a solicitud existente
   */
  async agregarFirmante(requestId: string, signer: { email: string; name: string; role: string }): Promise<SignatureRequest> {
    const response = await apiCall<ApiResponse<SignatureRequest>>(`/firmas/solicitudes/${requestId}/firmantes`, {
      method: 'POST',
      body: JSON.stringify(signer),
    });
    return response.data;
  }

  /**
   * Eliminar firmante de solicitud
   */
  async eliminarFirmante(requestId: string, signerId: string): Promise<SignatureRequest> {
    const response = await apiCall<ApiResponse<SignatureRequest>>(`/firmas/solicitudes/${requestId}/firmantes/${signerId}`, {
      method: 'DELETE',
    });
    return response.data;
  }

  // ============================================
  // SELLOS DE TIEMPO
  // ============================================

  /**
   * Generar sello de tiempo para documento
   */
  async generarSelloTiempo(documentHash: string, authority?: string): Promise<Timestamp> {
    const response = await apiCall<ApiResponse<Timestamp>>('/firmas/timestamp', {
      method: 'POST',
      body: JSON.stringify({ documentHash, authority }),
    });
    return response.data;
  }

  /**
   * Verificar validez de sello de tiempo
   */
  async verificarSelloTiempo(timestampId: string): Promise<{
    valid: boolean;
    timestamp: Timestamp;
    message?: string;
  }> {
    const response = await apiCall<ApiResponse<{
      valid: boolean;
      timestamp: Timestamp;
      message?: string;
    }>>(`/firmas/timestamp/${timestampId}/verificar`);
    return response.data;
  }

  // ============================================
  // CONFIGURACIÓN
  // ============================================

  /**
   * Obtener configuración de firma del usuario
   */
  async obtenerConfiguracion(): Promise<SignatureConfig> {
    const response = await apiCall<ApiResponse<SignatureConfig>>('/firmas/configuracion');
    return response.data;
  }

  /**
   * Actualizar configuración de firma
   */
  async actualizarConfiguracion(config: Partial<SignatureConfig>): Promise<SignatureConfig> {
    const response = await apiCall<ApiResponse<SignatureConfig>>('/firmas/configuracion', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
    return response.data;
  }

  // ============================================
  // CAMPOS DE FIRMA
  // ============================================

  /**
   * Obtener campos de firma de un documento
   */
  async obtenerCamposFirma(documentId: string): Promise<SignatureField[]> {
    const response = await apiCall<ApiResponse<SignatureField[]>>(`/firmas/documentos/${documentId}/campos`);
    return response.data;
  }

  /**
   * Crear campo de firma en documento
   */
  async crearCampoFirma(documentId: string, field: Omit<SignatureField, 'id' | 'signed'>): Promise<SignatureField> {
    const response = await apiCall<ApiResponse<SignatureField>>(`/firmas/documentos/${documentId}/campos`, {
      method: 'POST',
      body: JSON.stringify(field),
    });
    return response.data;
  }

  /**
   * Actualizar campo de firma
   */
  async actualizarCampoFirma(documentId: string, fieldId: string, updates: Partial<SignatureField>): Promise<SignatureField> {
    const response = await apiCall<ApiResponse<SignatureField>>(`/firmas/documentos/${documentId}/campos/${fieldId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.data;
  }

  /**
   * Eliminar campo de firma
   */
  async eliminarCampoFirma(documentId: string, fieldId: string): Promise<void> {
    await apiCall<ApiResponse<void>>(`/firmas/documentos/${documentId}/campos/${fieldId}`, {
      method: 'DELETE',
    });
  }

  // ============================================
  // ESTADÍSTICAS Y REPORTES
  // ============================================

  /**
   * Obtener estadísticas de firmas
   */
  async obtenerEstadisticas(dateFrom?: string, dateTo?: string): Promise<SignatureStats> {
    const queryParams = new URLSearchParams();
    if (dateFrom) queryParams.append('dateFrom', dateFrom);
    if (dateTo) queryParams.append('dateTo', dateTo);

    const response = await apiCall<ApiResponse<SignatureStats>>(`/firmas/estadisticas?${queryParams.toString()}`);
    return response.data;
  }

  /**
   * Exportar historial de firmas a CSV
   */
  async exportarHistorial(format: 'csv' | 'pdf' | 'excel' = 'csv', params?: QuerySignatureParams): Promise<Blob> {
    const queryParams = new URLSearchParams();
    queryParams.append('format', format);
    if (params?.dateFrom) queryParams.append('dateFrom', params.dateFrom);
    if (params?.dateTo) queryParams.append('dateTo', params.dateTo);
    if (params?.status) queryParams.append('status', params.status);

    const token = authService.getAccessToken();
    const response = await fetch(`${API_URL}/firmas/exportar?${queryParams.toString()}`, {
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Error al exportar historial');
    }

    return response.blob();
  }

  // ============================================
  // CONSULTAS ESPECÍFICAS
  // ============================================

  /**
   * Obtener firmas pendientes para el usuario actual
   */
  async obtenerFirmasPendientes(): Promise<SignatureRequest[]> {
    const response = await apiCall<ApiResponse<SignatureRequest[]>>('/firmas/pendientes');
    return response.data;
  }

  /**
   * Obtener historial de firmas del usuario
   */
  async obtenerHistorialUsuario(params?: QuerySignatureParams): Promise<PaginatedResponse<SignatureRequest>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    return apiCall<PaginatedResponse<SignatureRequest>>(`/firmas/historial?${queryParams.toString()}`);
  }

  /**
   * Obtener solicitudes por documento
   */
  async obtenerSolicitudesPorDocumento(documentId: string): Promise<SignatureRequest[]> {
    const response = await apiCall<ApiResponse<SignatureRequest[]>>(`/firmas/documentos/${documentId}/solicitudes`);
    return response.data;
  }
}

export const signatureService = new SignatureService();
