const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

export type TipoConversacion = 'individual' | 'grupo';
export type TipoMensaje = 'texto' | 'archivo' | 'sistema';

export interface Usuario {
  id: string;
  nombre: string;
  apellidos?: string;
  email?: string;
  avatar?: string;
  role?: string;
}

export interface Participante {
  id: string;
  userId: string;
  leido: boolean;
  fechaLectura?: string;
  archivado: boolean;
  silenciado: boolean;
  usuario: Usuario;
}

export interface Reaccion {
  id: string;
  tipo: string;
  usuarioId: string;
  createdAt: string;
  usuario: {
    id: string;
    nombre: string;
    apellidos?: string;
  };
}

export interface Mensaje {
  id: string;
  contenido: string;
  tipo: TipoMensaje;
  adjuntos: string[];
  createdAt: string;
  updatedAt: string;
  autorId: string;
  conversacionId: string;
  autor: Usuario;
  reacciones: Reaccion[];
}

export interface Conversacion {
  id: string;
  tipo: TipoConversacion;
  titulo?: string;
  createdAt: string;
  updatedAt: string;
  relacionExpedienteId?: string;
  participantes: Participante[];
  mensajes?: Mensaje[];
  _count: {
    mensajes: number;
  };
  noLeidos?: number;
  miParticipacion?: Participante;
}

export interface CreateConversacionData {
  tipo: TipoConversacion;
  titulo?: string;
  participantes: string[];
  relacionExpedienteId?: string;
}

export interface CreateMensajeData {
  contenido: string;
  adjuntos?: string[];
  tipo?: TipoMensaje;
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

export interface ContadoresMensajes {
  total: number;
  noLeidos: number;
  archivados: number;
}

class MensajesService {
  private getHeaders(): HeadersInit {
    const token = authService.getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
    };
  }

  // Conversaciones
  async getConversaciones(params?: {
    page?: number;
    limit?: number;
    tipo?: string;
    search?: string;
    soloNoLeidos?: boolean;
    archivadas?: boolean;
  }): Promise<PaginatedResponse<Conversacion>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.tipo) queryParams.append('tipo', params.tipo);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.soloNoLeidos) queryParams.append('soloNoLeidos', 'true');
    if (params?.archivadas) queryParams.append('archivadas', 'true');

    const response = await fetch(
      `${API_URL}/mensajes/conversaciones?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener conversaciones');
    }

    return response.json();
  }

  async getConversacionById(id: string): Promise<{ data: Conversacion }> {
    const response = await fetch(
      `${API_URL}/mensajes/conversaciones/${id}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener conversación');
    }

    return response.json();
  }

  async createConversacion(data: CreateConversacionData): Promise<{ data: Conversacion }> {
    const response = await fetch(
      `${API_URL}/mensajes/conversaciones`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al crear conversación');
    }

    return response.json();
  }

  async marcarComoLeida(conversacionId: string): Promise<void> {
    const response = await fetch(
      `${API_URL}/mensajes/conversaciones/${conversacionId}/leer`,
      {
        method: 'POST',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al marcar conversación como leída');
    }
  }

  async archivarConversacion(conversacionId: string, archivar: boolean): Promise<void> {
    const response = await fetch(
      `${API_URL}/mensajes/conversaciones/${conversacionId}/archivar`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ archivar }),
      }
    );

    if (!response.ok) {
      throw new Error('Error al archivar conversación');
    }
  }

  async silenciarConversacion(conversacionId: string, silenciar: boolean): Promise<void> {
    const response = await fetch(
      `${API_URL}/mensajes/conversaciones/${conversacionId}/silenciar`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ silenciar }),
      }
    );

    if (!response.ok) {
      throw new Error('Error al silenciar conversación');
    }
  }

  // Mensajes
  async getMensajes(conversacionId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Mensaje>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await fetch(
      `${API_URL}/mensajes/conversaciones/${conversacionId}/mensajes?${queryParams}`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener mensajes');
    }

    return response.json();
  }

  async enviarMensaje(conversacionId: string, data: CreateMensajeData): Promise<{ data: Mensaje }> {
    const response = await fetch(
      `${API_URL}/mensajes/conversaciones/${conversacionId}/mensajes`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error('Error al enviar mensaje');
    }

    return response.json();
  }

  // Reacciones
  async agregarReaccion(mensajeId: string, tipo: string): Promise<{ data: Reaccion }> {
    const response = await fetch(
      `${API_URL}/mensajes/mensajes/${mensajeId}/reacciones`,
      {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ tipo }),
      }
    );

    if (!response.ok) {
      throw new Error('Error al agregar reacción');
    }

    return response.json();
  }

  async eliminarReaccion(reaccionId: string): Promise<void> {
    const response = await fetch(
      `${API_URL}/mensajes/reacciones/${reaccionId}`,
      {
        method: 'DELETE',
        headers: this.getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error('Error al eliminar reacción');
    }
  }

  // Contadores
  async getContadores(): Promise<{ data: ContadoresMensajes }> {
    const response = await fetch(
      `${API_URL}/mensajes/contadores`,
      { headers: this.getHeaders() }
    );

    if (!response.ok) {
      throw new Error('Error al obtener contadores');
    }

    return response.json();
  }
}

export const mensajesService = new MensajesService();
