import { useState, useEffect, useCallback } from 'react';
import { portalService } from '@/services/portalService';
import type { 
  PortalResumen, 
  PortalExpediente, 
  PortalFactura, 
  PortalDocumento, 
  PortalEvento, 
  PortalMensaje,
  QueryDocumentosParams,
  QueryEventosParams,
  QueryMensajesParams 
} from '@/services/portalService';
import type { PaginatedResponse } from '@/services/clienteService';

interface UsePortalClienteProps {
  clienteId: string;
}

interface PortalState {
  resumen: PortalResumen | null;
  expedientes: PortalExpediente[];
  facturas: PortalFactura[];
  documentos: PortalDocumento[];
  eventos: PortalEvento[];
  mensajes: PortalMensaje[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    expedientes: { page: number; totalPages: number };
    facturas: { page: number; totalPages: number };
    documentos: { page: number; totalPages: number };
    eventos: { page: number; totalPages: number };
    mensajes: { page: number; totalPages: number };
  };
}

export function usePortalCliente({ clienteId }: UsePortalClienteProps) {
  const [state, setState] = useState<PortalState>({
    resumen: null,
    expedientes: [],
    facturas: [],
    documentos: [],
    eventos: [],
    mensajes: [],
    isLoading: true,
    error: null,
    pagination: {
      expedientes: { page: 1, totalPages: 1 },
      facturas: { page: 1, totalPages: 1 },
      documentos: { page: 1, totalPages: 1 },
      eventos: { page: 1, totalPages: 1 },
      mensajes: { page: 1, totalPages: 1 },
    },
  });

  // Cargar resumen del dashboard
  const cargarResumen = useCallback(async () => {
    if (!clienteId) return;
    
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const resumen = await portalService.obtenerResumen(clienteId);
      setState(prev => ({ ...prev, resumen, isLoading: false }));
    } catch (error) {
      console.error('[Portal] Error al cargar resumen:', error);
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'Error al cargar el resumen del portal' 
      }));
    }
  }, [clienteId]);

  // Cargar expedientes
  const cargarExpedientes = useCallback(async (page = 1, limit = 20) => {
    if (!clienteId) return;
    
    try {
      const response = await portalService.obtenerExpedientes(clienteId, page, limit);
      setState(prev => ({
        ...prev,
        expedientes: response.data,
        pagination: {
          ...prev.pagination,
          expedientes: {
            page: response.meta.page,
            totalPages: response.meta.totalPages,
          },
        },
      }));
    } catch (error) {
      console.error('[Portal] Error al cargar expedientes:', error);
    }
  }, [clienteId]);

  // Cargar facturas
  const cargarFacturas = useCallback(async (page = 1, limit = 20) => {
    if (!clienteId) return;
    
    try {
      const response = await portalService.obtenerFacturas(clienteId, page, limit);
      setState(prev => ({
        ...prev,
        facturas: response.data,
        pagination: {
          ...prev.pagination,
          facturas: {
            page: response.meta.page,
            totalPages: response.meta.totalPages,
          },
        },
      }));
    } catch (error) {
      console.error('[Portal] Error al cargar facturas:', error);
    }
  }, [clienteId]);

  // Cargar documentos
  const cargarDocumentos = useCallback(async (params: QueryDocumentosParams = {}) => {
    if (!clienteId) return;
    
    try {
      const response = await portalService.obtenerDocumentos(clienteId, params);
      setState(prev => ({
        ...prev,
        documentos: response.data,
        pagination: {
          ...prev.pagination,
          documentos: {
            page: response.meta.page,
            totalPages: response.meta.totalPages,
          },
        },
      }));
    } catch (error) {
      console.error('[Portal] Error al cargar documentos:', error);
    }
  }, [clienteId]);

  // Cargar eventos/audiencias
  const cargarEventos = useCallback(async (params: QueryEventosParams = {}) => {
    if (!clienteId) return;
    
    try {
      const response = await portalService.obtenerEventos(clienteId, params);
      setState(prev => ({
        ...prev,
        eventos: response.data,
        pagination: {
          ...prev.pagination,
          eventos: {
            page: response.meta.page,
            totalPages: response.meta.totalPages,
          },
        },
      }));
    } catch (error) {
      console.error('[Portal] Error al cargar eventos:', error);
    }
  }, [clienteId]);

  // Cargar mensajes
  const cargarMensajes = useCallback(async (params: QueryMensajesParams = {}) => {
    if (!clienteId) return;
    
    try {
      const response = await portalService.obtenerMensajes(clienteId, params);
      setState(prev => ({
        ...prev,
        mensajes: response.data,
        pagination: {
          ...prev.pagination,
          mensajes: {
            page: response.meta.page,
            totalPages: response.meta.totalPages,
          },
        },
      }));
    } catch (error) {
      console.error('[Portal] Error al cargar mensajes:', error);
    }
  }, [clienteId]);

  // Cargar todos los datos iniciales
  const cargarTodosLosDatos = useCallback(async () => {
    if (!clienteId) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await Promise.all([
        cargarResumen(),
        cargarExpedientes(1, 10),
        cargarFacturas(1, 10),
        cargarDocumentos({ page: 1, limit: 10 }),
        cargarEventos({ page: 1, limit: 10, tipo: 'AUDIENCIA' }),
        cargarMensajes({ page: 1, limit: 20 }),
      ]);
      setState(prev => ({ ...prev, isLoading: false }));
    } catch (error) {
      console.error('[Portal] Error al cargar datos:', error);
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'Error al cargar los datos del portal' 
      }));
    }
  }, [clienteId, cargarResumen, cargarExpedientes, cargarFacturas, cargarDocumentos, cargarEventos, cargarMensajes]);

  // Cargar datos iniciales
  useEffect(() => {
    if (clienteId) {
      cargarTodosLosDatos();
    }
  }, [clienteId, cargarTodosLosDatos]);

  // Refrescar datos
  const refrescar = useCallback(async () => {
    await cargarTodosLosDatos();
  }, [cargarTodosLosDatos]);

  // Obtener estadísticas rápidas
  const getStats = useCallback(() => {
    const { resumen } = state;
    if (!resumen) return null;

    return {
      expedientesActivos: resumen.expedientes.activos,
      totalExpedientes: resumen.expedientes.total,
      facturasPendientes: resumen.finanzas.facturasPendientes,
      totalPendiente: resumen.finanzas.totalPendiente,
      proximasAudiencias: resumen.proximasAudiencias.length,
      mensajesNoLeidos: resumen.mensajesNoLeidos,
    };
  }, [state]);

  return {
    // Datos
    resumen: state.resumen,
    expedientes: state.expedientes,
    facturas: state.facturas,
    documentos: state.documentos,
    eventos: state.eventos,
    mensajes: state.mensajes,
    
    // Estado
    isLoading: state.isLoading,
    error: state.error,
    pagination: state.pagination,
    stats: getStats(),
    
    // Acciones
    cargarResumen,
    cargarExpedientes,
    cargarFacturas,
    cargarDocumentos,
    cargarEventos,
    cargarMensajes,
    refrescar,
  };
}

export default usePortalCliente;
