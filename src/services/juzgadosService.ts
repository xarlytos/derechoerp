const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

export type TipoComunicacionJuzgado = 'enviado' | 'recibido';
export type EstadoComunicacionJuzgado = 'pendiente' | 'en_proceso' | 'respondido' | 'archivado';
export type PrioridadComunicacion = 'baja' | 'normal' | 'alta' | 'urgente';

export interface Juzgado {
  id: string;
  nombre: string;
  tipo: string;
  ciudad: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  codigoPostal?: string;
  provincia?: string;
  numeroJuzgado?: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    comunicaciones: number;
  };
  comunicaciones?: ComunicacionJuzgado[];
}

export interface ComunicacionJuzgado {
  id: string;
  tipo: TipoComunicacionJuzgado;
  asunto: string;
  contenido?: string;
  numeroOficio?: string;
  fechaPresentacion?: string;
  fechaRespuesta?: string;
  adjuntos: string[];
  estado: EstadoComunicacionJuzgado;
  prioridad: PrioridadComunicacion;
  createdAt: string;
  updatedAt: string;
  juzgadoId: string;
  expedienteId: string;
  creadorId: string;
  juzgado: {
    id: string;
    nombre: string;
    tipo: string;
    ciudad: string;
    telefono?: string;
    email?: string;
  };
  expediente: {
    id: string;
    numeroExpediente: string;
    tipo: string;
    estado: string;
    cliente?: {
      id: string;
      nombre: string;
      apellidos?: string;
    };
  };
  creador: {
    id: string;
    nombre: string;
    apellidos?: string;
    email: string;
  };
}

export interface CreateJuzgadoData {
  nombre: string;
  tipo: string;
  ciudad: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  codigoPostal?: string;
  provincia?: string;
  numeroJuzgado?: string;
}

export interface CreateComunicacionData {
  juzgadoId: string;
  expedienteId: string;
  tipo: TipoComunicacionJuzgado;
  asunto: string;
  contenido?: string;
  numeroOficio?: string;
  fechaPresentacion?: Date;
  fechaRespuesta?: Date;
  adjuntos?: string[];
  estado?: EstadoComunicacionJuzgado;
  prioridad?: PrioridadComunicacion;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface EstadisticasJuzgados {
  totalJuzgados: number;
  totalComunicaciones: number;
  porTipo: Record<string, number>;
  porEstado: Record<string, number>;
}

class JuzgadosService {
  private getHeaders(): HeadersInit {
    const token = authService.getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  // Juzgados
  async getJuzgados(params?: {
    page?: number;
    limit?: number;
    search?: string;
    ciudad?: string;
    tipo?: string;
  }): Promise<PaginatedResponse<Juzgado>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.ciudad) queryParams.append('ciudad', params.ciudad);
    if (params?.tipo) queryParams.append('tipo', params.tipo);

    const response = await fetch(
      `${API_URL}/juzgados?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener juzgados');
    }

    return response.json();
  }

  async getJuzgadoById(id: string): Promise<{ data: Juzgado }> {
    const response = await fetch(
      `${API_URL}/juzgados/${id}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener juzgado');
    }

    return response.json();
  }

  async createJuzgado(data: CreateJuzgadoData): Promise<{ data: Juzgado }> {
    const response = await fetch(
      `${API_URL}/juzgados`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al crear juzgado');
    }

    return response.json();
  }

  async updateJuzgado(id: string, data: Partial<CreateJuzgadoData>): Promise<{ data: Juzgado }> {
    const response = await fetch(
      `${API_URL}/juzgados/${id}`,
      {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al actualizar juzgado');
    }

    return response.json();
  }

  async deleteJuzgado(id: string): Promise<void> {
    const response = await fetch(
      `${API_URL}/juzgados/${id}`,
      {
        method: 'DELETE',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al eliminar juzgado');
    }
  }

  async getTipos(): Promise<{ data: string[] }> {
    const response = await fetch(
      `${API_URL}/juzgados/tipos`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener tipos de juzgado');
    }

    return response.json();
  }

  async getCiudades(): Promise<{ data: string[] }> {
    const response = await fetch(
      `${API_URL}/juzgados/ciudades`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener ciudades');
    }

    return response.json();
  }

  // Comunicaciones
  async getComunicaciones(params?: {
    page?: number;
    limit?: number;
    juzgadoId?: string;
    expedienteId?: string;
    tipo?: TipoComunicacionJuzgado;
    estado?: string;
  }): Promise<PaginatedResponse<ComunicacionJuzgado>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.juzgadoId) queryParams.append('juzgadoId', params.juzgadoId);
    if (params?.expedienteId) queryParams.append('expedienteId', params.expedienteId);
    if (params?.tipo) queryParams.append('tipo', params.tipo);
    if (params?.estado) queryParams.append('estado', params.estado);

    const response = await fetch(
      `${API_URL}/juzgados/comunicaciones/lista?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener comunicaciones');
    }

    return response.json();
  }

  async getComunicacionesPorJuzgado(juzgadoId: string, params?: {
    page?: number;
    limit?: number;
    tipo?: TipoComunicacionJuzgado;
    estado?: string;
  }): Promise<PaginatedResponse<ComunicacionJuzgado>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.tipo) queryParams.append('tipo', params.tipo);
    if (params?.estado) queryParams.append('estado', params.estado);

    const response = await fetch(
      `${API_URL}/juzgados/${juzgadoId}/comunicaciones?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener comunicaciones del juzgado');
    }

    return response.json();
  }

  async getComunicacionById(id: string): Promise<{ data: ComunicacionJuzgado }> {
    const response = await fetch(
      `${API_URL}/juzgados/comunicaciones/${id}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener comunicación');
    }

    return response.json();
  }

  async createComunicacion(data: CreateComunicacionData): Promise<{ data: ComunicacionJuzgado }> {
    const response = await fetch(
      `${API_URL}/juzgados/comunicaciones`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al crear comunicación');
    }

    return response.json();
  }

  async updateComunicacion(id: string, data: Partial<CreateComunicacionData>): Promise<{ data: ComunicacionJuzgado }> {
    const response = await fetch(
      `${API_URL}/juzgados/comunicaciones/${id}`,
      {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al actualizar comunicación');
    }

    return response.json();
  }

  async deleteComunicacion(id: string): Promise<void> {
    const response = await fetch(
      `${API_URL}/juzgados/comunicaciones/${id}`,
      {
        method: 'DELETE',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al eliminar comunicación');
    }
  }

  // Estadísticas
  async getEstadisticas(juzgadoId?: string): Promise<{ data: EstadisticasJuzgados }> {
    const queryParams = new URLSearchParams();
    if (juzgadoId) queryParams.append('juzgadoId', juzgadoId);

    const response = await fetch(
      `${API_URL}/juzgados/estadisticas/general?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener estadísticas');
    }

    return response.json();
  }
}

export const juzgadosService = new JuzgadosService();
