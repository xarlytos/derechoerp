// Servicios del Módulo M1 - Core Legal
export { clienteService } from './clienteService';

// Servicios del Módulo M2 - Gestión Documental
export { documentoService } from './documentoService';
export type {
  Documento,
  TipoDocumento,
  CreateDocumentoData,
  UpdateDocumentoData,
  QueryDocumentosParams,
} from '@/types/documento.types';
export type { 
  Cliente, 
  Contacto, 
  CreateClienteData, 
  UpdateClienteData,
  CreateContactoData,
  QueryClientesParams 
} from './clienteService';

export { expedienteService } from './expedienteService';
export type { 
  Expediente, 
  Actuacion,
  TipoExpediente,
  EstadoExpediente,
  CreateExpedienteData, 
  UpdateExpedienteData,
  CreateActuacionData,
  QueryExpedientesParams,
  QueryActuacionesParams,
  DashboardStats
} from './expedienteService';

export { calendarioService } from './calendarioService';
export type { 
  Evento,
  TipoEvento,
  CreateEventoData,
  UpdateEventoData,
  QueryEventosParams,
  QueryCalendarioParams
} from './calendarioService';

// Servicios del Módulo M3 - Finanzas
export { facturaService } from './facturaService';
export type {
  Factura,
  LineaFactura,
  EstadoFactura,
  CreateFacturaData,
  UpdateFacturaData,
  CreateLineaFacturaData,
  QueryFacturasParams,
} from './facturaService';

export { gastoService } from './gastoService';
export type {
  Gasto,
  Proveedor,
  EstadoGasto,
  TipoGasto,
  CreateGastoData,
  UpdateGastoData,
  CreateProveedorData,
  UpdateProveedorData,
  QueryGastosParams,
  QueryProveedoresParams,
  GastosStats,
} from './gastoService';

export { contabilidadService } from './contabilidadService';
export type {
  AsientoContable,
  TipoAsiento,
  CreateAsientoData,
  UpdateAsientoData,
  QueryAsientosParams,
  ContabilidadStats,
} from './contabilidadService';

export { rentabilidadService } from './rentabilidadService';
export type {
  RentabilidadCaso,
  RentabilidadAbogado,
  RentabilidadKPIs,
  QueryRentabilidadParams,
} from './rentabilidadService';

// Servicios del Módulo M4 - Cobranza
export { cobranzaService } from './cobranzaService';
export type {
  CuentaPorCobrar,
  FacturaVencida,
  CobranzaStats,
  AcuerdoPago,
  RegistroCobro,
  QueryCobranzaParams,
} from './cobranzaService';

export { configCobranzaService } from './configCobranzaService';
export type {
  ConfiguracionCobranza,
  RecordatorioCobranza,
  AlertaCobranza,
  CreateRecordatorioData,
  UpdateRecordatorioData,
  CreateAlertaData,
  UpdateAlertaData,
  UpdateConfiguracionData,
} from './configCobranzaService';

// Re-exportar authService para facilitar importaciones
export { authService } from './authService';
export type { 
  User, 
  UserRole, 
  UserPermissions,
  AuthResponse 
} from './authService';

// Servicios del Módulo M6 - Comunicaciones
export { mensajesService } from './mensajesService';
export type {
  Conversacion,
  Mensaje,
  Participante,
  Reaccion,
  Usuario,
  TipoConversacion,
  TipoMensaje,
  CreateConversacionData,
  CreateMensajeData,
  ContadoresMensajes,
} from './mensajesService';

export { notificacionesService } from './notificacionesService';
export type {
  Notificacion,
  ConfigNotificacion,
  TipoNotificacion,
  PrioridadNotificacion,
  CreateNotificacionData,
  EstadisticasNotificaciones,
} from './notificacionesService';

export { juzgadosService } from './juzgadosService';
export type {
  Juzgado,
  ComunicacionJuzgado,
  TipoComunicacionJuzgado,
  EstadoComunicacionJuzgado,
  PrioridadComunicacion,
  CreateJuzgadoData,
  CreateComunicacionData,
  EstadisticasJuzgados,
} from './juzgadosService';

// Servicios del Módulo M11 - IA Legal
export { iaService } from './iaService';
export type {
  MensajeChat,
  Conversacion,
  BusquedaSemanticaResultado,
  EscritoGenerado,
  AnalisisContrato,
} from './iaService';

// Servicios del Módulo M8 - Firmas Digitales
export { signatureService } from './signatureService';
export type {
  PaginatedResponse as SignaturePaginatedResponse,
  ApiResponse as SignatureApiResponse,
  QuerySignatureParams,
  SignatureStats,
} from './signatureService';

// Servicios del Módulo M7 - Portal Cliente
export { portalService } from './portalService';
export type {
  PortalExpediente,
  PortalFactura,
  PortalDocumento,
  PortalEvento,
  PortalMensaje,
  PortalResumen,
  QueryDocumentosParams,
  QueryEventosParams,
  QueryMensajesParams,
} from './portalService';

// Servicios del Módulo M9 - Informes y BI
export { reportsService } from './reportsService';
export type {
  DateRange,
  LawyerKPIs,
  CaseKPIs,
  CustomReport,
  Benchmark,
  FinancialKPIs,
  OperationalMetrics,
  PredictiveAnalysis,
  ReportsDashboard,
  PaginatedResponse,
} from './reportsService';

// Servicios del Módulo M12 - Biblioteca Forense
export { forenseService } from './forenseService';
export type {
  VerificacionDocumento,
  VerificacionFirma,
  InformePericial,
  DocumentoInforme,
  TipoDocumento,
  EstadoVerificacion,
  TipoInforme,
  EstadoInforme,
  CrearVerificacionDocumentoDTO,
  CrearVerificacionFirmaDTO,
  CrearInformePericialDTO,
  ActualizarInformePericialDTO,
} from './forenseService';

// Servicios del Módulo M16 - Administración
export { adminService } from './adminService';
export type {
  Usuario as AdminUsuario,
  UserRole as AdminUserRole,
  CreateUsuarioRequest,
  UpdateUsuarioRequest,
  QueryUsuariosParams,
  PaginatedResponse as AdminPaginatedResponse,
  ConfiguracionSistema,
  LogActividad,
  QueryLogsParams,
  BackupInfo,
  EstadisticasSistema,
} from './adminService';
