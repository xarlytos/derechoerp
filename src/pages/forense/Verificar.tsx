// M12 - Biblioteca Forense: Verificar Documentos
// Verificación de autenticidad de documentos de identidad

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, Upload, Camera, FileText, CheckCircle, XCircle,
  AlertTriangle, User, Calendar, MapPin, Fingerprint,
  Search, RefreshCw, Download, Eye, Trash2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  forenseService, 
  VerificacionDocumento,
  TipoDocumento 
} from '@/services/forenseService';
import { toast } from 'sonner';

export default function ForenseVerificar() {
  const [dragActive, setDragActive] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resultado, setResultado] = useState<VerificacionDocumento | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [historial, setHistorial] = useState<VerificacionDocumento[]>([]);
  const [loadingHistorial, setLoadingHistorial] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cargar historial al montar el componente
  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    try {
      setLoadingHistorial(true);
      const data = await forenseService.obtenerHistorialDocumentos(10);
      setHistorial(data);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      toast.error('No se pudo cargar el historial de verificaciones');
    } finally {
      setLoadingHistorial(false);
    }
  };

  const handleFile = async (file: File) => {
    setSelectedFile(file);
    setIsVerifying(true);
    setResultado(null);

    try {
      // Convertir archivo a base64
      const base64 = await fileToBase64(file);
      
      // Detectar tipo de documento
      const tipoDocumento = detectarTipoDocumento(file.name);
      
      // Llamar al servicio real
      const verificacion = await forenseService.verificarDocumento({
        tipoDocumento,
        imagenBase64: base64,
        nombreArchivo: file.name,
      });

      setResultado(verificacion);
      
      // Recargar historial
      await cargarHistorial();
      
      toast.success('Verificación completada exitosamente');
    } catch (error) {
      console.error('Error al verificar documento:', error);
      toast.error('Error al verificar el documento. Inténtalo de nuevo.');
    } finally {
      setIsVerifying(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  };

  const detectarTipoDocumento = (nombreArchivo: string): TipoDocumento => {
    const lower = nombreArchivo.toLowerCase();
    if (lower.includes('pasaporte')) return 'pasaporte';
    if (lower.includes('nie')) return 'nie';
    if (lower.includes('carnet') || lower.includes('conducir')) return 'permiso_conducir';
    return 'dni';
  };

  const eliminarVerificacion = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await forenseService.eliminarVerificacionDocumento(id);
      await cargarHistorial();
      toast.success('Verificación eliminada');
    } catch (error) {
      toast.error('Error al eliminar la verificación');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  return (
    <AppLayout title="Verificar Documentos" subtitle="Verificación de autenticidad">
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-theme-primary">Verificación de Documentos</h1>
          <p className="text-theme-secondary">Verifica la autenticidad de documentos de identidad</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel de verificación */}
        <div className="space-y-4">
          {/* Área de drop */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => inputRef.current?.click()}
            className={`
              border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
              ${dragActive 
                ? 'border-accent bg-accent/10' 
                : 'border-theme hover:border-accent/50 bg-theme-card'
              }
              ${isVerifying ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              className="hidden"
            />
            
            {isVerifying ? (
              <div className="py-8">
                <RefreshCw className="w-12 h-12 text-accent mx-auto animate-spin" />
                <p className="mt-4 text-theme-primary font-medium">Verificando documento...</p>
                <p className="text-sm text-theme-secondary">Analizando elementos de seguridad</p>
              </div>
            ) : selectedFile ? (
              <div className="py-4">
                <FileText className="w-12 h-12 text-accent mx-auto" />
                <p className="mt-3 text-theme-primary font-medium">{selectedFile.name}</p>
                <p className="text-sm text-theme-secondary">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setResultado(null); }}
                  className="mt-3 text-sm text-red-400 hover:text-red-300"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 text-theme-muted mx-auto" />
                <p className="mt-4 text-theme-primary font-medium">Arrastra un documento o haz clic para seleccionar</p>
                <p className="text-sm text-theme-secondary mt-1">Soporta: DNI, Pasaporte, Permiso de conducir</p>
              </>
            )}
          </div>

          {/* Botones de acción rápida */}
          <div className="flex gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-theme-card border border-theme rounded-xl text-theme-secondary hover:text-theme-primary hover:border-accent transition-colors">
              <Camera className="w-5 h-5" />
              Cámara
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-theme-card border border-theme rounded-xl text-theme-secondary hover:text-theme-primary hover:border-accent transition-colors">
              <Fingerprint className="w-5 h-5" />
              Huella
            </button>
          </div>

          {/* Historial reciente */}
          <div className="bg-theme-card border border-theme rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-theme-primary">Verificaciones recientes</h3>
              <button 
                onClick={cargarHistorial}
                className="text-xs text-accent hover:text-accent-hover flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Actualizar
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {loadingHistorial ? (
                <div className="text-center py-4">
                  <RefreshCw className="w-5 h-5 text-accent mx-auto animate-spin" />
                  <p className="text-sm text-theme-secondary mt-2">Cargando...</p>
                </div>
              ) : historial.length === 0 ? (
                <p className="text-sm text-theme-secondary text-center py-4">
                  No hay verificaciones recientes
                </p>
              ) : (
                historial.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-theme-tertiary/50 rounded-lg group">
                    <div className="flex items-center gap-3 flex-1">
                      {item.resultado === 'valido' ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                      ) : item.resultado === 'sospechoso' ? (
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-theme-primary truncate">
                          {item.nombreTitular || 'Sin nombre'}
                        </p>
                        <p className="text-xs text-theme-muted">
                          {item.tipoDocumento.toUpperCase()} • {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${item.resultado === 'valido' ? 'text-emerald-400' : item.resultado === 'sospechoso' ? 'text-amber-400' : 'text-red-400'}`}>
                        {item.confianza}% confianza
                      </span>
                      <button
                        onClick={(e) => eliminarVerificacion(item.id, e)}
                        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Panel de resultados */}
        <div className="space-y-4">
          {resultado ? (
            <>
              {/* Estado general */}
              <div className={`p-6 rounded-xl flex items-center gap-4 ${
                resultado.resultado === 'valido' 
                  ? 'bg-emerald-500/10 border border-emerald-500/20' 
                  : resultado.resultado === 'sospechoso'
                  ? 'bg-amber-500/10 border border-amber-500/20'
                  : 'bg-red-500/10 border border-red-500/20'
              }`}>
                {resultado.resultado === 'valido' ? (
                  <>
                    <CheckCircle className="w-12 h-12 text-emerald-400" />
                    <div>
                      <p className="text-xl font-bold text-emerald-400">Documento Válido</p>
                      <p className="text-theme-secondary">{resultado.detalles}</p>
                    </div>
                  </>
                ) : resultado.resultado === 'sospechoso' ? (
                  <>
                    <AlertTriangle className="w-12 h-12 text-amber-400" />
                    <div>
                      <p className="text-xl font-bold text-amber-400">Documento Sospechoso</p>
                      <p className="text-theme-secondary">{resultado.detalles}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <XCircle className="w-12 h-12 text-red-400" />
                    <div>
                      <p className="text-xl font-bold text-red-400">Documento Inválido</p>
                      <p className="text-theme-secondary">{resultado.detalles}</p>
                    </div>
                  </>
                )}
              </div>

              {/* Datos del documento */}
              <div className="bg-theme-card border border-theme rounded-xl p-4">
                <h3 className="font-semibold text-theme-primary mb-4">Datos del Documento</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                      <p className="text-xs text-theme-muted">Tipo</p>
                      <p className="text-theme-primary font-medium uppercase">{resultado.tipoDocumento}</p>
                    </div>
                    <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                      <p className="text-xs text-theme-muted">Número</p>
                      <p className="text-theme-primary font-medium">{resultado.numeroDocumento || 'No detectado'}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                    <p className="text-xs text-theme-muted">Nombre</p>
                    <p className="text-theme-primary font-medium">{resultado.nombreTitular || 'No detectado'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                      <p className="text-xs text-theme-muted">Nacimiento</p>
                      <p className="text-theme-primary font-medium">
                        {resultado.fechaNacimiento 
                          ? new Date(resultado.fechaNacimiento).toLocaleDateString() 
                          : 'No detectado'}
                      </p>
                    </div>
                    <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                      <p className="text-xs text-theme-muted">Caducidad</p>
                      <p className="text-theme-primary font-medium">
                        {resultado.fechaCaducidad 
                          ? new Date(resultado.fechaCaducidad).toLocaleDateString() 
                          : 'No detectado'}
                      </p>
                    </div>
                  </div>
                  {resultado.nacionalidad && (
                    <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                      <p className="text-xs text-theme-muted">Nacionalidad</p>
                      <p className="text-theme-primary font-medium">{resultado.nacionalidad}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Verificaciones de seguridad */}
              {resultado.verificaciones && (
                <div className="bg-theme-card border border-theme rounded-xl p-4">
                  <h3 className="font-semibold text-theme-primary mb-4">Verificaciones de Seguridad</h3>
                  <div className="space-y-2">
                    {Object.entries(resultado.verificaciones).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-3 bg-theme-tertiary/50 rounded-lg">
                        <span className="text-theme-primary capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        {value ? (
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Confianza */}
              <div className="bg-theme-card border border-theme rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-theme-primary font-medium">Nivel de confianza</span>
                  <span className={`text-lg font-bold ${
                    resultado.confianza >= 90 ? 'text-emerald-400' : 
                    resultado.confianza >= 70 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {resultado.confianza}%
                  </span>
                </div>
                <div className="h-2 bg-theme-tertiary rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      resultado.confianza >= 90 ? 'bg-emerald-400' : 
                      resultado.confianza >= 70 ? 'bg-amber-400' : 'bg-red-400'
                    }`}
                    style={{ width: `${resultado.confianza}%` }}
                  />
                </div>
              </div>

              {/* Acciones */}
              <div className="flex gap-3">
                <button 
                  onClick={() => toast.info('Función de descarga en desarrollo')}
                  className="flex-1 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Descargar Informe
                </button>
                <button 
                  onClick={() => setResultado(null)}
                  className="px-4 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Nueva Verificación
                </button>
              </div>
            </>
          ) : (
            <div className="bg-theme-card border border-theme rounded-xl p-12 text-center h-full flex flex-col items-center justify-center">
              <Shield className="w-16 h-16 text-theme-muted mb-4" />
              <p className="text-theme-primary font-medium">Sin resultados</p>
              <p className="text-theme-secondary text-sm mt-1">
                Sube un documento para verificar su autenticidad
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
    </AppLayout>
  );
}
