/**
 * Servicio de IA Legal
 * 
 * Maneja chat con IA, generación de escritos, búsqueda semántica
 * y análisis de contratos.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// Tipos
export interface MensajeChat {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
  conversationId?: string;
}

export interface Conversacion {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  mensajes: MensajeChat[];
}

export interface BusquedaSemanticaResultado {
  id: string;
  tipo: 'jurisprudencia' | 'legislacion' | 'doctrina' | 'resoluciones';
  titulo: string;
  referencia: string;
  contenido: string;
  relevancia: number;
  fuente: string;
  fecha: string;
  url?: string;
}

export interface EscritoGenerado {
  id: string;
  tipo: string;
  titulo: string;
  contenido: string;
  createdAt: Date;
  datosCaso: Record<string, string>;
}

export interface AnalisisContrato {
  id: string;
  documentoId: string;
  nombreDocumento: string;
  resumen: string;
  clausulasRiesgo: Array<{
    articulo: string;
    descripcion: string;
    nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'critico';
    recomendacion: string;
  }>;
  clausulasFavorables: Array<{
    articulo: string;
    descripcion: string;
    beneficio: string;
  }>;
  entidadesDetectadas: {
    fechas: string[];
    montos: string[];
    personas: string[];
    conceptosLegales: string[];
  };
  puntajeRiesgo: number;
  nivelRiesgo: 'bajo' | 'medio' | 'alto' | 'critico';
  createdAt: Date;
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

class IAService {
  // ==================== CHAT ====================
  
  // Enviar mensaje al chat IA
  async enviarMensaje(mensaje: string, conversationId?: string): Promise<{
    mensaje: MensajeChat;
    conversationId: string;
  }> {
    const response = await apiCall<{ success: boolean; data: { mensaje: MensajeChat; conversationId: string } }>('/ia/chat', {
      method: 'POST',
      body: JSON.stringify({ mensaje, conversationId }),
    });
    return response.data;
  }

  // Obtener historial de conversaciones
  async obtenerConversaciones(): Promise<Conversacion[]> {
    const response = await apiCall<{ success: boolean; data: Conversacion[] }>('/ia/chat/conversations');
    return response.data;
  }

  // Obtener una conversación específica
  async obtenerConversacion(id: string): Promise<Conversacion> {
    const response = await apiCall<{ success: boolean; data: Conversacion }>(`/ia/chat/conversations/${id}`);
    return response.data;
  }

  // Crear nueva conversación
  async crearConversacion(titulo?: string): Promise<Conversacion> {
    const response = await apiCall<{ success: boolean; data: Conversacion }>('/ia/chat/conversations', {
      method: 'POST',
      body: JSON.stringify({ titulo: titulo || 'Nueva conversación' }),
    });
    return response.data;
  }

  // Eliminar conversación
  async eliminarConversacion(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/ia/chat/conversations/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== BÚSQUEDA SEMÁNTICA ====================
  
  // Buscar con IA
  async busquedaSemantica(query: string, filtros?: {
    tipo?: string;
    ano?: string;
    tribunal?: string;
    limit?: number;
  }): Promise<BusquedaSemanticaResultado[]> {
    const queryParams = new URLSearchParams();
    queryParams.append('q', query);
    if (filtros?.tipo) queryParams.append('tipo', filtros.tipo);
    if (filtros?.ano) queryParams.append('ano', filtros.ano);
    if (filtros?.tribunal) queryParams.append('tribunal', filtros.tribunal);
    if (filtros?.limit) queryParams.append('limit', filtros.limit.toString());

    const response = await apiCall<{ success: boolean; data: BusquedaSemanticaResultado[] }>(`/ia/busqueda?${queryParams.toString()}`);
    return response.data;
  }

  // Obtener búsquedas recientes
  async obtenerBusquedasRecientes(): Promise<string[]> {
    const response = await apiCall<{ success: boolean; data: string[] }>('/ia/busqueda/recientes');
    return response.data;
  }

  // ==================== GENERADOR DE ESCRITOS ====================
  
  // Generar escrito con IA
  async generarEscrito(tipo: string, datos: Record<string, string>): Promise<EscritoGenerado> {
    const response = await apiCall<{ success: boolean; data: EscritoGenerado }>('/ia/escritos/generar', {
      method: 'POST',
      body: JSON.stringify({ tipo, datos }),
    });
    return response.data;
  }

  // Guardar escrito
  async guardarEscrito(escrito: EscritoGenerado): Promise<void> {
    await apiCall<{ success: boolean }>('/ia/escritos', {
      method: 'POST',
      body: JSON.stringify(escrito),
    });
  }

  // Obtener escritos guardados
  async obtenerEscritosGuardados(): Promise<EscritoGenerado[]> {
    const response = await apiCall<{ success: boolean; data: EscritoGenerado[] }>('/ia/escritos');
    return response.data;
  }

  // Eliminar escrito
  async eliminarEscrito(id: string): Promise<void> {
    await apiCall<{ success: boolean }>(`/ia/escritos/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== ANÁLISIS DE CONTRATOS ====================
  
  // Subir y analizar contrato
  async analizarContrato(documentoId: string, nombreDocumento: string): Promise<AnalisisContrato> {
    const response = await apiCall<{ success: boolean; data: AnalisisContrato }>('/ia/contratos/analizar', {
      method: 'POST',
      body: JSON.stringify({ documentoId, nombreDocumento }),
    });
    return response.data;
  }

  // Obtener análisis de contrato
  async obtenerAnalisisContrato(id: string): Promise<AnalisisContrato> {
    const response = await apiCall<{ success: boolean; data: AnalisisContrato }>(`/ia/contratos/${id}`);
    return response.data;
  }

  // Listar análisis de contratos
  async listarAnalisisContratos(): Promise<AnalisisContrato[]> {
    const response = await apiCall<{ success: boolean; data: AnalisisContrato[] }>('/ia/contratos');
    return response.data;
  }
}

export const iaService = new IAService();
export default iaService;
