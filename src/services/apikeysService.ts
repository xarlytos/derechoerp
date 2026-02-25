/**
 * Servicio de API Keys
 * 
 * Gestiona las claves API del sistema para desarrolladores
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// ============================================
// TIPOS
// ============================================

export type TipoServicioApi = 
  | 'OPENAI' 
  | 'ANTHROPIC' 
  | 'GOOGLE' 
  | 'STRIPE' 
  | 'AWS' 
  | 'OTHER';

export type EstadoApiKey = 
  | 'ACTIVA' 
  | 'INACTIVA' 
  | 'EXPIRADA';

export interface ApiKey {
  id: string;
  nombre: string;
  clave: string;
  ultimosDigitos: string;
  servicio: TipoServicioApi;
  permisos: string[];
  estado: EstadoApiKey;
  fechaExpiracion: string | null;
  ultimoUso: string | null;
  peticiones: number;
  usuarioId: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateApiKeyInput {
  nombre: string;
  servicio: TipoServicioApi;
  permisos?: string[];
  fechaExpiracion?: string;
}

export interface UpdateApiKeyInput {
  nombre?: string;
  estado?: EstadoApiKey;
  permisos?: string[];
  fechaExpiracion?: string;
}

export interface ApiKeyStats {
  total: number;
  activas: number;
  inactivas: number;
  expiradas: number;
  proximasExpirar: number;
  peticionesTotal: number;
}

export interface ServicioApi {
  tipo: TipoServicioApi;
  nombre: string;
  permisos: string[];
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

class ApiKeysService {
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
  // CRUD DE API KEYS
  // ============================================

  async getApiKeys(filtros?: { 
    servicio?: string; 
    estado?: string;
    search?: string;
  }): Promise<ApiKey[]> {
    const cacheKey = `apikeys_${JSON.stringify(filtros || {})}`;
    const cached = this.getCached<ApiKey[]>(cacheKey);
    if (cached) return cached;

    const params = new URLSearchParams();
    if (filtros?.servicio) params.append('servicio', filtros.servicio);
    if (filtros?.estado) params.append('estado', filtros.estado);
    if (filtros?.search) params.append('search', filtros.search);

    const response = await apiCall<{ success: boolean; data: ApiKey[] }>(
      `/apikeys?${params}`
    );
    
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  async getApiKey(id: string): Promise<ApiKey> {
    const cacheKey = `apikey_${id}`;
    const cached = this.getCached<ApiKey>(cacheKey);
    if (cached) return cached;

    const response = await apiCall<{ success: boolean; data: ApiKey }>(`/apikeys/${id}`);
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  async createApiKey(data: CreateApiKeyInput): Promise<ApiKey> {
    const response = await apiCall<{ success: boolean; data: ApiKey }>(
      '/apikeys',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    this.clearCache('apikeys');
    return response.data;
  }

  async updateApiKey(id: string, data: UpdateApiKeyInput): Promise<ApiKey> {
    const response = await apiCall<{ success: boolean; data: ApiKey }>(
      `/apikeys/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
    this.clearCache(`apikey_${id}`);
    this.clearCache('apikeys');
    return response.data;
  }

  async deleteApiKey(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/apikeys/${id}`, {
      method: 'DELETE',
    });
    this.clearCache(`apikey_${id}`);
    this.clearCache('apikeys');
  }

  // ============================================
  // ACCIONES ESPECIALES
  // ============================================

  async regenerarApiKey(id: string): Promise<ApiKey> {
    const response = await apiCall<{ success: boolean; data: ApiKey }>(
      `/apikeys/${id}/regenerar`,
      {
        method: 'POST',
      }
    );
    this.clearCache(`apikey_${id}`);
    this.clearCache('apikeys');
    return response.data;
  }

  // ============================================
  // ESTADÍSTICAS Y CATÁLOGO
  // ============================================

  async getEstadisticas(): Promise<ApiKeyStats> {
    const cacheKey = 'apikeys_estadisticas';
    const cached = this.getCached<ApiKeyStats>(cacheKey);
    if (cached) return cached;

    const response = await apiCall<{ success: boolean; data: ApiKeyStats }>(
      '/apikeys/estadisticas'
    );
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  async getServicios(): Promise<ServicioApi[]> {
    const cacheKey = 'apikeys_servicios';
    const cached = this.getCached<ServicioApi[]>(cacheKey);
    if (cached) return cached;

    const response = await apiCall<{ success: boolean; data: ServicioApi[] }>(
      '/apikeys/servicios'
    );
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  // ============================================
  // MÉTODOS AUXILIARES
  // ============================================

  getServicioLabel(servicio: TipoServicioApi): string {
    const labels: Record<TipoServicioApi, string> = {
      'OPENAI': 'OpenAI',
      'ANTHROPIC': 'Anthropic',
      'GOOGLE': 'Google',
      'STRIPE': 'Stripe',
      'AWS': 'AWS',
      'OTHER': 'Otro',
    };
    return labels[servicio] || servicio;
  }

  getEstadoLabel(estado: EstadoApiKey): string {
    const labels: Record<EstadoApiKey, string> = {
      'ACTIVA': 'Activa',
      'INACTIVA': 'Inactiva',
      'EXPIRADA': 'Expirada',
    };
    return labels[estado] || estado;
  }

  getEstadoColor(estado: EstadoApiKey): string {
    const colors: Record<EstadoApiKey, string> = {
      'ACTIVA': 'emerald',
      'INACTIVA': 'gray',
      'EXPIRADA': 'red',
    };
    return colors[estado] || 'gray';
  }

  getServicioIcon(servicio: TipoServicioApi): string {
    const icons: Record<TipoServicioApi, string> = {
      'OPENAI': '🤖',
      'ANTHROPIC': '🧠',
      'GOOGLE': '🔷',
      'STRIPE': '💳',
      'AWS': '☁️',
      'OTHER': '🔑',
    };
    return icons[servicio] || '🔑';
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return 'Nunca';
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatDateTime(dateString: string | null): string {
    if (!dateString) return 'Nunca';
    return new Date(dateString).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

export const apiKeysService = new ApiKeysService();
export default apiKeysService;
