const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';
import type { PaginatedResponse } from './clienteService';

// Interfaces para el Portal del Cliente
export interface PortalExpediente {
  id: string;
  numeroExpediente: string;
  descripcion: string;
  tipo: string;
  estado: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortalFactura {
  id: string;
  numero: string;
  concepto: string;
  importe: number;
  estado: 'PENDIENTE' | 'PAGADA' | 'VENCIDA' | 'ANULADA';
  fechaEmision?: string;
  fechaVencimiento?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortalDocumento {
  id: string;
  nombre: string;
  tipo: string;
  tamano?: number;
  ruta: string;
  mimeType?: string;
  createdAt: string;
  updatedAt: string;
  expedienteId?: string;
  subidoPor: string;
  expediente?: {
    numeroExpediente: string;
    descripcion: string;
  } | null;
}

export interface PortalEvento {
  id: string;
  titulo: string;
  descripcion?: string;
  fechaInicio: string;
  fechaFin?: string;
  tipo: string;
  createdAt: string;
  updatedAt: string;
  expedienteId?: string;
  expediente?: {
    numeroExpediente: string;
    descripcion: string;
  } | null;
  abogado?: string | null;
}

export interface PortalMensaje {
  id: string;
  contenido: string;
  tipo: string;
  adjuntos: string[];
  createdAt: string;
  updatedAt: string;
  conversacionId: string;
  autorId: string;
  autor: {
    nombre: string;
    rol: string;
    avatar: string;
  } | null;
  conversacion?: {
    titulo?: string;
    leido: boolean;
  } | null;
  expediente?: {
    numeroExpediente: string;
    descripcion: string;
  } | null;
}

export interface PortalResumen {
  cliente: {
    id: string;
    nombre: string;
    email?: string;
    telefono?: string;
    clienteDesde: string;
  };
  expedientes: {
    total: number;
    activos: number;
    cerrados: number;
  };
  finanzas: {
    totalFacturado: number;
    totalPagado: number;
    totalPendiente: number;
    totalVencido: number;
    facturasPendientes: number;
    facturasPagadas: number;
  };
  proximasAudiencias: PortalEvento[];
  mensajesNoLeidos: number;
  documentosRecientes: PortalDocumento[];
}

export interface QueryDocumentosParams {
  page?: number;
  limit?: number;
  tipo?: string;
}

export interface QueryEventosParams {
  page?: number;
  limit?: number;
  tipo?: string;
  desde?: string;
  hasta?: string;
}

export interface QueryMensajesParams {
  page?: number;
  limit?: number;
  noLeidos?: boolean;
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

class PortalService {
  // Obtener resumen completo del portal (dashboard)
  async obtenerResumen(clienteId: string): Promise<PortalResumen> {
    const response = await apiCall<{ success: boolean; data: PortalResumen }>(`/clientes/${clienteId}/resumen`);
    return response.data;
  }

  // Obtener expedientes del cliente
  async obtenerExpedientes(clienteId: string, page = 1, limit = 20): Promise<PaginatedResponse<PortalExpediente>> {
    return apiCall<PaginatedResponse<PortalExpediente>>(`/clientes/${clienteId}/expedientes?page=${page}&limit=${limit}`);
  }

  // Obtener facturas del cliente
  async obtenerFacturas(clienteId: string, page = 1, limit = 20): Promise<PaginatedResponse<PortalFactura>> {
    return apiCall<PaginatedResponse<PortalFactura>>(`/clientes/${clienteId}/facturas?page=${page}&limit=${limit}`);
  }

  // Obtener documentos del cliente
  async obtenerDocumentos(
    clienteId: string, 
    params: QueryDocumentosParams = {}
  ): Promise<PaginatedResponse<PortalDocumento>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.tipo) queryParams.append('tipo', params.tipo);

    const queryString = queryParams.toString();
    return apiCall<PaginatedResponse<PortalDocumento>>(`/clientes/${clienteId}/documentos${queryString ? `?${queryString}` : ''}`);
  }

  // Obtener eventos/audiencias del cliente
  async obtenerEventos(
    clienteId: string, 
    params: QueryEventosParams = {}
  ): Promise<PaginatedResponse<PortalEvento>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.tipo) queryParams.append('tipo', params.tipo);
    if (params.desde) queryParams.append('desde', params.desde);
    if (params.hasta) queryParams.append('hasta', params.hasta);

    const queryString = queryParams.toString();
    return apiCall<PaginatedResponse<PortalEvento>>(`/clientes/${clienteId}/eventos${queryString ? `?${queryString}` : ''}`);
  }

  // Obtener mensajes del cliente
  async obtenerMensajes(
    clienteId: string, 
    params: QueryMensajesParams = {}
  ): Promise<PaginatedResponse<PortalMensaje>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.noLeidos) queryParams.append('noLeidos', 'true');

    const queryString = queryParams.toString();
    return apiCall<PaginatedResponse<PortalMensaje>>(`/clientes/${clienteId}/mensajes${queryString ? `?${queryString}` : ''}`);
  }

  // Marcar mensaje como leído (endpoint adicional si se necesita)
  async marcarMensajeLeido(conversacionId: string): Promise<void> {
    // Este endpoint dependerá de la implementación en el backend de comunicaciones
    // Por ahora es un placeholder
    await apiCall<{ success: boolean }>(`/comunicaciones/conversaciones/${conversacionId}/leer`, {
      method: 'POST',
    });
  }
}

export const portalService = new PortalService();
export default portalService;
