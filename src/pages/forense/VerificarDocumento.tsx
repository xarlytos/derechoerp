// M12 - Biblioteca Forense: Verificar Documento (Detalle)
// Página de detalle de una verificación de documento específica

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, CheckCircle, XCircle, AlertTriangle, Download,
  FileText, Calendar, User, Shield, Trash2, Printer, Share2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  forenseService, 
  VerificacionDocumento 
} from '@/services/forenseService';
import { toast } from 'sonner';

export default function VerificarDocumento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [verificacion, setVerificacion] = useState<VerificacionDocumento | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      cargarVerificacion();
    }
  }, [id]);

  const cargarVerificacion = async () => {
    try {
      setLoading(true);
      const data = await forenseService.obtenerVerificacionDocumento(id!);
      setVerificacion(data);
    } catch (error) {
      console.error('Error al cargar verificación:', error);
      toast.error('No se pudo cargar la verificación');
      navigate('/forense/verificar');
    } finally {
      setLoading(false);
    }
  };

  const eliminarVerificacion = async () => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta verificación?')) {
      return;
    }

    try {
      await forenseService.eliminarVerificacionDocumento(id!);
      toast.success('Verificación eliminada');
      navigate('/forense/verificar');
    } catch (error) {
      toast.error('Error al eliminar la verificación');
    }
  };

  const getEstadoIcon = (resultado: string) => {
    switch (resultado) {
      case 'valido':
        return <CheckCircle className="w-16 h-16 text-emerald-400" />;
      case 'sospechoso':
        return <AlertTriangle className="w-16 h-16 text-amber-400" />;
      case 'invalido':
        return <XCircle className="w-16 h-16 text-red-400" />;
      default:
        return <Shield className="w-16 h-16 text-theme-muted" />;
    }
  };

  const getEstadoTexto = (resultado: string) => {
    switch (resultado) {
      case 'valido':
        return 'Documento Válido';
      case 'sospechoso':
        return 'Documento Sospechoso';
      case 'invalido':
        return 'Documento Inválido';
      default:
        return 'Estado Desconocido';
    }
  };

  const getEstadoColor = (resultado: string) => {
    switch (resultado) {
      case 'valido':
        return 'text-emerald-400';
      case 'sospechoso':
        return 'text-amber-400';
      case 'invalido':
        return 'text-red-400';
      default:
        return 'text-theme-muted';
    }
  };

  const getEstadoBg = (resultado: string) => {
    switch (resultado) {
      case 'valido':
        return 'bg-emerald-500/10 border-emerald-500/20';
      case 'sospechoso':
        return 'bg-amber-500/10 border-amber-500/20';
      case 'invalido':
        return 'bg-red-500/10 border-red-500/20';
      default:
        return 'bg-theme-tertiary border-theme';
    }
  };

  if (loading) {
    return (
      <AppLayout title="Detalle de Verificación">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
            <p className="mt-4 text-theme-secondary">Cargando verificación...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!verificacion) {
    return (
      <AppLayout title="Detalle de Verificación">
        <div className="text-center py-12">
          <Shield className="w-16 h-16 text-theme-muted mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-theme-primary">Verificación no encontrada</h2>
          <p className="text-theme-secondary mt-2">La verificación que buscas no existe o ha sido eliminada.</p>
          <button
            onClick={() => navigate('/forense/verificar')}
            className="mt-6 px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors"
          >
            Volver a Verificaciones
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Detalle de Verificación" subtitle={`ID: ${verificacion.id}`}>
      <div className="p-6 space-y-6">
        {/* Header con navegación */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/forense/verificar')}
            className="flex items-center gap-2 text-theme-secondary hover:text-theme-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toast.info('Función de impresión en desarrollo')}
              className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-tertiary rounded-lg transition-colors"
              title="Imprimir"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              onClick={() => toast.info('Función de compartir en desarrollo')}
              className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-tertiary rounded-lg transition-colors"
              title="Compartir"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={eliminarVerificacion}
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Eliminar"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Estado general */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-8 rounded-2xl border ${getEstadoBg(verificacion.resultado)}`}
        >
          <div className="flex items-center gap-6">
            {getEstadoIcon(verificacion.resultado)}
            <div className="flex-1">
              <h1 className={`text-3xl font-bold ${getEstadoColor(verificacion.resultado)}`}>
                {getEstadoTexto(verificacion.resultado)}
              </h1>
              <p className="text-theme-secondary mt-2">{verificacion.detalles}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-theme-muted">Confianza</p>
              <p className={`text-4xl font-bold ${getEstadoColor(verificacion.resultado)}`}>
                {verificacion.confianza}%
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Datos del documento */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-6 h-6 text-accent" />
              <h2 className="text-xl font-semibold text-theme-primary">Datos del Documento</h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                  <p className="text-sm text-theme-muted mb-1">Tipo de Documento</p>
                  <p className="text-lg font-medium text-theme-primary uppercase">
                    {verificacion.tipoDocumento}
                  </p>
                </div>
                <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                  <p className="text-sm text-theme-muted mb-1">Número</p>
                  <p className="text-lg font-medium text-theme-primary">
                    {verificacion.numeroDocumento || 'No detectado'}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                <p className="text-sm text-theme-muted mb-1">Nombre del Titular</p>
                <p className="text-lg font-medium text-theme-primary">
                  {verificacion.nombreTitular || 'No detectado'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                  <p className="text-sm text-theme-muted mb-1">Fecha de Nacimiento</p>
                  <p className="text-lg font-medium text-theme-primary">
                    {verificacion.fechaNacimiento 
                      ? new Date(verificacion.fechaNacimiento).toLocaleDateString() 
                      : 'No detectado'}
                  </p>
                </div>
                <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                  <p className="text-sm text-theme-muted mb-1">Nacionalidad</p>
                  <p className="text-lg font-medium text-theme-primary">
                    {verificacion.nacionalidad || 'No detectada'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                  <p className="text-sm text-theme-muted mb-1">Fecha de Expedición</p>
                  <p className="text-lg font-medium text-theme-primary">
                    {verificacion.fechaExpedicion 
                      ? new Date(verificacion.fechaExpedicion).toLocaleDateString() 
                      : 'No detectada'}
                  </p>
                </div>
                <div className="p-4 bg-theme-tertiary/50 rounded-lg">
                  <p className="text-sm text-theme-muted mb-1">Fecha de Caducidad</p>
                  <p className="text-lg font-medium text-theme-primary">
                    {verificacion.fechaCaducidad 
                      ? new Date(verificacion.fechaCaducidad).toLocaleDateString() 
                      : 'No detectada'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Verificaciones técnicas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Shield className="w-6 h-6 text-accent" />
              <h2 className="text-xl font-semibold text-theme-primary">Verificaciones Técnicas</h2>
            </div>

            {verificacion.verificaciones ? (
              <div className="space-y-3">
                {Object.entries(verificacion.verificaciones).map(([key, value]) => (
                  <div 
                    key={key} 
                    className="flex items-center justify-between p-4 bg-theme-tertiary/50 rounded-lg"
                  >
                    <span className="text-theme-primary capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    {value ? (
                      <div className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-sm">Verificado</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-red-400">
                        <XCircle className="w-5 h-5" />
                        <span className="text-sm">Fallido</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-theme-secondary text-center py-8">
                No hay información de verificaciones técnicas disponible.
              </p>
            )}

            {/* Información del proceso */}
            <div className="mt-6 pt-6 border-t border-theme">
              <div className="flex items-center gap-3 mb-4">
                <Calendar className="w-5 h-5 text-accent" />
                <h3 className="font-semibold text-theme-primary">Información del Proceso</h3>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-theme-muted">Fecha de verificación:</span>
                  <span className="text-theme-primary">
                    {new Date(verificacion.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">Última actualización:</span>
                  <span className="text-theme-primary">
                    {new Date(verificacion.updatedAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-theme-muted">ID de verificación:</span>
                  <span className="text-theme-primary font-mono">{verificacion.id}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Vista previa de imagen */}
        {verificacion.imagenUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <h2 className="text-xl font-semibold text-theme-primary mb-4">Vista Previa del Documento</h2>
            <div className="relative rounded-lg overflow-hidden bg-theme-tertiary">
              <img 
                src={verificacion.imagenUrl} 
                alt="Documento verificado"
                className="max-h-96 w-auto mx-auto"
              />
            </div>
          </motion.div>
        )}

        {/* Acciones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-4"
        >
          <button
            onClick={() => toast.info('Descarga de informe en desarrollo')}
            className="flex-1 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            Descargar Informe PDF
          </button>
          
          <button
            onClick={() => navigate('/forense/verificar')}
            className="px-6 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary transition-colors"
          >
            Volver al listado
          </button>
        </motion.div>
      </div>
    </AppLayout>
  );
}
