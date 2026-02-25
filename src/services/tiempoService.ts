const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// Types
export type TipoRegistroTiempo = 
  | 'TRABAJO_LEGAL' 
  | 'REUNION_CLIENTE' 
  | 'INVESTIGACION' 
  | 'DOCUMENTACION' 
  | 'ADMINISTRATIVO' 
  | 'INTERNO' 
  | 'OTRO';

export type EstadoRegistroTiempo = 'pendiente' | 'aprobado' | 'rechazado';

export interface RegistroTiempo {
  id: string;
  descripcion: string;
  fecha: string;
  horas: number;
  tarifa?: number;
  facturable: boolean;
  tipo: TipoRegistroTiempo;
  estado: EstadoRegistroTiempo;
  expedienteId?: string;
  expediente?: {
    id: string;
    numeroExpediente: string;
    cliente?: {
      id: string;
      nombre: string;
    };
  };
  usuarioId: string;
  usuario: {
    id: string;
    nombre: string;
    apellido1: string;
  };
  aprobadoPorId?: string;
  aprobadoPor?: {
    id: string;
    nombre: string;
    apellido1: string;
  };
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRegistroTiempoData {
  descripcion: string;
  fecha: string;
  horas: number;
  tarifa?: number;
  facturable?: boolean;
  tipo?: TipoRegistroTiempo;
  expedienteId?: string;
}

export interface UpdateRegistroTiempoData {
  descripcion?: string;
  fecha?: string;
  horas?: number;
  tarifa?: number;
  facturable?: boolean;
  tipo?: TipoRegistroTiempo;
  expedienteId?: string;
}

export interface QueryRegistrosTiempoParams {
  page?: number;
  limit?: number;
  usuario_id?: string;
  expediente_id?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  estado?: EstadoRegistroTiempo;
  facturable?: boolean;
}

export interface ResumenTiempo {
  totalHoras: number;
  totalHorasFacturables: number;
  registrosPorTipo: Array<{
    tipo: TipoRegistroTiempo;
    _sum: { horas: number };
    _count: { id: number };
  }>;
  registrosPorDia: Array<{
    fecha: string;
    horas: number;
  }>;
}

export interface ResumenAbogado {
  abogadoId: string;
  totalHoras: number;
  totalHorasFacturables: number;
  porExpediente: Array<{
    expedienteId: string | null;
    expediente: {
      id: string;
      numeroExpediente: string;
      cliente: { nombre: string };
    } | null;
    horas: number;
  }>;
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

class TiempoService {
  // Listar registros de tiempo
  async listarRegistros(params: QueryRegistrosTiempoParams = {}): Promise<PaginatedResponse<RegistroTiempo>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.usuario_id) queryParams.append('usuario_id', params.usuario_id);
    if (params.expediente_id) queryParams.append('expediente_id', params.expediente_id);
    if (params.fecha_desde) queryParams.append('fecha_desde', params.fecha_desde);
    if (params.fecha_hasta) queryParams.append('fecha_hasta', params.fecha_hasta);
    if (params.estado) queryParams.append('estado', params.estado);
    if (params.facturable !== undefined) queryParams.append('facturable', params.facturable.toString());

    return apiCall<PaginatedResponse<RegistroTiempo>>(`/tiempo?${queryParams.toString()}`);
  }

  // Obtener un registro
  async obtenerRegistro(id: string): Promise<RegistroTiempo> {
    const response = await apiCall<{ success: boolean; data: RegistroTiempo }>(`/tiempo/${id}`);
    return response.data;
  }

  // Crear registro
  async crearRegistro(data: CreateRegistroTiempoData): Promise<RegistroTiempo> {
    const response = await apiCall<{ success: boolean; data: RegistroTiempo }>('/tiempo', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  // Actualizar registro
  async actualizarRegistro(id: string, data: UpdateRegistroTiempoData): Promise<RegistroTiempo> {
    const response = await apiCall<{ success: boolean; data: RegistroTiempo }>(`/tiempo/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  // Eliminar registro
  async eliminarRegistro(id: string): Promise<void> {
    await apiCall<{ success: boolean; data: { message: string } }>(`/tiempo/${id}`, {
      method: 'DELETE',
    });
  }

  // Aprobar registro
  async aprobarRegistro(id: string): Promise<RegistroTiempo> {
    const response = await apiCall<{ success: boolean; data: RegistroTiempo }>(`/tiempo/${id}/aprobar`, {
      method: 'POST',
    });
    return response.data;
  }

  // Obtener resumen general
  async getResumen(params: { fecha_desde?: string; fecha_hasta?: string; usuario_id?: string } = {}): Promise<ResumenTiempo> {
    const queryParams = new URLSearchParams();
    if (params.fecha_desde) queryParams.append('fecha_desde', params.fecha_desde);
    if (params.fecha_hasta) queryParams.append('fecha_hasta', params.fecha_hasta);
    if (params.usuario_id) queryParams.append('usuario_id', params.usuario_id);

    const response = await apiCall<{ success: boolean; data: ResumenTiempo }>(`/tiempo/resumen/general?${queryParams.toString()}`);
    return response.data;
  }

  // Obtener resumen por abogado
  async getResumenAbogado(abogadoId: string, params: { fecha_desde?: string; fecha_hasta?: string } = {}): Promise<ResumenAbogado> {
    const queryParams = new URLSearchParams();
    if (params.fecha_desde) queryParams.append('fecha_desde', params.fecha_desde);
    if (params.fecha_hasta) queryParams.append('fecha_hasta', params.fecha_hasta);

    const response = await apiCall<{ success: boolean; data: ResumenAbogado }>(`/tiempo/resumen/abogado/${abogadoId}?${queryParams.toString()}`);
    return response.data;
  }

  // Obtener estadísticas para el dashboard
  async getEstadisticasDashboard(): Promise<{
    hoy: number;
    semana: number;
    mes: number;
    pendientes: number;
  }> {
    const hoy = new Date();
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    const [resumenHoy, resumenSemana, resumenMes, registrosPendientes] = await Promise.all([
      this.getResumen({
        fecha_desde: hoy.toISOString().split('T')[0],
        fecha_hasta: hoy.toISOString().split('T')[0],
      }),
      this.getResumen({
        fecha_desde: inicioSemana.toISOString().split('T')[0],
        fecha_hasta: hoy.toISOString().split('T')[0],
      }),
      this.getResumen({
        fecha_desde: inicioMes.toISOString().split('T')[0],
        fecha_hasta: hoy.toISOString().split('T')[0],
      }),
      this.listarRegistros({ estado: 'pendiente', limit: 100 }),
    ]);

    return {
      hoy: resumenHoy.totalHoras,
      semana: resumenSemana.totalHoras,
      mes: resumenMes.totalHoras,
      pendientes: registrosPendientes.meta.total,
    };
  }

  // Iniciar timer (crea registro temporal)
  async iniciarTimer(expedienteId?: string, descripcion?: string): Promise<{ timerId: string; startTime: string }> {
    // Guardar en localStorage para persistencia
    const timerId = `timer_${Date.now()}`;
    const startTime = new Date().toISOString();
    
    localStorage.setItem('activeTimer', JSON.stringify({
      timerId,
      startTime,
      expedienteId,
      descripcion,
    }));

    return { timerId, startTime };
  }

  // Detener timer y crear registro
  async detenerTimer(descripcion: string, tipo: TipoRegistroTiempo = 'TRABAJO_LEGAL', facturable: boolean = true, tarifa?: number): Promise<RegistroTiempo> {
    const timerData = localStorage.getItem('activeTimer');
    if (!timerData) {
      throw new Error('No active timer found');
    }

    const { startTime, expedienteId } = JSON.parse(timerData);
    const endTime = new Date();
    const start = new Date(startTime);
    const horas = Math.round((endTime.getTime() - start.getTime()) / (1000 * 60 * 60) * 100) / 100;

    // Crear el registro
    const registro = await this.crearRegistro({
      descripcion,
      fecha: start.toISOString().split('T')[0],
      horas,
      tipo,
      facturable,
      tarifa,
      expedienteId,
    });

    // Limpiar timer
    localStorage.removeItem('activeTimer');

    return registro;
  }

  // Obtener timer activo
  getTimerActivo(): { timerId: string; startTime: string; expedienteId?: string; descripcion?: string } | null {
    const timerData = localStorage.getItem('activeTimer');
    if (!timerData) return null;
    return JSON.parse(timerData);
  }
}

export const tiempoService = new TiempoService();
