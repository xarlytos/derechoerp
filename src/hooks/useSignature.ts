// ============================================
// HOOK PARA GESTIÓN DE FIRMA ELECTRÓNICA AVANZADA
// Ahora conectado al backend real
// ============================================

import { useState, useCallback, useMemo, useEffect } from 'react';
import { signatureService } from '@/services/signatureService';
import type { 
  SignatureRequest, 
  SignatureType, 
  SignatureWorkflow,
  SignaturePermissions,
  SignatureConfig,
  Signature,
  Signer,
  SignatureField,
  Timestamp,
  SequentialSignatureConfig
} from '@/types/signature';
import { SIGNATURE_PERMISSIONS, DEFAULT_SIGNATURE_CONFIG } from '@/types/signature';
import type { UserRole } from '@/types/roles';
import { 
  mockSignatureConfigs,
  mockSignatureFields
} from '@/data/signatureData';

// ============================================
// INTERFACES
// ============================================

export interface UseSignatureReturn {
  // Estado
  requests: SignatureRequest[];
  currentRequest: SignatureRequest | null;
  isLoading: boolean;
  error: string | null;
  stats: SignatureStats | null;
  
  // Permisos
  permissions: SignaturePermissions;
  config: SignatureConfig;
  
  // Acciones
  createRequest: (data: CreateSignatureRequestData) => Promise<SignatureRequest>;
  signDocument: (requestId: string, signatureData: SignDocumentData) => Promise<Signature>;
  cancelRequest: (requestId: string, reason?: string) => Promise<void>;
  deleteRequest: (requestId: string) => Promise<void>;
  sendReminder: (requestId: string, signerId?: string) => Promise<void>;
  rejectSignature: (requestId: string, reason: string) => Promise<void>;
  
  // Consultas
  fetchRequests: (params?: QueryParams) => Promise<void>;
  fetchRequestById: (id: string) => Promise<SignatureRequest | undefined>;
  fetchRequestsByDocument: (documentId: string) => Promise<SignatureRequest[]>;
  fetchPendingForCurrentUser: () => Promise<void>;
  fetchSignatureFields: (documentId: string) => Promise<SignatureField[]>;
  fetchStats: (dateFrom?: string, dateTo?: string) => Promise<void>;
  fetchHistory: (params?: QueryParams) => Promise<void>;
  
  // Utilidades de firma secuencial
  canSign: (request: SignatureRequest) => boolean;
  isRequestCompleted: (request: SignatureRequest) => boolean;
  getNextSigner: (request: SignatureRequest) => Signer | undefined;
  getCurrentSigner: (request: SignatureRequest) => Signer | undefined;
  advanceSequentialWorkflow: (requestId: string) => Promise<void>;
  validateSigners: (signers: Partial<Signer>[]) => { valid: boolean; errors: string[] };
  
  // Utilidades de sellado de tiempo
  generateTimestamp: (documentHash: string, authority?: string) => Promise<Timestamp>;
  verifyTimestamp: (timestampId: string) => Promise<{ valid: boolean; message?: string }>;
  
  // Configuración
  fetchConfig: () => Promise<void>;
  updateConfig: (config: Partial<SignatureConfig>) => Promise<void>;
  
  // Campos de firma
  createSignatureField: (documentId: string, field: Omit<SignatureField, 'id' | 'signed'>) => Promise<SignatureField>;
  updateSignatureField: (documentId: string, fieldId: string, updates: Partial<SignatureField>) => Promise<void>;
  deleteSignatureField: (documentId: string, fieldId: string) => Promise<void>;
  
  // Firmantes
  addSigner: (requestId: string, signer: { email: string; name: string; role: string }) => Promise<void>;
  removeSigner: (requestId: string, signerId: string) => Promise<void>;
  
  // Descargas
  downloadSignedDocument: (documentId: string) => Promise<Blob>;
  downloadAuditTrail: (requestId: string) => Promise<Blob>;
  exportHistory: (format?: 'csv' | 'pdf' | 'excel', params?: QueryParams) => Promise<Blob>;
  
  // Verificación
  verifySignature: (signatureId: string) => Promise<{
    valid: boolean;
    certificateValid: boolean;
    timestampValid?: boolean;
    crlStatus: 'good' | 'revoked' | 'unknown';
  }>;
}

export interface CreateSignatureRequestData {
  documentId: string;
  documentName: string;
  documentUrl?: string;
  documentHash?: string;
  signers: Partial<Signer>[];
  signatureType: SignatureType;
  workflow: SignatureWorkflow;
  sequentialConfig?: SequentialSignatureConfig;
  message?: string;
  expiresAt?: string;
  autoReminders?: boolean;
  enableTimestamp?: boolean;
  timestampAuthority?: string;
}

export interface SignDocumentData {
  type: SignatureType;
  signatureImage?: string;           // Base64 para firma biométrica/simple
  certificateData?: string;          // Datos del certificado (JSON)
  certificateType?: string;          // Tipo de certificado
  biometricData?: {
    pressurePoints: number;
    speed: number;
    acceleration: number;
    deviceType: string;
  };
  ipAddress?: string;
  userAgent?: string;
  timestamp?: Timestamp;             // Sello de tiempo RFC 3161
  signatureValue?: string;           // Valor de firma digital
  ocspResponse?: string;             // Respuesta OCSP
}

export interface QueryParams {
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

export function useSignature(role: UserRole, userEmail?: string): UseSignatureReturn {
  // Estado
  const [requests, setRequests] = useState<SignatureRequest[]>([]);
  const [currentRequest, setCurrentRequest] = useState<SignatureRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<SignatureStats | null>(null);

  // Permisos según rol
  const permissions = useMemo(() => SIGNATURE_PERMISSIONS[role], [role]);
  
  // Configuración según rol (inicialmente mock, luego se carga del servidor)
  const [config, setConfig] = useState<SignatureConfig>(() => {
    const configKey = role === 'abogado_junior' ? 'abogado_junior' : 'default';
    return mockSignatureConfigs[configKey] || DEFAULT_SIGNATURE_CONFIG;
  });

  // ============================================
  // EFECTOS INICIALES
  // ============================================

  // Cargar configuración al montar
  useEffect(() => {
    fetchConfig();
  }, []);

  // ============================================
  // ACCIONES
  // ============================================

  /**
   * Crear una nueva solicitud de firma
   */
  const createRequest = useCallback(async (data: CreateSignatureRequestData): Promise<SignatureRequest> => {
    setIsLoading(true);
    setError(null);

    try {
      // Validaciones locales
      if (!permissions.canRequestSignatures) {
        throw new Error('No tienes permisos para solicitar firmas');
      }

      if (data.signers.length > permissions.maxSignersPerRequest) {
        throw new Error(`Máximo ${permissions.maxSignersPerRequest} firmantes permitidos`);
      }

      if (!permissions.allowedTypes.includes(data.signatureType)) {
        throw new Error('Tipo de firma no permitido para tu rol');
      }

      const validation = validateSigners(data.signers);
      if (!validation.valid) {
        throw new Error(validation.errors.join(', '));
      }

      if (data.enableTimestamp && !permissions.allowTimestamp) {
        throw new Error('No tienes permisos para usar sellado de tiempo');
      }

      // Llamada al servidor
      const newRequest = await signatureService.crearSolicitud(data);
      
      setRequests(prev => [newRequest, ...prev]);
      setCurrentRequest(newRequest);
      
      return newRequest;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permissions, role]);

  /**
   * Firmar un documento
   */
  const signDocument = useCallback(async (
    requestId: string, 
    signatureData: SignDocumentData
  ): Promise<Signature> => {
    setIsLoading(true);
    setError(null);

    try {
      if (!permissions.canSign) {
        throw new Error('No tienes permisos para firmar documentos');
      }

      // Llamada al servidor
      const newSignature = await signatureService.firmarDocumento(requestId, signatureData);
      
      // Actualizar estado local
      setRequests(prev => prev.map(r => {
        if (r.id !== requestId) return r;
        
        const updatedSignatures = [...r.signatures, newSignature];
        const updatedSigners = r.signers.map(s => {
          if (s.email === userEmail) {
            return { ...s, status: 'signed' as const, signedAt: newSignature.signedAt };
          }
          return s;
        });

        const allSigned = updatedSigners.every(s => s.status === 'signed');
        
        return {
          ...r,
          signers: updatedSigners,
          signatures: updatedSignatures,
          status: allSigned ? 'completed' : 'in_progress',
          completedAt: allSigned ? newSignature.signedAt : undefined,
        };
      }));

      // Actualizar currentRequest si es el mismo
      setCurrentRequest(prev => {
        if (!prev || prev.id !== requestId) return prev;
        
        const updatedSignatures = [...prev.signatures, newSignature];
        const updatedSigners = prev.signers.map(s => {
          if (s.email === userEmail) {
            return { ...s, status: 'signed' as const, signedAt: newSignature.signedAt };
          }
          return s;
        });

        const allSigned = updatedSigners.every(s => s.status === 'signed');
        
        return {
          ...prev,
          signers: updatedSigners,
          signatures: updatedSignatures,
          status: allSigned ? 'completed' : 'in_progress',
          completedAt: allSigned ? newSignature.signedAt : undefined,
        };
      });

      return newSignature;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permissions, userEmail]);

  /**
   * Cancelar una solicitud de firma
   */
  const cancelRequest = useCallback(async (requestId: string, reason?: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await signatureService.cancelarSolicitud(requestId, reason);
      
      setRequests(prev => prev.map(r => 
        r.id === requestId ? { ...r, status: 'cancelled' as const } : r
      ));
      
      if (currentRequest?.id === requestId) {
        setCurrentRequest(prev => prev ? { ...prev, status: 'cancelled' as const } : null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentRequest]);

  /**
   * Eliminar una solicitud de firma
   */
  const deleteRequest = useCallback(async (requestId: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      if (!permissions.canDeleteRequests) {
        throw new Error('No tienes permisos para eliminar solicitudes');
      }

      await signatureService.eliminarSolicitud(requestId);
      
      setRequests(prev => prev.filter(r => r.id !== requestId));
      
      if (currentRequest?.id === requestId) {
        setCurrentRequest(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [permissions, currentRequest]);

  /**
   * Enviar recordatorio a firmantes
   */
  const sendReminder = useCallback(async (requestId: string, signerId?: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await signatureService.enviarRecordatorio(requestId, signerId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Rechazar firma
   */
  const rejectSignature = useCallback(async (requestId: string, reason: string): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await signatureService.rechazarFirma(requestId, reason);
      
      // Actualizar estado local
      setRequests(prev => prev.map(r => {
        if (r.id !== requestId) return r;
        
        const updatedSigners = r.signers.map(s => {
          if (s.email === userEmail) {
            return { ...s, status: 'rejected' as const, rejectedReason: reason };
          }
          return s;
        });

        return {
          ...r,
          signers: updatedSigners,
          status: 'cancelled' as const,
        };
      }));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [userEmail]);

  // ============================================
  // CONSULTAS API
  // ============================================

  /**
   * Obtener lista de solicitudes de firma
   */
  const fetchRequests = useCallback(async (params?: QueryParams): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await signatureService.listarSolicitudes(params);
      setRequests(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Obtener una solicitud por ID
   */
  const fetchRequestById = useCallback(async (id: string): Promise<SignatureRequest | undefined> => {
    setIsLoading(true);
    setError(null);

    try {
      const request = await signatureService.obtenerSolicitud(id);
      setCurrentRequest(request);
      return request;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      return undefined;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Obtener solicitudes por documento
   */
  const fetchRequestsByDocument = useCallback(async (documentId: string): Promise<SignatureRequest[]> => {
    setIsLoading(true);
    setError(null);

    try {
      const requests = await signatureService.obtenerSolicitudesPorDocumento(documentId);
      return requests;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Obtener firmas pendientes para el usuario actual
   */
  const fetchPendingForCurrentUser = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const requests = await signatureService.obtenerFirmasPendientes();
      setRequests(requests);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Obtener campos de firma de un documento
   */
  const fetchSignatureFields = useCallback(async (documentId: string): Promise<SignatureField[]> => {
    try {
      const fields = await signatureService.obtenerCamposFirma(documentId);
      return fields;
    } catch (err) {
      // Si falla, devolver mock
      return mockSignatureFields[documentId] || [];
    }
  }, []);

  /**
   * Obtener estadísticas
   */
  const fetchStats = useCallback(async (dateFrom?: string, dateTo?: string): Promise<void> => {
    try {
      const stats = await signatureService.obtenerEstadisticas(dateFrom, dateTo);
      setStats(stats);
    } catch (err) {
      console.error('Error al obtener estadísticas:', err);
    }
  }, []);

  /**
   * Obtener historial del usuario
   */
  const fetchHistory = useCallback(async (params?: QueryParams): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await signatureService.obtenerHistorialUsuario(params);
      setRequests(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ============================================
  // UTILIDADES
  // ============================================

  /**
   * Verificar si el usuario actual puede firmar una solicitud
   */
  const canSign = useCallback((request: SignatureRequest): boolean => {
    if (!permissions.canSign) return false;
    if (!userEmail) return false;

    const signer = request.signers.find(s => s.email === userEmail);
    if (!signer) return false;
    if (signer.status !== 'pending') return false;

    // En flujo secuencial, verificar si es el turno del firmante
    if (request.workflow === 'sequential') {
      const pendingSigners = request.signers.filter(s => s.status === 'pending');
      const nextSigner = pendingSigners.sort((a, b) => a.order - b.order)[0];
      if (nextSigner?.id !== signer.id) return false;
    }

    return true;
  }, [permissions, userEmail]);

  /**
   * Verificar si una solicitud está completamente firmada
   */
  const isRequestCompleted = useCallback((request: SignatureRequest): boolean => {
    return request.signers.every(s => s.status === 'signed');
  }, []);

  /**
   * Obtener el siguiente firmante en cola (para flujo secuencial)
   */
  const getNextSigner = useCallback((request: SignatureRequest): Signer | undefined => {
    if (request.workflow === 'sequential') {
      return request.signers
        .filter(s => s.status === 'pending')
        .sort((a, b) => a.order - b.order)[0];
    }
    // En paralelo, cualquier pendiente
    return request.signers.find(s => s.status === 'pending');
  }, []);

  /**
   * Obtener el firmante actual (para el usuario logueado)
   */
  const getCurrentSigner = useCallback((request: SignatureRequest): Signer | undefined => {
    if (!userEmail) return undefined;
    return request.signers.find(s => s.email === userEmail);
  }, [userEmail]);

  /**
   * Avanzar el flujo de firma secuencial manualmente
   */
  const advanceSequentialWorkflow = useCallback(async (requestId: string): Promise<void> => {
    // Esta función ahora es manejada por el backend
    console.log(`[SECUENCIAL] Avanzando flujo para solicitud: ${requestId}`);
  }, []);

  /**
   * Validar lista de firmantes
   */
  const validateSigners = useCallback((signers: Partial<Signer>[]): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (signers.length === 0) {
      errors.push('Debe haber al menos un firmante');
    }

    if (signers.length > permissions.maxSignersPerRequest) {
      errors.push(`Máximo ${permissions.maxSignersPerRequest} firmantes permitidos`);
    }

    signers.forEach((signer, index) => {
      if (!signer.email) {
        errors.push(`Firmante ${index + 1}: Email requerido`);
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signer.email)) {
        errors.push(`Firmante ${index + 1}: Email inválido`);
      }

      if (!signer.name) {
        errors.push(`Firmante ${index + 1}: Nombre requerido`);
      }
    });

    // Verificar emails duplicados
    const emails = signers.map(s => s.email);
    const duplicates = emails.filter((item, index) => emails.indexOf(item) !== index);
    if (duplicates.length > 0) {
      errors.push(`Emails duplicados: ${duplicates.join(', ')}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }, [permissions.maxSignersPerRequest]);

  // ============================================
  // SELLOS DE TIEMPO
  // ============================================

  /**
   * Generar sello de tiempo RFC 3161
   */
  const generateTimestamp = useCallback(async (
    documentHash: string, 
    authority?: string
  ): Promise<Timestamp> => {
    return signatureService.generarSelloTiempo(documentHash, authority);
  }, []);

  /**
   * Verificar validez de un sello de tiempo
   */
  const verifyTimestamp = useCallback(async (timestampId: string): Promise<{ valid: boolean; message?: string }> => {
    const result = await signatureService.verificarSelloTiempo(timestampId);
    return { valid: result.valid, message: result.message };
  }, []);

  // ============================================
  // CONFIGURACIÓN
  // ============================================

  /**
   * Cargar configuración del servidor
   */
  const fetchConfig = useCallback(async (): Promise<void> => {
    try {
      const serverConfig = await signatureService.obtenerConfiguracion();
      setConfig(serverConfig);
    } catch (err) {
      // Si falla, mantener config local
      console.log('Usando configuración local');
    }
  }, []);

  /**
   * Actualizar configuración
   */
  const updateConfig = useCallback(async (newConfig: Partial<SignatureConfig>): Promise<void> => {
    try {
      const updated = await signatureService.actualizarConfiguracion(newConfig);
      setConfig(updated);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // ============================================
  // CAMPOS DE FIRMA
  // ============================================

  const createSignatureField = useCallback(async (
    documentId: string, 
    field: Omit<SignatureField, 'id' | 'signed'>
  ): Promise<SignatureField> => {
    return signatureService.crearCampoFirma(documentId, field);
  }, []);

  const updateSignatureField = useCallback(async (
    documentId: string, 
    fieldId: string, 
    updates: Partial<SignatureField>
  ): Promise<void> => {
    await signatureService.actualizarCampoFirma(documentId, fieldId, updates);
  }, []);

  const deleteSignatureField = useCallback(async (documentId: string, fieldId: string): Promise<void> => {
    await signatureService.eliminarCampoFirma(documentId, fieldId);
  }, []);

  // ============================================
  // FIRMANTES
  // ============================================

  const addSigner = useCallback(async (
    requestId: string, 
    signer: { email: string; name: string; role: string }
  ): Promise<void> => {
    const updated = await signatureService.agregarFirmante(requestId, signer);
    setCurrentRequest(updated);
    setRequests(prev => prev.map(r => r.id === requestId ? updated : r));
  }, []);

  const removeSigner = useCallback(async (requestId: string, signerId: string): Promise<void> => {
    const updated = await signatureService.eliminarFirmante(requestId, signerId);
    setCurrentRequest(updated);
    setRequests(prev => prev.map(r => r.id === requestId ? updated : r));
  }, []);

  // ============================================
  // DESCARGAS
  // ============================================

  const downloadSignedDocument = useCallback(async (documentId: string): Promise<Blob> => {
    return signatureService.descargarDocumentoFirmado(documentId);
  }, []);

  const downloadAuditTrail = useCallback(async (requestId: string): Promise<Blob> => {
    return signatureService.descargarAuditTrail(requestId);
  }, []);

  const exportHistory = useCallback(async (
    format: 'csv' | 'pdf' | 'excel' = 'csv',
    params?: QueryParams
  ): Promise<Blob> => {
    return signatureService.exportarHistorial(format, params);
  }, []);

  // ============================================
  // VERIFICACIÓN
  // ============================================

  const verifySignature = useCallback(async (signatureId: string): Promise<{
    valid: boolean;
    certificateValid: boolean;
    timestampValid?: boolean;
    crlStatus: 'good' | 'revoked' | 'unknown';
  }> => {
    return signatureService.verificarFirma(signatureId);
  }, []);

  return {
    // Estado
    requests,
    currentRequest,
    isLoading,
    error,
    stats,
    
    // Permisos
    permissions,
    config,
    
    // Acciones
    createRequest,
    signDocument,
    cancelRequest,
    deleteRequest,
    sendReminder,
    rejectSignature,
    
    // Consultas
    fetchRequests,
    fetchRequestById,
    fetchRequestsByDocument,
    fetchPendingForCurrentUser,
    fetchSignatureFields,
    fetchStats,
    fetchHistory,
    
    // Utilidades
    canSign,
    isRequestCompleted,
    getNextSigner,
    getCurrentSigner,
    advanceSequentialWorkflow,
    validateSigners,
    
    // Sellado de tiempo
    generateTimestamp,
    verifyTimestamp,
    
    // Configuración
    fetchConfig,
    updateConfig,
    
    // Campos de firma
    createSignatureField,
    updateSignatureField,
    deleteSignatureField,
    
    // Firmantes
    addSigner,
    removeSigner,
    
    // Descargas
    downloadSignedDocument,
    downloadAuditTrail,
    exportHistory,
    
    // Verificación
    verifySignature,
  };
}

export default useSignature;
