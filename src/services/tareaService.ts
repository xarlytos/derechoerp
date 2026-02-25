const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// Types
export type PrioridadTarea = 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE';
export type EstadoTarea = 'PENDIENTE' | 'EN_PROGRESO' | 'COMPLETADA' | 'CANCELADA' | 'VENCIDA';

export interface ComentarioTarea {
  id: string;
  contenido: string;
  autorId: string;
  autor: {
    id: string;
    nombre: string;
    apellido1: string;
  };
  createdAt: string;
}

export interface Tarea {
  id: string;
  titulo: string;
  descripcion?: string;
  prioridad: PrioridadTarea;
  estado: EstadoTarea;
  fechaVencimiento?: string;
  completadaEn?: string;
  tags: string[];
  expedienteId?: string;
  expediente?: {
    id: string;
    numeroExpediente: string;
    cliente?: {
      id: string;
      nombre: string;
    };
  };
  asignadoAId: string;
  asignadoA: {
    id: string;
    nombre: string;
    apellido1: string;
  };
  creadoPorId: string;
  creadoPor: {
    id: string;
    nombre: string;
    apellido1: string;
  };
  comentarios?: ComentarioTarea[];
  _count?: {
    comentarios: number;
  };
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTareaData {
  titulo: string;
  descripcion?: string;
  prioridad?: PrioridadTarea;
  estado?: EstadoTarea;
  fechaVencimiento?: string;
  tags?: string[];
  expedienteId?: string;
  asignadoAId?: string;
}

export interface UpdateTareaData {
  titulo?: string;
  descripcion?: string;
  prioridad?: PrioridadTarea;
  estado?: EstadoTarea;
  fechaVencimiento?: string;
  tags?: string[];
  expedienteId?: string;
  asignadoAId?: string;
}

export interface QueryTareasParams {
  page?: number;
  limit?: number;
  estado?: EstadoTarea;
  prioridad?: PrioridadTarea;
  asignado_a?: string;
  expediente_id?: string;
  search?: string;
}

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

// Helper function for API calls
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

class TareaService {
  // Listar tareas
  async listarTareas(params: QueryTareasParams = {}): Promise<PaginatedResponse<Tarea>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.estado) queryParams.append('estado', params.estado);
    if (params.prioridad) queryParams.append('prioridad', params.prioridad);
    if (params.asignado_a) queryParams.append('asignado_a', params.asignado_a);
    if (params.expediente_id) queryParams.append('expediente_id', params.expediente_id);
    if (params.search) queryParams.append('search', params.search);

    return apiCall<PaginatedResponse<Tarea>>(`/tareas?${queryParams.toString()}`);
  }

  // Obtener una tarea
  async obtenerTarea(id: string): Promise<Tarea> {
    const response = await apiCall<{ success: boolean; data: Tarea }>(`/tareas/${id}`);
    return response.data;
  }

  // Crear tarea
  async crearTarea(data: CreateTareaData): Promise<Tarea> {
    const response = await apiCall<{ success: boolean; data: Tarea }>('/tareas', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  // Actualizar tarea
  async actualizarTarea(id: string, data: UpdateTareaData): Promise<Tarea> {
    const response = await apiCall<{ success: boolean; data: Tarea }>(`/tareas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  // Eliminar tarea
  async eliminarTarea(id: string): Promise<void> {
    await apiCall<{ success: boolean; data: { message: string } }>(`/tareas/${id}`, {
      method: 'DELETE',
    });
  }

  // Completar tarea
  async completarTarea(id: string): Promise<Tarea> {
    const response = await apiCall<{ success: boolean; data: Tarea }>(`/tareas/${id}/completar`, {
      method: 'POST',
    });
    return response.data;
  }

  // Agregar comentario
  async agregarComentario(tareaId: string, contenido: string): Promise<ComentarioTarea> {
    const response = await apiCall<{ success: boolean; data: ComentarioTarea }>(`/tareas/${tareaId}/comentarios`, {
      method: 'POST',
      body: JSON.stringify({ contenido }),
    });
    return response.data;
  }

  // Estadísticas de tareas
  async getEstadisticas(): Promise<{
    total: number;
    pendientes: number;
    enProgreso: number;
    completadas: number;
    vencidas: number;
  }> {
    // Obtener todas las tareas y calcular estadísticas
    const response = await this.listarTareas({ limit: 1000 });
    const tareas = response.data;

    return {
      total: tareas.length,
      pendientes: tareas.filter(t => t.estado === 'PENDIENTE').length,
      enProgreso: tareas.filter(t => t.estado === 'EN_PROGRESO').length,
      completadas: tareas.filter(t => t.estado === 'COMPLETADA').length,
      vencidas: tareas.filter(t => t.estado === 'VENCIDA').length,
    };
  }
}

export const tareaService = new TareaService();
