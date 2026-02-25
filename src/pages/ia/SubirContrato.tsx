// M11 - IA Legal: Subir Contrato
// Página para subir y analizar contratos con IA

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Upload, FileText, X, AlertCircle, CheckCircle2, ArrowLeft,
  Loader2, Shield, FileCheck, FileWarning, Scan
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService } from '@/services/iaService';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

export default function SubirContrato() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [archivo, setArchivo] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progreso, setProgreso] = useState(0);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      validarYSeleccionarArchivo(files[0]);
    }
  }, []);

  const validarYSeleccionarArchivo = (file: File) => {
    const tiposPermitidos = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    
    if (!tiposPermitidos.includes(file.type)) {
      showToast({
        type: 'error',
        title: 'Formato no válido',
        message: 'Por favor, sube un archivo PDF, Word o TXT',
      });
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      showToast({
        type: 'error',
        title: 'Archivo muy grande',
        message: 'El archivo no debe superar los 10 MB',
      });
      return;
    }
    
    setArchivo(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validarYSeleccionarArchivo(e.target.files[0]);
    }
  };

  const eliminarArchivo = () => {
    setArchivo(null);
  };

  const analizarContrato = async () => {
    if (!archivo) return;
    
    setIsAnalyzing(true);
    setProgreso(0);
    
    // Simular progreso
    const interval = setInterval(() => {
      setProgreso((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);
    
    try {
      // Aquí se subiría el archivo primero
      // const documentoId = await documentoService.subirArchivo(archivo);
      const documentoId = 'mock-doc-id-' + Date.now();
      
      // Luego se analiza
      const analisis = await iaService.analizarContrato(documentoId, archivo.name);
      
      setProgreso(100);
      
      showToast({
        type: 'success',
        title: 'Análisis completado',
        message: 'El contrato ha sido analizado exitosamente',
      });
      
      // Redirigir al detalle del análisis
      setTimeout(() => {
        navigate(`/ia/analisis/${analisis.id}`);
      }, 500);
    } catch (error) {
      clearInterval(interval);
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo analizar el contrato. Intenta de nuevo.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <AppLayout title="Analizar Contrato" subtitle="Sube un contrato para análisis con IA">
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/ia/analisis')}
            className="p-2 hover:bg-theme-tertiary rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Analizar Contrato</h1>
            <p className="text-theme-secondary">Sube un documento para obtener un análisis inteligente</p>
          </div>
        </div>

        {!isAnalyzing ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Área de drop */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
                isDragging
                  ? 'border-accent bg-accent/10'
                  : 'border-theme bg-theme-card'
              }`}
            >
              <div className="w-20 h-20 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Upload className="w-10 h-10 text-accent" />
              </div>
              
              <p className="text-xl font-semibold text-theme-primary mb-2">
                Arrastra tu contrato aquí
              </p>
              
              <p className="text-theme-secondary mb-6">
                o haz clic para seleccionar un archivo
              </p>
              
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
                id="file-input"
              />
              
              <label
                htmlFor="file-input"
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <FileText className="w-5 h-5" />
                Seleccionar archivo
              </label>
              
              <p className="text-sm text-theme-muted mt-6">
                Formatos soportados: PDF, Word (DOC, DOCX), TXT
                <br />
                Tamaño máximo: 10 MB
              </p>
            </div>

            {/* Archivo seleccionado */}
            {archivo && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-theme-card border border-theme rounded-xl p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-accent" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-theme-primary truncate">{archivo.name}</p>
                    <p className="text-sm text-theme-muted">{formatFileSize(archivo.size)}</p>
                  </div>
                  
                  <button
                    onClick={eliminarArchivo}
                    className="p-2 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-4 flex justify-end">
                  <Button
                    onClick={analizarContrato}
                    className="flex items-center gap-2"
                  >
                    <Scan className="w-4 h-4" />
                    Analizar con IA
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Características */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-theme-card border border-theme rounded-xl p-4">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-3">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="font-medium text-theme-primary mb-1">Detección de cláusulas</h3>
                <p className="text-sm text-theme-secondary">Identifica automáticamente cláusulas problemáticas y favorables</p>
              </div>

              <div className="bg-theme-card border border-theme rounded-xl p-4">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center mb-3">
                  <FileWarning className="w-5 h-5 text-amber-400" />
                </div>
                <h3 className="font-medium text-theme-primary mb-1">Evaluación de riesgos</h3>
                <p className="text-sm text-theme-secondary">Asigna niveles de riesgo a cada cláusula identificada</p>
              </div>

              <div className="bg-theme-card border border-theme rounded-xl p-4">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-3">
                  <Shield className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="font-medium text-theme-primary mb-1">Recomendaciones</h3>
                <p className="text-sm text-theme-secondary">Recibe sugerencias para mejorar o negociar el contrato</p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Pantalla de análisis en progreso */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-8 relative">
              <Loader2 className="w-12 h-12 text-accent animate-spin" />
            </div>
            
            <h2 className="text-2xl font-bold text-theme-primary mb-4">Analizando contrato...</h2>
            <p className="text-theme-secondary mb-8">
              La IA está revisando el documento en busca de cláusulas importantes y riesgos potenciales
            </p>
            
            <div className="max-w-md mx-auto">
              <div className="h-2 bg-theme-tertiary rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent to-purple-500 transition-all duration-500"
                  style={{ width: `${progreso}%` }}
                />
              </div>
              <p className="text-sm text-theme-muted mt-2">{progreso}% completado</p>
            </div>

            <div className="mt-12 space-y-3 max-w-md mx-auto">
              <div className={`flex items-center gap-3 text-sm ${progreso > 20 ? 'text-emerald-400' : 'text-theme-muted'}`}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Extrayendo texto del documento</span>
              </div>
              <div className={`flex items-center gap-3 text-sm ${progreso > 40 ? 'text-emerald-400' : 'text-theme-muted'}`}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Identificando cláusulas contractuales</span>
              </div>
              <div className={`flex items-center gap-3 text-sm ${progreso > 60 ? 'text-emerald-400' : 'text-theme-muted'}`}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Evaluando riesgos y oportunidades</span>
              </div>
              <div className={`flex items-center gap-3 text-sm ${progreso > 80 ? 'text-emerald-400' : 'text-theme-muted'}`}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Generando recomendaciones</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
