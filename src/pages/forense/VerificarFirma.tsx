// M12 - Biblioteca Forense: Verificar Firma
// Verificación de autenticidad de firmas digitales y manuscritas

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Signature, Upload, FileText, CheckCircle, XCircle, PenTool,
  AlertTriangle, RefreshCw, Download, Eye, Trash2, Fingerprint,
  Shield, Calendar, User
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  forenseService, 
  VerificacionFirma 
} from '@/services/forenseService';
import { toast } from 'sonner';

export default function VerificarFirma() {
  const [dragActive, setDragActive] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resultado, setResultado] = useState<VerificacionFirma | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tipoFirma, setTipoFirma] = useState<'digital' | 'manuscrita'>('digital');
  const [nombreDocumento, setNombreDocumento] = useState('');
  const [historial, setHistorial] = useState<VerificacionFirma[]>([]);
  const [loadingHistorial, setLoadingHistorial] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    cargarHistorial();
  }, []);

  const cargarHistorial = async () => {
    try {
      setLoadingHistorial(true);
      const data = await forenseService.obtenerHistorialFirmas(10);
      setHistorial(data);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      toast.error('No se pudo cargar el historial de verificaciones');
    } finally {
      setLoadingHistorial(false);
    }
  };

  const handleFile = async (file: File) => {
    if (!nombreDocumento.trim()) {
      setNombreDocumento(file.name);
    }
    setSelectedFile(file);
  };

  const verificarFirma = async () => {
    if (!selectedFile) {
      toast.error('Por favor, selecciona una imagen de firma');
      return;
    }

    setIsVerifying(true);
    setResultado(null);

    try {
      const base64 = await fileToBase64(selectedFile);
      
      const verificacion = await forenseService.verificarFirma({
        tipo: tipoFirma,
        imagenBase64: base64,
        nombreDocumento: nombreDocumento || selectedFile.name,
      });

      setResultado(verificacion);
      await cargarHistorial();
      toast.success('Verificación de firma completada');
    } catch (error) {
      console.error('Error al verificar firma:', error);
      toast.error('Error al verificar la firma. Inténtalo de nuevo.');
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

  const eliminarVerificacion = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await forenseService.eliminarVerificacionFirma(id);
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

  const getEstadoIcon = (resultado: string) => {
    switch (resultado) {
      case 'valido':
        return <CheckCircle className="w-12 h-12 text-emerald-400" />;
      case 'sospechoso':
        return <AlertTriangle className="w-12 h-12 text-amber-400" />;
      case 'invalido':
        return <XCircle className="w-12 h-12 text-red-400" />;
      default:
        return <Shield className="w-12 h-12 text-theme-muted" />;
    }
  };

  const getEstadoTexto = (resultado: string) => {
    switch (resultado) {
      case 'valido':
        return 'Firma Válida';
      case 'sospechoso':
        return 'Firma Sospechosa';
      case 'invalido':
        return 'Firma Inválida';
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

  return (
    <AppLayout title="Verificar Firma" subtitle="Verificación de autenticidad de firmas">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Verificación de Firmas</h1>
            <p className="text-theme-secondary">Verifica la autenticidad de firmas digitales y manuscritas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Panel de verificación */}
          <div className="space-y-4">
            {/* Selector de tipo */}
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <h3 className="font-semibold text-theme-primary mb-3">Tipo de Firma</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTipoFirma('digital')}
                  className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                    tipoFirma === 'digital'
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-theme text-theme-secondary hover:border-accent/50'
                  }`}
                >
                  <Fingerprint className="w-8 h-8" />
                  <span className="font-medium">Digital</span>
                </button>
                <button
                  onClick={() => setTipoFirma('manuscrita')}
                  className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                    tipoFirma === 'manuscrita'
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-theme text-theme-secondary hover:border-accent/50'
                  }`}
                >
                  <PenTool className="w-8 h-8" />
                  <span className="font-medium">Manuscrita</span>
                </button>
              </div>
            </div>

            {/* Campo de nombre del documento */}
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <label className="block text-sm font-medium text-theme-primary mb-2">
                Nombre del Documento
              </label>
              <input
                type="text"
                value={nombreDocumento}
                onChange={(e) => setNombreDocumento(e.target.value)}
                placeholder="Ej: Contrato de compraventa"
                className="w-full px-4 py-2 bg-theme-tertiary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
              />
            </div>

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
                  <p className="mt-4 text-theme-primary font-medium">Analizando firma...</p>
                  <p className="text-sm text-theme-secondary">Verificando autenticidad</p>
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
                    Eliminar
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-theme-muted mx-auto" />
                  <p className="mt-4 text-theme-primary font-medium">
                    Arrastra una imagen o haz clic para seleccionar
                  </p>
                  <p className="text-sm text-theme-secondary mt-1">
                    Soporta: JPG, PNG, PDF
                  </p>
                </>
              )}
            </div>

            {/* Botón verificar */}
            <button
              onClick={verificarFirma}
              disabled={!selectedFile || isVerifying}
              className="w-full py-4 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Signature className="w-5 h-5" />
              {isVerifying ? 'Verificando...' : 'Verificar Firma'}
            </button>

            {/* Historial */}
            <div className="bg-theme-card border border-theme rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-theme-primary">Verificaciones recientes</h3>
                <button 
                  onClick={cargarHistorial}
                  className="text-xs text-accent hover:text-accent-hover"
                >
                  Actualizar
                </button>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {loadingHistorial ? (
                  <div className="text-center py-4">
                    <RefreshCw className="w-5 h-5 text-accent mx-auto animate-spin" />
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
                            {item.nombreDocumento}
                          </p>
                          <p className="text-xs text-theme-muted">
                            {item.tipo === 'digital' ? 'Firma Digital' : 'Firma Manuscrita'} • {' '}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${
                          item.resultado === 'valido' ? 'text-emerald-400' : 
                          item.resultado === 'sospechoso' ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {item.confianza}%
                        </span>
                        <button
                          onClick={(e) => eliminarVerificacion(item.id, e)}
                          className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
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
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Estado */}
                <div className={`p-6 rounded-xl border ${getEstadoBg(resultado.resultado)}`}>
                  <div className="flex items-center gap-4">
                    {getEstadoIcon(resultado.resultado)}
                    <div>
                      <p className={`text-2xl font-bold ${getEstadoColor(resultado.resultado)}`}>
                        {getEstadoTexto(resultado.resultado)}
                      </p>
                      <p className="text-theme-secondary">{resultado.observaciones}</p>
                    </div>
                  </div>
                </div>

                {/* Información del firmante */}
                {resultado.firmante && (
                  <div className="bg-theme-card border border-theme rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <User className="w-5 h-5 text-accent" />
                      <h3 className="font-semibold text-theme-primary">Información del Firmante</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                        <p className="text-xs text-theme-muted">Nombre</p>
                        <p className="text-theme-primary font-medium">{resultado.firmante.nombre}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                          <p className="text-xs text-theme-muted">DNI/NIE</p>
                          <p className="text-theme-primary font-medium">{resultado.firmante.dni}</p>
                        </div>
                        {resultado.firmante.cargo && (
                          <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                            <p className="text-xs text-theme-muted">Cargo</p>
                            <p className="text-theme-primary font-medium">{resultado.firmante.cargo}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Detalles técnicos */}
                {resultado.detallesTecnicos && tipoFirma === 'digital' && (
                  <div className="bg-theme-card border border-theme rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <Shield className="w-5 h-5 text-accent" />
                      <h3 className="font-semibold text-theme-primary">Detalles Técnicos</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                        <p className="text-xs text-theme-muted">Algoritmo</p>
                        <p className="text-theme-primary font-medium">{resultado.detallesTecnicos.algoritmo}</p>
                      </div>
                      {resultado.detallesTecnicos.certificado && (
                        <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                          <p className="text-xs text-theme-muted">Certificado</p>
                          <p className="text-theme-primary font-medium text-xs break-all">
                            {resultado.detallesTecnicos.certificado}
                          </p>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        {resultado.detallesTecnicos.entidadEmisora && (
                          <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                            <p className="text-xs text-theme-muted">Entidad Emisora</p>
                            <p className="text-theme-primary font-medium">{resultado.detallesTecnicos.entidadEmisora}</p>
                          </div>
                        )}
                        {resultado.detallesTecnicos.validez && (
                          <div className="p-3 bg-theme-tertiary/50 rounded-lg">
                            <p className="text-xs text-theme-muted">Validez</p>
                            <p className="text-theme-primary font-medium">{resultado.detallesTecnicos.validez}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Confianza */}
                <div className="bg-theme-card border border-theme rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-theme-primary font-medium">Nivel de confianza</span>
                    <span className={`text-lg font-bold ${getEstadoColor(resultado.resultado)}`}>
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
                    onClick={() => toast.info('Descarga en desarrollo')}
                    className="flex-1 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Descargar Certificado
                  </button>
                  <button
                    onClick={() => setResultado(null)}
                    className="px-4 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary transition-colors"
                  >
                    Nueva Verificación
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-theme-card border border-theme rounded-xl p-12 text-center h-full flex flex-col items-center justify-center">
                <Signature className="w-16 h-16 text-theme-muted mb-4" />
                <p className="text-theme-primary font-medium">Sin resultados</p>
                <p className="text-theme-secondary text-sm mt-1">
                  Sube una imagen de firma para verificar su autenticidad
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
