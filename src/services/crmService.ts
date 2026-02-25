const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';
import type {
  Lead,
  ActividadCRM,
  TipoActividad,
  EtapaPipeline,
  CRMEstadisticas,
  RecordatorioCRM,
  ConversionResult,
  FuenteCaptacion,
  PrioridadLead,
} from '@/types/crm';

// Interfaces extendidas para el backend
export interface LeadBackend {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  empresa?: string;
  fuente: FuenteCaptacion;
  estado: 'NUEVO' | 'CONTACTADO' | 'CALIFICADO' | 'CONVERTIDO' | 'DESCARTADO';
  valorEstimado: number;
  probabilidad: number;
  prioridad: PrioridadLead;
  tipoServicio: string;
  notas?: string;
  createdAt: string;
  updatedAt: string;
  cliente?: {
    id: string;
    nombre: string;
  } | null;
  oportunidades?: OportunidadBackend[];
}

export interface OportunidadBackend {
  id: string;
  titulo: string;
  leadId: string;
  estado: 'EN_PROCESO' | 'GANADA' | 'PERDIDA' | 'PAUSADA';
  etapa: 'PROSPECTO' | 'CALIFICACION' | 'PROPUESTA' | 'NEGOCIACION' | 'CIERRE';
  probabilidad: number;
  importe: number;
  descripcion?: string;
  fechaCierreEstimada?: string;
  usuarioId: string;
  createdAt: string;
  updatedAt: string;
  lead?: {
    id: string;
    nombre: string;
    empresa?: string;
  };
  usuario?: {
    id: string;
    nombre: string;
    apellido1?: string;
  };
  _count?: {
    actividades: number;
    notas: number;
  };
}

export interface ActividadBackend {
  id: string;
  tipo: 'LLAMADA' | 'EMAIL' | 'REUNION' | 'NOTA' | 'TAREA';
  descripcion: string;
  fecha: string;
  resultado?: string;
  completada: boolean;
  oportunidadId: string;
  usuarioId: string;
  createdAt: string;
  updatedAt: string;
  oportunidad?: {
    id: string;
    titulo: string;
    etapa: string;
  };
  usuario?: {
    id: string;
    nombre: string;
    apellido1?: string;
  };
}

export interface CreateLeadData {
  nombre: string;
  email: string;
  telefono?: string;
  empresa?: string;
  fuente: FuenteCaptacion;
  valorEstimado?: number;
  probabilidad?: number;
  prioridad?: PrioridadLead;
  tipoServicio?: string;
  notas?: string;
}

export interface UpdateLeadData {
  nombre?: string;
  email?: string;
  telefono?: string;
  empresa?: string;
  fuente?: FuenteCaptacion;
  estado?: 'NUEVO' | 'CONTACTADO' | 'CALIFICADO' | 'CONVERTIDO' | 'DESCARTADO';
  valorEstimado?: number;
  probabilidad?: number;
  prioridad?: PrioridadLead;
  tipoServicio?: string;
  notas?: string;
}

export interface CreateOportunidadData {
  titulo: string;
  leadId?: string;
  estado?: 'EN_PROCESO' | 'GANADA' | 'PERDIDA' | 'PAUSADA';
  etapa?: 'PROSPECTO' | 'CALIFICACION' | 'PROPUESTA' | 'NEGOCIACION' | 'CIERRE';
  probabilidad?: number;
  importe?: number;
  descripcion?: string;
  fechaCierreEstimada?: string;
  usuarioId?: string;
}

export interface UpdateOportunidadData {
  titulo?: string;
  estado?: 'EN_PROCESO' | 'GANADA' | 'PERDIDA' | 'PAUSADA';
  etapa?: 'PROSPECTO' | 'CALIFICACION' | 'PROPUESTA' | 'NEGOCIACION' | 'CIERRE';
  probabilidad?: number;
  importe?: number;
  descripcion?: string;
  fechaCierreEstimada?: string;
}

export interface CreateActividadData {
  tipo: 'LLAMADA' | 'EMAIL' | 'REUNION' | 'NOTA' | 'TAREA';
  descripcion: string;
  fecha: string;
  resultado?: string;
  completada?: boolean;
  oportunidadId: string;
  usuarioId?: string;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  estado?: string;
  etapa?: string;
  usuarioId?: string;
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

// Mapeo de estados del backend a etapas del frontend
const mapEstadoToEtapa = (estado: string): EtapaPipeline => {
  const mapping: Record<string, EtapaPipeline> = {
    'NUEVO': 'nuevo',
    'CONTACTADO': 'contactado',
    'CALIFICADO': 'reunion',
    'CONVERTIDO': 'ganado',
    'DESCARTADO': 'perdido',
  };
  return mapping[estado] || 'nuevo';
};

const mapEtapaToEstado = (etapa: EtapaPipeline): string => {
  const mapping: Record<EtapaPipeline, string> = {
    'nuevo': 'NUEVO',
    'contactado': 'CONTACTADO',
    'reunion': 'CALIFICADO',
    'propuesta': 'CALIFICADO',
    'negociacion': 'CALIFICADO',
    'ganado': 'CONVERTIDO',
    'perdido': 'DESCARTADO',
  };
  return mapping[etapa];
};

const mapTipoActividad = (tipo: TipoActividad): string => {
  const mapping: Record<TipoActividad, string> = {
    'llamada': 'LLAMADA',
    'email': 'EMAIL',
    'reunion': 'REUNION',
    'nota': 'NOTA',
    'tarea': 'TAREA',
  };
  return mapping[tipo];
};

const mapBackendTipoToFrontend = (tipo: string): TipoActividad => {
  const mapping: Record<string, TipoActividad> = {
    'LLAMADA': 'llamada',
    'EMAIL': 'email',
    'REUNION': 'reunion',
    'NOTA': 'nota',
    'TAREA': 'tarea',
  };
  return mapping[tipo] || 'nota';
};

// Transformar Lead del backend al formato del frontend
const transformLeadBackend = (lead: LeadBackend): Lead => {
  const abogadoAsignado = lead.oportunidades && lead.oportunidades.length > 0
    ? `${lead.oportunidades[0].usuario?.nombre || ''} ${lead.oportunidades[0].usuario?.apellido1 || ''}`.trim()
    : 'Sin asignar';

  return {
    id: lead.id,
    nombre: lead.nombre,
    email: lead.email,
    telefono: lead.telefono || '',
    empresa: lead.empresa,
    fuente: lead.fuente,
    etapa: mapEstadoToEtapa(lead.estado),
    valorEstimado: lead.valorEstimado,
    probabilidad: lead.probabilidad,
    prioridad: lead.prioridad,
    abogadoAsignado,
    tipoServicio: lead.tipoServicio || 'General',
    notas: lead.notas || '',
    fechaCreacion: lead.createdAt.split('T')[0],
    fechaUltimoContacto: lead.updatedAt.split('T')[0],
    diasEnEtapa: 0, // Se calculará en el frontend
    actividades: [], // Las actividades se cargan por separado
  };
};

// Transformar Actividad del backend al formato del frontend
const transformActividadBackend = (act: ActividadBackend): ActividadCRM => ({
  id: act.id,
  leadId: act.oportunidadId,
  tipo: mapBackendTipoToFrontend(act.tipo),
  descripcion: act.descripcion,
  fecha: act.fecha.split('T')[0],
  resultado: act.resultado,
  proximaAccion: act.completada ? undefined : 'Pendiente',
});

class CRMService {
  // ============ LEADS ============

  async getLeads(params: QueryParams = {}): Promise<Lead[]> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.sort) queryParams.append('sort', params.sort);
    if (params.order) queryParams.append('order', params.order);
    if (params.estado) queryParams.append('estado', params.estado);

    const queryString = queryParams.toString();
    const response = await apiCall<PaginatedResponse<LeadBackend>>(`/crm/leads${queryString ? `?${queryString}` : ''}`);
    return response.data.map(transformLeadBackend);
  }

  async getLeadById(id: string): Promise<Lead | undefined> {
    try {
      const response = await apiCall<{ success: boolean; data: LeadBackend }>(`/crm/leads/${id}`);
      return transformLeadBackend(response.data);
    } catch {
      return undefined;
    }
  }

  async createLead(data: CreateLeadData): Promise<Lead> {
    const response = await apiCall<{ success: boolean; data: LeadBackend }>('/crm/leads', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return transformLeadBackend(response.data);
  }

  async updateLead(id: string, data: UpdateLeadData): Promise<Lead> {
    const response = await apiCall<{ success: boolean; data: LeadBackend }>(`/crm/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return transformLeadBackend(response.data);
  }

  async updateLeadEtapa(leadId: string, etapa: EtapaPipeline): Promise<Lead | undefined> {
    const estado = mapEtapaToEstado(etapa);
    return this.updateLead(leadId, { estado });
  }

  async deleteLead(id: string): Promise<boolean> {
    try {
      await apiCall<{ success: boolean }>(`/crm/leads/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch {
      return false;
    }
  }

  // ============ OPORTUNIDADES ============

  async getOportunidades(params: QueryParams = {}): Promise<OportunidadBackend[]> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.estado) queryParams.append('estado', params.estado);
    if (params.etapa) queryParams.append('etapa', params.etapa);
    if (params.usuarioId) queryParams.append('usuarioId', params.usuarioId);

    const queryString = queryParams.toString();
    const response = await apiCall<PaginatedResponse<OportunidadBackend>>(`/crm/oportunidades${queryString ? `?${queryString}` : ''}`);
    return response.data;
  }

  async getOportunidadById(id: string): Promise<OportunidadBackend | undefined> {
    try {
      const response = await apiCall<{ success: boolean; data: OportunidadBackend }>(`/crm/oportunidades/${id}`);
      return response.data;
    } catch {
      return undefined;
    }
  }

  async createOportunidad(data: CreateOportunidadData): Promise<OportunidadBackend> {
    const response = await apiCall<{ success: boolean; data: OportunidadBackend }>('/crm/oportunidades', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async updateOportunidad(id: string, data: UpdateOportunidadData): Promise<OportunidadBackend> {
    const response = await apiCall<{ success: boolean; data: OportunidadBackend }>(`/crm/oportunidades/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async deleteOportunidad(id: string): Promise<boolean> {
    try {
      await apiCall<{ success: boolean }>(`/crm/oportunidades/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch {
      return false;
    }
  }

  // ============ PIPELINE ============

  async getPipeline(usuarioId?: string): Promise<{ pipeline: Record<string, OportunidadBackend[]>; totales: any }> {
    const queryParams = new URLSearchParams();
    if (usuarioId) queryParams.append('usuarioId', usuarioId);

    const queryString = queryParams.toString();
    const response = await apiCall<{ success: boolean; data: { pipeline: Record<string, OportunidadBackend[]>; totales: any } }>(
      `/crm/pipeline${queryString ? `?${queryString}` : ''}`
    );
    return response.data;
  }

  // ============ ACTIVIDADES ============

  async getActividades(params: { oportunidadId?: string; usuarioId?: string; completada?: boolean } = {}): Promise<ActividadBackend[]> {
    const queryParams = new URLSearchParams();
    if (params.oportunidadId) queryParams.append('oportunidadId', params.oportunidadId);
    if (params.usuarioId) queryParams.append('usuarioId', params.usuarioId);
    if (params.completada !== undefined) queryParams.append('completada', params.completada.toString());

    const queryString = queryParams.toString();
    const response = await apiCall<PaginatedResponse<ActividadBackend>>(`/crm/actividades${queryString ? `?${queryString}` : ''}`);
    return response.data;
  }

  async createActividad(data: CreateActividadData): Promise<ActividadBackend> {
    const response = await apiCall<{ success: boolean; data: ActividadBackend }>('/crm/actividades', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async updateActividad(id: string, data: Partial<CreateActividadData>): Promise<ActividadBackend> {
    const response = await apiCall<{ success: boolean; data: ActividadBackend }>(`/crm/actividades/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  }

  async deleteActividad(id: string): Promise<boolean> {
    try {
      await apiCall<{ success: boolean }>(`/crm/actividades/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch {
      return false;
    }
  }

  // Método legacy para compatibilidad
  async addActividad(
    leadId: string,
    tipo: TipoActividad,
    descripcion: string,
    resultado?: string,
    proximaAccion?: string
  ): Promise<ActividadCRM | undefined> {
    // Buscar oportunidad asociada al lead
    const oportunidades = await this.getOportunidades({ search: leadId });
    const oportunidad = oportunidades.find(o => o.leadId === leadId);

    if (!oportunidad) {
      throw new Error('No se encontró oportunidad para este lead');
    }

    const actividad = await this.createActividad({
      oportunidadId: oportunidad.id,
      tipo: mapTipoActividad(tipo),
      descripcion,
      fecha: new Date().toISOString(),
      resultado,
      completada: !proximaAccion,
    });

    return transformActividadBackend(actividad);
  }

  // ============ ESTADÍSTICAS Y RECORDATORIOS ============

  async getEstadisticas(): Promise<CRMEstadisticas> {
    const [leads, oportunidades] = await Promise.all([
      this.getLeads({ limit: 1000 }),
      this.getOportunidades({ limit: 1000 }),
    ]);

    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString().split('T')[0];

    const leadsPorFuente: Record<FuenteCaptacion, number> = {
      web: 0, referido: 0, publicidad: 0, colegio: 0, redes_sociales: 0, evento: 0, otro: 0,
    };
    const leadsPorEtapa: Record<EtapaPipeline, number> = {
      nuevo: 0, contactado: 0, reunion: 0, propuesta: 0, negociacion: 0, ganado: 0, perdido: 0,
    };

    leads.forEach(l => {
      leadsPorFuente[l.fuente] = (leadsPorFuente[l.fuente] || 0) + 1;
      leadsPorEtapa[l.etapa] = (leadsPorEtapa[l.etapa] || 0) + 1;
    });

    const ganados = leads.filter(l => l.etapa === 'ganado');
    const cerrados = leads.filter(l => l.etapa === 'ganado' || l.etapa === 'perdido');

    // Calcular valor del pipeline desde oportunidades
    const valorPipeline = oportunidades
      .filter(o => o.estado === 'EN_PROCESO')
      .reduce((sum, o) => sum + o.importe, 0);

    return {
      totalLeads: leads.length,
      leadsEsteMes: leads.filter(l => l.fechaCreacion >= inicioMes).length,
      tasaConversion: cerrados.length > 0 ? Math.round((ganados.length / cerrados.length) * 100) : 0,
      valorPipeline,
      tiempoMedioConversion: 28, // Valor por defecto
      leadsPorFuente,
      leadsPorEtapa,
    };
  }

  async getRecordatorios(): Promise<RecordatorioCRM[]> {
    const leads = await this.getLeads({ limit: 1000 });
    const hoy = new Date();
    const recordatorios: RecordatorioCRM[] = [];

    // Límites de inactividad por etapa
    const limites: Record<EtapaPipeline, number> = {
      nuevo: 3, contactado: 5, reunion: 7, propuesta: 10, negociacion: 14, ganado: 0, perdido: 0,
    };

    leads.forEach(lead => {
      if (lead.etapa === 'ganado' || lead.etapa === 'perdido') return;
      const limite = limites[lead.etapa];
      if (limite === 0) return;

      const ultimoContacto = new Date(lead.fechaUltimoContacto);
      const diasSin = Math.floor((hoy.getTime() - ultimoContacto.getTime()) / (1000 * 60 * 60 * 24));

      if (diasSin >= limite) {
        let nivel: RecordatorioCRM['nivel'] = 'info';
        if (diasSin >= limite * 2) nivel = 'critical';
        else if (diasSin >= Math.floor(limite * 1.5)) nivel = 'warning';

        recordatorios.push({
          id: `REC-${lead.id}`,
          leadId: lead.id,
          leadNombre: lead.nombre,
          etapa: lead.etapa,
          diasSinActividad: diasSin,
          limiteEtapa: limite,
          abogadoAsignado: lead.abogadoAsignado,
          nivel,
        });
      }
    });

    return recordatorios.sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return order[a.nivel] - order[b.nivel];
    });
  }

  // ============ CONVERSIÓN ============

  async convertirACliente(leadId: string, crearExpediente: boolean): Promise<ConversionResult | undefined> {
    const lead = await this.getLeadById(leadId);
    if (!lead) return undefined;

    // Usar el endpoint de convertir del backend
    const response = await apiCall<{ success: boolean; data: OportunidadBackend }>(`/crm/leads/${leadId}/convertir`, {
      method: 'PUT',
      body: JSON.stringify({
        titulo: `Oportunidad - ${lead.nombre}`,
        probabilidad: 10,
        importe: lead.valorEstimado,
      }),
    });

    const result: ConversionResult = {
      clienteId: response.data.leadId,
      nombre: lead.nombre,
    };

    if (crearExpediente) {
      result.expedienteId = `EXP-${Date.now()}`;
    }

    return result;
  }
}

export const crmService = new CRMService();
export default crmService;
