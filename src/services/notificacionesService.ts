const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

export type TipoNotificacion = 
  | 'system' 
  | 'deadline' 
  | 'task' 
  | 'message' 
  | 'hearing' 
  | 'document' 
  | 'approval' 
  | 'expense';

export type PrioridadNotificacion = 'low' | 'normal' | 'high' | 'urgent';

export interface Notificacion {
  id: string;
  titulo: string;
  mensaje: string;
  tipo: TipoNotificacion;
  prioridad: PrioridadNotificacion;
  leido: boolean;
  fechaLectura?: string;
  createdAt: string;
  updatedAt: string;
  usuarioId: string;
  relacionExpedienteId?: string;
  relacionTareaId?: string;
  relacionDocumentoId?: string;
  actionUrl?: string;
  actionText?: string;
  metadata?: any;
  usuario: {
    id: string;
    nombre: string;
    apellidos?: string;
    email: string;
    avatar?: string;
  };
  relacionExpediente?: {
    id: string;
    numeroExpediente: string;
  };
}

export interface ConfigNotificacion {
  tipo: TipoNotificacion;
  email: boolean;
  push: boolean;
  sms: boolean;
  enabled: boolean;
}

export interface CreateNotificacionData {
  usuarioId: string;
  titulo: string;
  mensaje: string;
  tipo: TipoNotificacion;
  prioridad?: PrioridadNotificacion;
  relacionExpedienteId?: string;
  relacionTareaId?: string;
  relacionDocumentoId?: string;
  actionUrl?: string;
  actionText?: string;
  metadata?: any;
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

export interface EstadisticasNotificaciones {
  total: number;
  noLeidas: number;
  urgentes: number;
  porTipo: Record<string, number>;
}

class NotificacionesService {
  private getHeaders(): HeadersInit {
    const token = authService.getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  async getNotificaciones(params?: {
    page?: number;
    limit?: number;
    tipo?: TipoNotificacion;
    prioridad?: PrioridadNotificacion;
    soloNoLeidas?: boolean;
    soloUrgentes?: boolean;
  }): Promise<PaginatedResponse<Notificacion>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.tipo) queryParams.append('tipo', params.tipo);
    if (params?.prioridad) queryParams.append('prioridad', params.prioridad);
    if (params?.soloNoLeidas) queryParams.append('soloNoLeidas', 'true');
    if (params?.soloUrgentes) queryParams.append('soloUrgentes', 'true');

    const response = await fetch(
      `${API_URL}/notificaciones?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener notificaciones');
    }

    return response.json();
  }

  async getNotificacionById(id: string): Promise<{ data: Notificacion }> {
    const response = await fetch(
      `${API_URL}/notificaciones/${id}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener notificación');
    }

    return response.json();
  }

  async createNotificacion(data: CreateNotificacionData): Promise<{ data: Notificacion }> {
    const response = await fetch(
      `${API_URL}/notificaciones`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al crear notificación');
    }

    return response.json();
  }

  async marcarComoLeida(id: string): Promise<{ data: Notificacion }> {
    const response = await fetch(
      `${API_URL}/notificaciones/${id}/leer`,
      {
        method: 'POST',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al marcar notificación como leída');
    }

    return response.json();
  }

  async marcarTodasComoLeidas(): Promise<void> {
    const response = await fetch(
      `${API_URL}/notificaciones/leer-todas`,
      {
        method: 'POST',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al marcar todas como leídas');
    }
  }

  async eliminarNotificacion(id: string): Promise<void> {
    const response = await fetch(
      `${API_URL}/notificaciones/${id}`,
      {
        method: 'DELETE',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al eliminar notificación');
    }
  }

  async getEstadisticas(): Promise<{ data: EstadisticasNotificaciones }> {
    const response = await fetch(
      `${API_URL}/notificaciones/estadisticas`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener estadísticas');
    }

    return response.json();
  }

  async getConfiguracion(): Promise<{ data: ConfigNotificacion[] }> {
    const response = await fetch(
      `${API_URL}/notificaciones/configuracion`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener configuración');
    }

    return response.json();
  }

  async actualizarConfiguracion(configuracion: ConfigNotificacion[]): Promise<{ data: ConfigNotificacion[] }> {
    const response = await fetch(
      `${API_URL}/notificaciones/configuracion`,
      {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(configuracion),
      }
    );

    if (!response.ok) {
      throw new Error('Error al actualizar configuración');
    }

    return response.json();
  }
}

export const notificacionesService = new NotificacionesService();
