/**
 * Servicios API reales para la Biblioteca Legal (M10)
 * 
 * Integración con backend Node.js/Express
 */

import type {
  BoeDocumento,
  BoeSearchResponse,
  BoeDocumentoCompleto,
  CendojDocumento,
  CendojSearchResponse,
  LegislacionBase,
  BusquedaAvanzadaParams,
  BusquedaResponse,
  LegislacionStats,
  EstadoSincronizacion,
} from '@/types/legislacion';

// ============================================
// CONFIGURACIÓN
// ============================================

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

// Helper para obtener el token de autenticación
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Helper para hacer peticiones
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const authHeaders = getAuthHeaders();
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
    throw new Error(error.message || `Error ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

// ============================================
// API BOE
// ============================================

export interface BoeSearchParams {
  query?: string;
  pagina?: number;
  limit?: number;
  fechaDesde?: Date;
  fechaHasta?: Date;
  sincronizar?: boolean;
}

export async function buscarBoe(params: BoeSearchParams): Promise<BoeDocumento[]> {
  const queryParams = new URLSearchParams();
  if (params.query) queryParams.append('q', params.query);
  if (params.pagina) queryParams.append('page', String(params.pagina));
  if (params.limit) queryParams.append('limit', String(params.limit));
  if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde.toISOString().split('T')[0]);
  if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta.toISOString().split('T')[0]);
  if (params.sincronizar) queryParams.append('sincronizar', 'true');
  
  const response = await fetchApi<{ success: boolean; data: any[] }>(`/legislacion/boe/buscar?${queryParams.toString()}`);
  return response.data || [];
}

export async function obtenerDocumentoBoe(id: string): Promise<BoeDocumentoCompleto | null> {
  const response = await fetchApi<{ success: boolean; data: BoeDocumentoCompleto }>(`/legislacion/boe/${id}`);
  return response.data || null;
}

export async function sincronizarBoe(): Promise<{ documentosNuevos: number; ultimaActualizacion: Date }> {
  const response = await fetchApi<{ success: boolean; data: any }>('/legislacion/sincronizar', {
    method: 'POST',
  });
  return {
    documentosNuevos: response.data?.boe || 0,
    ultimaActualizacion: new Date(),
  };
}

// ============================================
// API CENDOJ
// ============================================

export interface CendojSearchParams {
  query?: string;
  pagina?: number;
  limit?: number;
  fechaDesde?: Date;
  fechaHasta?: Date;
  tribunal?: string;
  tipoResolucion?: string;
  sincronizar?: boolean;
}

export async function buscarCendoj(params: CendojSearchParams): Promise<{ results: CendojDocumento[]; total: number; page: number }> {
  const queryParams = new URLSearchParams();
  if (params.query) queryParams.append('q', params.query);
  if (params.pagina) queryParams.append('page', String(params.pagina));
  if (params.limit) queryParams.append('limit', String(params.limit));
  if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde.toISOString().split('T')[0]);
  if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta.toISOString().split('T')[0]);
  if (params.tribunal) queryParams.append('organo', params.tribunal);
  if (params.tipoResolucion) queryParams.append('tipoResolucion', params.tipoResolucion);
  if (params.sincronizar) queryParams.append('sincronizar', 'true');
  
  const response = await fetchApi<{ success: boolean; data: any; meta?: any }>(`/legislacion/cendoj/buscar?${queryParams.toString()}`);
  return {
    results: response.data || [],
    total: response.meta?.total || 0,
    page: response.meta?.page || 1,
  };
}

export async function obtenerDocumentoCendoj(id: string): Promise<CendojDocumento | null> {
  const response = await fetchApi<{ success: boolean; data: CendojDocumento }>(`/legislacion/cendoj/${id}`);
  return response.data || null;
}

export async function sincronizarCendoj(): Promise<{ resolucionesNuevas: number; ultimaActualizacion: Date }> {
  const response = await fetchApi<{ success: boolean; data: any }>('/legislacion/sincronizar', {
    method: 'POST',
  });
  return {
    resolucionesNuevas: response.data?.cendoj || 0,
    ultimaActualizacion: new Date(),
  };
}

// ============================================
// BÚSQUEDA UNIFICADA
// ============================================

export async function busquedaAvanzada(params: BusquedaAvanzadaParams): Promise<BusquedaResponse> {
  // Usar el endpoint de legislación local con filtros
  const queryParams = new URLSearchParams();
  if (params.query) queryParams.append('search', params.query);
  if (params.pagina) queryParams.append('page', String(params.pagina));
  if (params.limit) queryParams.append('limit', String(params.limit));
  if (params.tipo) queryParams.append('tipo', params.tipo.join(','));
  
  const response = await fetchApi<{ success: boolean; data: any[]; meta?: any }>(`/legislacion?${queryParams.toString()}`);
  
  return {
    total: response.meta?.total || 0,
    pagina: response.meta?.page || 1,
    totalPaginas: response.meta?.totalPages || 1,
    tiempoBusqueda: 0,
    resultados: response.data || [],
    facets: {
      tipos: [],
      materias: [],
      organismo: [],
      vigencia: [],
      anios: [],
    },
  };
}

export async function obtenerCodigos(): Promise<LegislacionBase[]> {
  const response = await fetchApi<{ success: boolean; data: any[] }>('/legislacion?tipo=codigo');
  return response.data || [];
}

// ============================================
// ESTADÍSTICAS Y SINCRONIZACIÓN
// ============================================

export async function obtenerEstadisticas(): Promise<LegislacionStats> {
  // Por ahora, devolver estadísticas simuladas basadas en la respuesta
  const boeResponse = await fetchApi<{ success: boolean; data: any[] }>('/legislacion?fuente=BOE&limit=1');
  const cendojResponse = await fetchApi<{ success: boolean; data: any[] }>('/legislacion?fuente=CENDOJ&limit=1');
  
  return {
    totalDocumentos: (boeResponse.meta?.total || 0) + (cendojResponse.meta?.total || 0),
    porTipo: {
      disposicion: boeResponse.meta?.total || 0,
      sentencia: cendojResponse.meta?.total || 0,
      auto: 0,
      resolucion: 0,
      circular: 0,
      codigo: 0,
      doctrina: 0,
    },
    porMateria: {},
    porAnio: {},
    nuevosEstaSemana: 0,
    nuevosEsteMes: 0,
    documentosSinPdf: 0,
    documentosSinResumen: 0,
  };
}

export async function obtenerEstadoSincronizacion(): Promise<EstadoSincronizacion> {
  return {
    boe: {
      estado: 'success',
      ultimaActualizacion: new Date(),
      documentosNuevos: 0,
    },
    cendoj: {
      estado: 'success',
      ultimaActualizacion: new Date(),
      documentosNuevos: 0,
    },
  };
}

export async function sincronizarFuentes(): Promise<EstadoSincronizacion> {
  await fetchApi<{ success: boolean; data: any }>('/legislacion/sincronizar', {
    method: 'POST',
  });
  return obtenerEstadoSincronizacion();
}

// ============================================
// DOCTRINA LEGAL
// ============================================

export interface DoctrinaItem {
  id: string;
  titulo: string;
  autor: string;
  revista?: string;
  fecha?: string;
  materia: string;
  resumen: string;
  palabrasClave: string[];
  tipo: string;
  url?: string;
  pdfUrl?: string;
}

export interface BuscarDoctrinaParams {
  query?: string;
  materia?: string;
  tipo?: string;
  pagina?: number;
  limit?: number;
}

export interface DoctrinaSearchResponse {
  total: number;
  pagina: number;
  totalPaginas: number;
  resultados: DoctrinaItem[];
}

export async function buscarDoctrina(params: BuscarDoctrinaParams): Promise<DoctrinaSearchResponse> {
  const queryParams = new URLSearchParams();
  if (params.query) queryParams.append('busqueda', params.query);
  if (params.materia) queryParams.append('materia', params.materia);
  if (params.tipo) queryParams.append('tipo', params.tipo);
  if (params.pagina) queryParams.append('page', String(params.pagina));
  if (params.limit) queryParams.append('limit', String(params.limit));
  
  const response = await fetchApi<{ success: boolean; data: any[]; meta?: any }>(`/doctrina?${queryParams.toString()}`);
  
  return {
    total: response.meta?.total || 0,
    pagina: response.meta?.page || 1,
    totalPaginas: response.meta?.totalPages || 1,
    resultados: response.data || [],
  };
}

export async function obtenerDoctrinaPorId(id: string): Promise<DoctrinaItem> {
  const response = await fetchApi<{ success: boolean; data: DoctrinaItem }>(`/doctrina/${id}`);
  return response.data;
}

// ============================================
// PLANTILLAS DE DOCUMENTOS
// ============================================

export interface Plantilla {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'word' | 'excel' | 'pdf';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  variables: Array<{
    id: string;
    name: string;
    type: 'text' | 'number' | 'date' | 'boolean' | 'select';
    description: string;
    required: boolean;
    defaultValue?: string;
    options?: string[];
  }>;
  tags: string[];
  isPublic: boolean;
  allowedRoles: string[];
  usageCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  createdByName: string;
}

export interface CrearPlantillaData {
  title: string;
  description: string;
  category: string;
  type: 'word' | 'excel' | 'pdf';
  variables: Plantilla['variables'];
  tags: string[];
  isPublic: boolean;
  allowedRoles: string[];
  file?: File;
}

export interface GenerarDocumentoData {
  plantillaId: string;
  variables: Record<string, string | number | boolean>;
  expedienteId?: string;
  clienteId?: string;
}

export async function obtenerPlantillas(params?: {
  categoria?: string;
  busqueda?: string;
  pagina?: number;
  limit?: number;
}): Promise<{ total: number; pagina: number; totalPaginas: number; plantillas: Plantilla[] }> {
  const queryParams = new URLSearchParams();
  if (params?.categoria) queryParams.append('categoria', params.categoria);
  if (params?.busqueda) queryParams.append('busqueda', params.busqueda);
  if (params?.pagina) queryParams.append('page', String(params.pagina));
  if (params?.limit) queryParams.append('limit', String(params.limit));

  const response = await fetchApi<{ success: boolean; data: any[]; meta?: any }>(`/plantillas?${queryParams.toString()}`);
  
  // Mapear la respuesta del backend al formato esperado
  const plantillas: Plantilla[] = (response.data || []).map((p: any) => ({
    id: p.id,
    title: p.titulo,
    description: p.descripcion,
    category: p.categoria,
    type: p.tipo.toLowerCase(),
    fileUrl: p.archivoUrl,
    fileName: p.archivoNombre,
    fileSize: p.archivoTamano,
    variables: p.variables || [],
    tags: p.tags || [],
    isPublic: p.esPublica,
    allowedRoles: p.rolesPermitidos || [],
    usageCount: p.conteoUso || 0,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    createdBy: p.creadoPorId,
    createdByName: p.creadoPor ? `${p.creadoPor.nombre} ${p.creadoPor.apellido1 || ''}`.trim() : '',
  }));

  return {
    total: response.meta?.total || 0,
    pagina: response.meta?.page || 1,
    totalPaginas: response.meta?.totalPages || 1,
    plantillas,
  };
}

export async function obtenerPlantillaPorId(id: string): Promise<Plantilla> {
  const response = await fetchApi<{ success: boolean; data: any }>(`/plantillas/${id}`);
  const p = response.data;
  
  return {
    id: p.id,
    title: p.titulo,
    description: p.descripcion,
    category: p.categoria,
    type: p.tipo.toLowerCase(),
    fileUrl: p.archivoUrl,
    fileName: p.archivoNombre,
    fileSize: p.archivoTamano,
    variables: p.variables || [],
    tags: p.tags || [],
    isPublic: p.esPublica,
    allowedRoles: p.rolesPermitidos || [],
    usageCount: p.conteoUso || 0,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    createdBy: p.creadoPorId,
    createdByName: p.creadoPor ? `${p.creadoPor.nombre} ${p.creadoPor.apellido1 || ''}`.trim() : '',
  };
}

export async function crearPlantilla(data: CrearPlantillaData): Promise<Plantilla> {
  // Si hay archivo, usar FormData
  if (data.file) {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('data', JSON.stringify({
      titulo: data.title,
      descripcion: data.description,
      categoria: data.category,
      tipo: data.type.toUpperCase(),
      variables: data.variables,
      tags: data.tags,
      esPublica: data.isPublic,
      rolesPermitidos: data.allowedRoles,
    }));

    const authHeaders = getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/plantillas`, {
      method: 'POST',
      headers: authHeaders,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
      throw new Error(error.message);
    }

    const result = await response.json();
    return result.data;
  }

  const response = await fetchApi<{ success: boolean; data: Plantilla }>('/plantillas', {
    method: 'POST',
    body: JSON.stringify({
      titulo: data.title,
      descripcion: data.description,
      categoria: data.category,
      tipo: data.type.toUpperCase(),
      variables: data.variables,
      tags: data.tags,
      esPublica: data.isPublic,
      rolesPermitidos: data.allowedRoles,
    }),
  });
  
  return response.data;
}

export async function actualizarPlantilla(id: string, data: Partial<CrearPlantillaData>): Promise<Plantilla> {
  const response = await fetchApi<{ success: boolean; data: Plantilla }>(`/plantillas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return response.data;
}

export async function eliminarPlantilla(id: string): Promise<void> {
  await fetchApi<{ success: boolean }>(`/plantillas/${id}`, {
    method: 'DELETE',
  });
}

export async function generarDocumento(data: GenerarDocumentoData): Promise<{
  documentoId: string;
  nombre: string;
  ruta: string;
  downloadUrl: string;
}> {
  const response = await fetchApi<{ success: boolean; data: {
    documentoId: string;
    nombre: string;
    ruta: string;
    downloadUrl: string;
  }}>(`/plantillas/${data.plantillaId}/generar`, {
    method: 'POST',
    body: JSON.stringify({
      variables: data.variables,
      expedienteId: data.expedienteId,
      clienteId: data.clienteId,
    }),
  });
  return response.data;
}

export async function descargarDocumento(documentoId: string): Promise<Blob> {
  const authHeaders = getAuthHeaders();
  
  const response = await fetch(`${API_BASE_URL}/documentos/generados/${documentoId}/descargar`, {
    headers: authHeaders,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error desconocido' }));
    throw new Error(error.message);
  }

  return response.blob();
}

// ============================================
// CATEGORÍAS DE PLANTILLAS
// ============================================

export interface CategoriaPlantilla {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  count: number;
}

export async function obtenerCategoriasPlantillas(): Promise<CategoriaPlantilla[]> {
  const response = await fetchApi<{ success: boolean; data: any[] }>('/plantillas/categorias');
  return response.data || [];
}

// ============================================
// FAVORITOS
// ============================================

export async function agregarAFavoritos(tipo: 'legislacion' | 'jurisprudencia' | 'doctrina', id: string): Promise<void> {
  await fetchApi('/legislacion/favoritos', {
    method: 'POST',
    body: JSON.stringify({ legislacionId: id }),
  });
}

export async function eliminarDeFavoritos(tipo: string, id: string): Promise<void> {
  await fetchApi(`/legislacion/favoritos/${id}`, {
    method: 'DELETE',
  });
}

export async function obtenerFavoritos(): Promise<Array<{
  id: string;
  tipo: string;
  titulo: string;
  fechaGuardado: string;
}>> {
  const response = await fetchApi<{ success: boolean; data: any[] }>('/legislacion/favoritos');
  return (response.data || []).map(f => ({
    id: f.legislacionId || f.id,
    tipo: 'legislacion',
    titulo: f.legislacion?.titulo || '',
    fechaGuardado: f.createdAt,
  }));
}
