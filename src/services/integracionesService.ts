/**
 * Servicio de Integraciones
 * 
 * Maneja todas las integraciones externas del sistema:
 * - LexNET
 * - Office 365
 * - Google Workspace
 * - Registro Civil
 * - e-Notifica
 * - Minerva
 * - etc.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// ============================================
// TIPOS
// ============================================

export type TipoIntegracion = 
  | 'LEXNET' 
  | 'MINERVA' 
  | 'E_NOTIFICA' 
  | 'CLOUD_STORAGE' 
  | 'FACTURACION_ELECTRONICA' 
  | 'VALIDACION_IDENTIDAD' 
  | 'IA_ANALYTICS' 
  | 'PORTALES_JUDICIALES' 
  | 'MICROSOFT' 
  | 'GOOGLE' 
  | 'REGISTRO_CIVIL'
  | 'API_REST';

export type EstadoIntegracion = 
  | 'CONECTADO' 
  | 'DESCONECTADO' 
  | 'ERROR' 
  | 'SINCRONIZANDO' 
  | 'PENDIENTE_CONFIGURACION';

export interface Integracion {
  id: string;
  tipo: TipoIntegracion;
  nombre: string;
  descripcion?: string;
  icono?: string;
  color?: string;
  estado: EstadoIntegracion;
  ultimaSincronizacion?: string;
  notificaciones: number;
  configuracion?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  estadisticas?: {
    comunicaciones: number;
    registros: number;
    logs: number;
  };
}

export interface IntegracionCatalogo {
  tipo: TipoIntegracion;
  nombre: string;
  descripcion: string;
  icono: string;
  color: string;
  tipoCategoria: string;
}

export interface ComunicacionLexnet {
  id: string;
  tipo: 'ENVIADO' | 'RECIBIDO';
  numeroReferencia: string;
  expedienteId?: string;
  expedienteNumero?: string;
  organismo: string;
  asunto: string;
  contenido?: string;
  estado: 'PENDIENTE' | 'ENVIADO' | 'ENTREGADO' | 'LEIDO' | 'FALLIDO' | 'ARCHIVADO';
  fechaEnvio?: string;
  fechaRecepcion?: string;
  fechaEntrega?: string;
  adjuntos: string[];
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface RegistroCivil {
  id: string;
  tipo: 'NACIMIENTO' | 'DEFUNCION' | 'MATRIMONIO';
  nombre?: string;
  primerApellido?: string;
  segundoApellido?: string;
  dni?: string;
  fechaNacimiento?: string;
  fechaDefuncion?: string;
  fechaMatrimonio?: string;
  lugar?: string;
  registro?: string;
  numeroTomo?: string;
  numeroPagina?: string;
  anno?: string;
  madre?: string;
  padre?: string;
  esposa?: string;
  esposo?: string;
  observaciones?: string;
  fechaConsulta: string;
}

export interface LogIntegracion {
  id: string;
  accion: string;
  estado: 'success' | 'error' | 'warning';
  mensaje?: string;
  detalles?: Record<string, any>;
  createdAt: string;
}

export interface EstadisticasIntegraciones {
  total: number;
  conectadas: number;
  desconectadas: number;
  errores: number;
  sincronizando: number;
  notificaciones: number;
}

export interface EstadisticasLexnet {
  total: number;
  enviados: number;
  recibidos: number;
  pendientes: number;
  entregados: number;
  fallidos: number;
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
// SERVICIO
// ============================================

class IntegracionesService {
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();
  private cacheDuration = 5 * 60 * 1000; // 5 minutos

  private getCached<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
      return cached.data as T;
    }
    return null;
  }

  private setCache(key: string, data: unknown): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private clearCache(pattern?: string): void {
    if (!pattern) {
      this.cache.clear();
      return;
    }
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  // ============================================
  // CRUD DE INTEGRACIONES
  // ============================================

  async getIntegraciones(filtros?: { tipo?: string; estado?: string }): Promise<Integracion[]> {
    const cacheKey = `integraciones_${JSON.stringify(filtros || {})}`;
    const cached = this.getCached<Integracion[]>(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (filtros?.tipo) params.append('tipo', filtros.tipo);
    if (filtros?.estado) params.append('estado', filtros.estado);

    const response = await apiCall<{ success: boolean; data: Integracion[] }>(
      `/integraciones?${params}`
    );
    
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  async getIntegracion(id: string): Promise<Integracion> {
    const cacheKey = `integracion_${id}`;
    const cached = this.getCached<Integracion>(cacheKey);
    if (cached) return cached;

    const response = await apiCall<{ success: boolean; data: Integracion }>(`/integraciones/${id}`);
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  async createIntegracion(data: Partial<Integracion>): Promise<Integracion> {
    const response = await apiCall<{ success: boolean; data: Integracion }>(
      '/integraciones',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    this.clearCache('integraciones');
    return response.data;
  }

  async updateIntegracion(id: string, data: Partial<Integracion>): Promise<Integracion> {
    const response = await apiCall<{ success: boolean; data: Integracion }>(
      `/integraciones/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
    this.clearCache(`integracion_${id}`);
    this.clearCache('integraciones');
    return response.data;
  }

  async deleteIntegracion(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/integraciones/${id}`, {
      method: 'DELETE',
    });
    this.clearCache(`integracion_${id}`);
    this.clearCache('integraciones');
  }

  // ============================================
  // CATÁLOGO
  // ============================================

  async getCatalogo(): Promise<IntegracionCatalogo[]> {
    const cacheKey = 'catalogo_integraciones';
    const cached = this.getCached<IntegracionCatalogo[]>(cacheKey);
    if (cached) return cached;

    const response = await apiCall<{ success: boolean; data: IntegracionCatalogo[] }>(
      '/integraciones/catalogo'
    );
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  // ============================================
  // CONEXIÓN / DESCONEXIÓN
  // ============================================

  async conectar(id: string, tokens: { accessToken: string; refreshToken?: string; expiresAt?: string }): Promise<Integracion> {
    const response = await apiCall<{ success: boolean; data: Integracion }>(
      `/integraciones/${id}/conectar`,
      {
        method: 'POST',
        body: JSON.stringify(tokens),
      }
    );
    this.clearCache(`integracion_${id}`);
    this.clearCache('integraciones');
    return response.data;
  }

  async desconectar(id: string): Promise<Integracion> {
    const response = await apiCall<{ success: boolean; data: Integracion }>(
      `/integraciones/${id}/desconectar`,
      {
        method: 'POST',
      }
    );
    this.clearCache(`integracion_${id}`);
    this.clearCache('integraciones');
    return response.data;
  }

  async sincronizar(id: string): Promise<Integracion> {
    const response = await apiCall<{ success: boolean; data: Integracion }>(
      `/integraciones/${id}/sincronizar`,
      {
        method: 'POST',
      }
    );
    this.clearCache(`integracion_${id}`);
    this.clearCache('integraciones');
    return response.data;
  }

  // ============================================
  // ESTADÍSTICAS
  // ============================================

  async getEstadisticasGenerales(): Promise<EstadisticasIntegraciones> {
    const cacheKey = 'estadisticas_integraciones';
    const cached = this.getCached<EstadisticasIntegraciones>(cacheKey);
    if (cached) return cached;

    const response = await apiCall<{ success: boolean; data: EstadisticasIntegraciones }>(
      '/integraciones/estadisticas'
    );
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  // ============================================
  // LOGS
  // ============================================

  async getLogs(
    id: string, 
    filtros?: { estado?: string; limit?: number; offset?: number }
  ): Promise<{ data: LogIntegracion[]; meta: { total: number; limit: number; offset: number } }> {
    const params = new URLSearchParams();
    if (filtros?.estado) params.append('estado', filtros.estado);
    if (filtros?.limit) params.append('limit', String(filtros.limit));
    if (filtros?.offset) params.append('offset', String(filtros.offset));

    const response = await apiCall<{ 
      success: boolean; 
      data: { data: LogIntegracion[]; meta: { total: number; limit: number; offset: number } } 
    }>(`/integraciones/${id}/logs?${params}`);
    
    return response.data;
  }

  // ============================================
  // LEXNET - COMUNICACIONES JUDICIALES
  // ============================================

  async getComunicacionesLexnet(
    id: string,
    filtros?: { 
      tipo?: 'ENVIADO' | 'RECIBIDO'; 
      estado?: string; 
      expedienteId?: string;
      limit?: number; 
      offset?: number;
    }
  ): Promise<{ data: ComunicacionLexnet[]; meta: { total: number; limit: number; offset: number } }> {
    const params = new URLSearchParams();
    if (filtros?.tipo) params.append('tipo', filtros.tipo);
    if (filtros?.estado) params.append('estado', filtros.estado);
    if (filtros?.expedienteId) params.append('expedienteId', filtros.expedienteId);
    if (filtros?.limit) params.append('limit', String(filtros.limit));
    if (filtros?.offset) params.append('offset', String(filtros.offset));

    const response = await apiCall<{ 
      success: boolean; 
      data: { data: ComunicacionLexnet[]; meta: { total: number; limit: number; offset: number } } 
    }>(`/integraciones/${id}/lexnet/comunicaciones?${params}`);
    
    return response.data;
  }

  async createComunicacionLexnet(
    id: string,
    data: Partial<ComunicacionLexnet>
  ): Promise<ComunicacionLexnet> {
    const response = await apiCall<{ success: boolean; data: ComunicacionLexnet }>(
      `/integraciones/${id}/lexnet/comunicaciones`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  }

  async getEstadisticasLexnet(id: string): Promise<EstadisticasLexnet> {
    const response = await apiCall<{ success: boolean; data: EstadisticasLexnet }>(
      `/integraciones/${id}/lexnet/estadisticas`
    );
    return response.data;
  }

  // ============================================
  // REGISTRO CIVIL
  // ============================================

  async buscarRegistroCivil(
    id: string,
    criterios: {
      tipo: 'NACIMIENTO' | 'DEFUNCION' | 'MATRIMONIO';
      nombre?: string;
      primerApellido?: string;
      segundoApellido?: string;
      dni?: string;
      fechaDesde?: string;
      fechaHasta?: string;
    }
  ): Promise<{ data: RegistroCivil[]; meta: { total: number; filtros: typeof criterios } }> {
    const response = await apiCall<{ 
      success: boolean; 
      data: { data: RegistroCivil[]; meta: { total: number; filtros: typeof criterios } } 
    }>(
      `/integraciones/${id}/registro-civil/buscar`,
      {
        method: 'POST',
        body: JSON.stringify(criterios),
      }
    );
    return response.data;
  }

  async getRegistrosCiviles(
    id: string,
    filtros?: { tipo?: string; limit?: number; offset?: number }
  ): Promise<{ data: RegistroCivil[]; meta: { total: number; limit: number; offset: number } }> {
    const params = new URLSearchParams();
    if (filtros?.tipo) params.append('tipo', filtros.tipo);
    if (filtros?.limit) params.append('limit', String(filtros.limit));
    if (filtros?.offset) params.append('offset', String(filtros.offset));

    const response = await apiCall<{ 
      success: boolean; 
      data: { data: RegistroCivil[]; meta: { total: number; limit: number; offset: number } } 
    }>(`/integraciones/${id}/registro-civil/registros?${params}`);
    
    return response.data;
  }

  // ============================================
  // MÉTODOS AUXILIARES
  // ============================================

  getTipoLabel(tipo: TipoIntegracion): string {
    const labels: Record<TipoIntegracion, string> = {
      'LEXNET': 'LexNET',
      'MINERVA': 'Minerva',
      'E_NOTIFICA': 'e-Notifica',
      'CLOUD_STORAGE': 'Cloud Storage',
      'FACTURACION_ELECTRONICA': 'Facturación Electrónica',
      'VALIDACION_IDENTIDAD': 'Validación de Identidad',
      'IA_ANALYTICS': 'AI Analytics',
      'PORTALES_JUDICIALES': 'Portales Judiciales',
      'MICROSOFT': 'Microsoft 365',
      'GOOGLE': 'Google Workspace',
      'REGISTRO_CIVIL': 'Registro Civil',
      'API_REST': 'API REST',
    };
    return labels[tipo] || tipo;
  }

  getEstadoLabel(estado: EstadoIntegracion): string {
    const labels: Record<EstadoIntegracion, string> = {
      'CONECTADO': 'Conectado',
      'DESCONECTADO': 'Desconectado',
      'ERROR': 'Error',
      'SINCRONIZANDO': 'Sincronizando',
      'PENDIENTE_CONFIGURACION': 'Pendiente de Configuración',
    };
    return labels[estado] || estado;
  }

  getEstadoColor(estado: EstadoIntegracion): string {
    const colors: Record<EstadoIntegracion, string> = {
      'CONECTADO': 'emerald',
      'DESCONECTADO': 'gray',
      'ERROR': 'red',
      'SINCRONIZANDO': 'amber',
      'PENDIENTE_CONFIGURACION': 'blue',
    };
    return colors[estado] || 'gray';
  }
}

export const integracionesService = new IntegracionesService();
export default integracionesService;
