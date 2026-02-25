import api from './api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

// Tipos de Usuario
export type UserRole = 'super_admin' | 'socio' | 'abogado_senior' | 'abogado_junior' | 'paralegal' | 'secretario' | 'administrador' | 'contador' | 'recepcionista';

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellido1?: string;
  apellido2?: string;
  rol: UserRole;
  especialidad?: string;
  numeroColegiado?: string;
  telefono?: string;
  avatarUrl?: string;
  idioma?: string;
  moneda?: string;
  activo: boolean;
  ultimoAcceso?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUsuarioRequest {
  email: string;
  password: string;
  nombre: string;
  apellido1?: string;
  apellido2?: string;
  rol?: UserRole;
  especialidad?: string;
  numeroColegiado?: string;
  telefono?: string;
  avatarUrl?: string;
  idioma?: string;
  moneda?: string;
}

export interface UpdateUsuarioRequest {
  nombre?: string;
  apellido1?: string;
  apellido2?: string;
  rol?: UserRole;
  especialidad?: string;
  numeroColegiado?: string;
  telefono?: string;
  avatarUrl?: string;
  idioma?: string;
  moneda?: string;
  activo?: boolean;
}

export interface QueryUsuariosParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  rol?: UserRole;
  activo?: boolean;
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

// Tipos de Configuración
export interface ConfiguracionSistema {
  id: string;
  nombre: string;
  descripcion: string;
  valor: string | boolean | number;
  categoria: 'sistema' | 'seguridad' | 'notificaciones' | 'general';
  tipo: 'string' | 'boolean' | 'number';
}

export interface UpdateConfiguracionRequest {
  valor: string | boolean | number;
}

// Tipos de Logs
export interface LogActividad {
  id: string;
  usuarioId?: string;
  usuario?: {
    nombre: string;
    apellido1?: string;
    email: string;
  };
  accion: string;
  detalle: string;
  tipo: 'create' | 'update' | 'delete' | 'upload' | 'system' | 'time' | 'login' | 'logout';
  ip?: string;
  userAgent?: string;
  createdAt: string;
}

export interface QueryLogsParams {
  page?: number;
  limit?: number;
  tipo?: string;
  usuarioId?: string;
  fechaDesde?: string;
  fechaHasta?: string;
}

// Tipos de Backup
export interface BackupInfo {
  id: string;
  nombre: string;
  tamaño: number;
  tamañoFormateado: string;
  tipo: 'automatico' | 'manual';
  estado: 'completado' | 'en_progreso' | 'error';
  createdAt: string;
  duracion?: number;
  error?: string;
}

export interface EstadisticasSistema {
  usuariosActivos: number;
  usuariosTotales: number;
  usuariosPorRol: Record<UserRole, number>;
  expedientesActivos: number;
  expedientesTotales: number;
  almacenamientoUsado: number;
  almacenamientoTotal: number;
  backupsRealizados: number;
  ultimoBackup?: string;
  version: string;
  baseDatos: string;
  servidor: string;
  uptime: string;
}

class AdminService {
  // ==================== USUARIOS ====================
  
  async getUsuarios(params: QueryUsuariosParams = {}): Promise<PaginatedResponse<Usuario>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.sort) queryParams.append('sort', params.sort);
    if (params.order) queryParams.append('order', params.order);
    if (params.search) queryParams.append('search', params.search);
    if (params.rol) queryParams.append('rol', params.rol);
    if (params.activo !== undefined) queryParams.append('activo', params.activo.toString());

    const response = await api.get<PaginatedResponse<Usuario>>(`/usuarios?${queryParams}`);
    return response.data;
  }

  async getUsuario(id: string): Promise<{ success: boolean; data: Usuario }> {
    const response = await api.get<{ success: boolean; data: Usuario }>(`/usuarios/${id}`);
    return response.data;
  }

  async createUsuario(data: CreateUsuarioRequest): Promise<{ success: boolean; data: Usuario }> {
    const response = await api.post<{ success: boolean; data: Usuario }>('/usuarios', data);
    return response.data;
  }

  async updateUsuario(id: string, data: UpdateUsuarioRequest): Promise<{ success: boolean; data: Usuario }> {
    const response = await api.put<{ success: boolean; data: Usuario }>(`/usuarios/${id}`, data);
    return response.data;
  }

  async deleteUsuario(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete<{ success: boolean; message: string }>(`/usuarios/${id}`);
    return response.data;
  }

  async assignRol(id: string, rol: UserRole): Promise<{ success: boolean; data: Usuario }> {
    const response = await api.put<{ success: boolean; data: Usuario }>(`/usuarios/${id}/roles`, { rol });
    return response.data;
  }

  // ==================== CONFIGURACIÓN ====================

  async getConfiguracion(): Promise<{ success: boolean; data: ConfiguracionSistema[] }> {
    const response = await api.get<{ success: boolean; data: ConfiguracionSistema[] }>('/admin/configuracion');
    return response.data;
  }

  async updateConfiguracion(id: string, valor: string | boolean | number): Promise<{ success: boolean; data: ConfiguracionSistema }> {
    const response = await api.put<{ success: boolean; data: ConfiguracionSistema }>(`/admin/configuracion/${id}`, { valor });
    return response.data;
  }

  async updateMultipleConfiguracion(config: Record<string, string | boolean | number>): Promise<{ success: boolean; data: ConfiguracionSistema[] }> {
    const response = await api.put<{ success: boolean; data: ConfiguracionSistema[] }>('/admin/configuracion', config);
    return response.data;
  }

  // ==================== LOGS ====================

  async getLogs(params: QueryLogsParams = {}): Promise<PaginatedResponse<LogActividad>> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.tipo) queryParams.append('tipo', params.tipo);
    if (params.usuarioId) queryParams.append('usuarioId', params.usuarioId);
    if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta);

    const response = await api.get<PaginatedResponse<LogActividad>>(`/admin/logs?${queryParams}`);
    return response.data;
  }

  async exportarLogs(params: QueryLogsParams = {}): Promise<Blob> {
    const queryParams = new URLSearchParams();
    
    if (params.tipo) queryParams.append('tipo', params.tipo);
    if (params.usuarioId) queryParams.append('usuarioId', params.usuarioId);
    if (params.fechaDesde) queryParams.append('fechaDesde', params.fechaDesde);
    if (params.fechaHasta) queryParams.append('fechaHasta', params.fechaHasta);

    const response = await api.get(`/admin/logs/exportar?${queryParams}`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async limpiarLogs(antiguedadDias: number): Promise<{ success: boolean; message: string; registrosEliminados: number }> {
    const response = await api.delete<{ success: boolean; message: string; registrosEliminados: number }>(`/admin/logs?antiguedadDias=${antiguedadDias}`);
    return response.data;
  }

  // ==================== BACKUP ====================

  async getBackups(): Promise<{ success: boolean; data: BackupInfo[] }> {
    const response = await api.get<{ success: boolean; data: BackupInfo[] }>('/admin/backups');
    return response.data;
  }

  async crearBackup(): Promise<{ success: boolean; data: BackupInfo; message: string }> {
    const response = await api.post<{ success: boolean; data: BackupInfo; message: string }>('/admin/backups');
    return response.data;
  }

  async descargarBackup(id: string): Promise<Blob> {
    const response = await api.get(`/admin/backups/${id}/descargar`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async eliminarBackup(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete<{ success: boolean; message: string }>(`/admin/backups/${id}`);
    return response.data;
  }

  async restaurarBackup(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post<{ success: boolean; message: string }>(`/admin/backups/${id}/restaurar`);
    return response.data;
  }

  // ==================== ESTADÍSTICAS ====================

  async getEstadisticas(): Promise<{ success: boolean; data: EstadisticasSistema }> {
    const response = await api.get<{ success: boolean; data: EstadisticasSistema }>('/admin/estadisticas');
    return response.data;
  }

  // ==================== MANTENIMIENTO ====================

  async optimizarBaseDatos(): Promise<{ success: boolean; message: string; detalles: any }> {
    const response = await api.post<{ success: boolean; message: string; detalles: any }>('/admin/mantenimiento/optimizar');
    return response.data;
  }

  async limpiarArchivosTemporales(): Promise<{ success: boolean; message: string; espacioLiberado: number }> {
    const response = await api.post<{ success: boolean; message: string; espacioLiberado: number }>('/admin/mantenimiento/limpiar-temp');
    return response.data;
  }

  async verificarIntegridad(): Promise<{ success: boolean; message: string; issues: any[] }> {
    const response = await api.get<{ success: boolean; message: string; issues: any[] }>('/admin/mantenimiento/integridad');
    return response.data;
  }

  // ==================== ROLES Y PERMISOS ====================

  async getRoles(): Promise<{ success: boolean; data: { rol: UserRole; nombre: string; descripcion: string; permisos: string[]; usuariosCount: number }[] }> {
    const response = await api.get<{ success: boolean; data: { rol: UserRole; nombre: string; descripcion: string; permisos: string[]; usuariosCount: number }[] }>('/admin/roles');
    return response.data;
  }

  async updatePermisosRol(rol: UserRole, permisos: string[]): Promise<{ success: boolean; data: any }> {
    const response = await api.put<{ success: boolean; data: any }>(`/admin/roles/${rol}/permisos`, { permisos });
    return response.data;
  }

  // Helper para obtener token
  private getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }
}

export const adminService = new AdminService();
export default adminService;
