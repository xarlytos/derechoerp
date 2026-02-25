/**
 * Página para usar/generar documentos desde plantillas
 * 
 * Permite rellenar variables y generar documentos personalizados
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FileText,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  Wand2,
  FileSignature,
  Loader2,
  ChevronRight,
  User,
  Building,
  Scale,
  Calendar,
  Hash,
  Type,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { obtenerPlantillaPorId, generarDocumento as generarDocumentoApi, descargarDocumento as descargarDocumentoApi } from '@/services/bibliotecaLegalApi';

interface Variable {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select';
  description: string;
  required: boolean;
  defaultValue?: string;
  options?: string[];
}

interface Plantilla {
  id: string;
  title: string;
  description: string;
  category: string;
  type: 'word' | 'excel' | 'pdf';
  variables: Variable[];
  tags: string[];
  fileUrl?: string;
}

interface ValoresVariables {
  [key: string]: string | number | boolean;
}

export default function UsarPlantilla() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [plantilla, setPlantilla] = useState<Plantilla | null>(null);
  const [valores, setValores] = useState<ValoresVariables>({});
  const [cargando, setCargando] = useState(true);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [documentoGenerado, setDocumentoGenerado] = useState<{
    documentoId: string;
    nombre: string;
    downloadUrl: string;
  } | null>(null);

  // Cargar plantilla desde el backend
  useEffect(() => {
    const cargarPlantilla = async () => {
      if (!id) {
        setError('ID de plantilla no válido');
        setCargando(false);
        return;
      }

      try {
        const data = await obtenerPlantillaPorId(id);
        
        // Mapear datos del backend al formato del componente
        const plantillaCargada: Plantilla = {
          id: data.id,
          title: data.title,
          description: data.description,
          category: data.category,
          type: data.type,
          fileUrl: data.fileUrl,
          variables: data.variables.map(v => ({
            id: v.id,
            name: v.name,
            type: v.type,
            description: v.description,
            required: v.required,
            defaultValue: v.defaultValue,
            options: v.options,
          })),
          tags: data.tags,
        };
        
        setPlantilla(plantillaCargada);
        
        // Inicializar valores
        const valoresIniciales: ValoresVariables = {};
        plantillaCargada.variables.forEach(v => {
          if (v.defaultValue) {
            valoresIniciales[v.name] = v.defaultValue;
          } else if (v.type === 'boolean') {
            valoresIniciales[v.name] = false;
          } else if (v.type === 'number') {
            valoresIniciales[v.name] = 0;
          } else {
            valoresIniciales[v.name] = '';
          }
        });
        setValores(valoresIniciales);
        
      } catch (err) {
        console.error('Error cargando plantilla:', err);
        setError('Error al cargar la plantilla. Verifica que el backend esté corriendo.');
      } finally {
        setCargando(false);
      }
    };

    cargarPlantilla();
  }, [id]);

  const handleValorChange = (variableName: string, value: string | number | boolean) => {
    setValores(prev => ({
      ...prev,
      [variableName]: value,
    }));
  };

  const validarFormulario = () => {
    if (!plantilla) return false;
    
    for (const variable of plantilla.variables) {
      if (variable.required) {
        const valor = valores[variable.name];
        if (valor === '' || valor === undefined || valor === null) {
          setError(`El campo "${variable.description}" es obligatorio`);
          return false;
        }
      }
    }
    
    return true;
  };

  const generarDocumento = async () => {
    if (!validarFormulario()) return;
    
    setGenerando(true);
    setError(null);

    try {
      // Llamar al backend para generar el documento
      const resultado = await generarDocumentoApi({
        plantillaId: plantilla!.id,
        variables: valores,
      });
      
      setDocumentoGenerado(resultado);
      setExito(true);
      setPaso(3);
    } catch (err) {
      console.error('Error generando documento:', err);
      setError(err instanceof Error ? err.message : 'Error al generar el documento');
    } finally {
      setGenerando(false);
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'text': return Type;
      case 'number': return Hash;
      case 'date': return Calendar;
      case 'boolean': return FileSignature;
      default: return Type;
    }
  };

  const handleDescargar = async () => {
    if (!documentoGenerado) return;
    
    try {
      const blob = await descargarDocumentoApi(documentoGenerado.documentoId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = documentoGenerado.nombre;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error descargando documento:', err);
      setError(err instanceof Error ? err.message : 'Error al descargar el documento');
    }
  };

  if (cargando) {
    return (
      <AppLayout title="Usar Plantilla">
        <div className="min-h-screen bg-theme-primary flex items-center justify-center">
          <div className="flex items-center gap-3 text-theme-secondary">
            <Loader2 className="w-6 h-6 animate-spin" />
            Cargando plantilla...
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!plantilla) {
    return (
      <AppLayout title="Usar Plantilla">
        <div className="min-h-screen bg-theme-primary flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
            <p className="text-theme-secondary">No se encontró la plantilla</p>
            <button
              onClick={() => navigate('/biblioteca/plantillas')}
              className="mt-4 px-4 py-2 bg-amber-500 text-slate-950 rounded-lg"
            >
              Volver a plantillas
            </button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Usar: ${plantilla.title}`}>
      <div className="min-h-screen bg-theme-primary">
        {/* Header */}
        <div className="px-6 py-6 border-b border-theme">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/biblioteca/plantillas')}
                className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-theme-primary">
                  {plantilla.title}
                </h1>
                <p className="text-theme-secondary">
                  {plantilla.description}
                </p>
              </div>
            </div>

            {/* Indicador de pasos */}
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((p) => (
                <div key={p} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      paso >= p
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-theme-tertiary text-theme-muted'
                    }`}
                  >
                    {paso > p ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      p
                    )}
                  </div>
                  {p < 3 && (
                    <div
                      className={`w-8 h-0.5 mx-1 ${
                        paso > p ? 'bg-amber-500' : 'bg-theme-tertiary'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mensajes */}
        {error && (
          <div className="px-6 py-4 bg-red-500/10 border-b border-red-500/30">
            <div className="flex items-center gap-2 text-red-400">
              <AlertCircle className="w-5 h-5" />
              {error}
              <button
                onClick={() => setError(null)}
                className="ml-auto"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Contenido */}
        <div className="px-6 py-6">
          <div className="max-w-4xl mx-auto">
            {paso === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="p-6 bg-theme-secondary border border-theme rounded-xl">
                  <h2 className="text-lg font-semibold text-theme-primary mb-2">
                    Paso 1: Completa la información
                  </h2>
                  <p className="text-theme-secondary mb-6">
                    Rellena todos los campos obligatorios para generar el documento.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plantilla.variables.map((variable) => {
                      const Icon = getIconForType(variable.type);

                      return (
                        <div
                          key={variable.id}
                          className={`${
                            variable.type === 'text' && variable.name.includes('hechos')
                              ? 'md:col-span-2'
                              : ''
                          }`}
                        >
                          <label className="block text-sm font-medium text-theme-primary mb-2">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-theme-muted" />
                              {variable.description}
                              {variable.required && (
                                <span className="text-red-400">*</span>
                              )}
                            </div>
                          </label>

                          {variable.type === 'select' ? (
                            <select
                              value={String(valores[variable.name] || '')}
                              onChange={(e) =>
                                handleValorChange(variable.name, e.target.value)
                              }
                              className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-amber-500"
                            >
                              <option value="">Seleccionar...</option>
                              {variable.options?.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          ) : variable.type === 'boolean' ? (
                            <label className="flex items-center gap-3 p-3 bg-theme-primary border border-theme rounded-lg cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(valores[variable.name])}
                                onChange={(e) =>
                                  handleValorChange(variable.name, e.target.checked)
                                }
                                className="w-5 h-5 rounded border-theme text-amber-500 focus:ring-amber-500"
                              />
                              <span className="text-theme-secondary">
                                Sí / No
                              </span>
                            </label>
                          ) : variable.type === 'date' ? (
                            <input
                              type="date"
                              value={String(valores[variable.name] || '')}
                              onChange={(e) =>
                                handleValorChange(variable.name, e.target.value)
                              }
                              className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-amber-500"
                            />
                          ) : variable.type === 'number' ? (
                            <div className="relative">
                              <input
                                type="number"
                                value={valores[variable.name] || ''}
                                onChange={(e) =>
                                  handleValorChange(
                                    variable.name,
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-amber-500"
                              />
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-theme-muted">
                                €
                              </span>
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={String(valores[variable.name] || '')}
                              onChange={(e) =>
                                handleValorChange(variable.name, e.target.value)
                              }
                              placeholder={`Introduce ${variable.description.toLowerCase()}`}
                              className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      if (validarFormulario()) {
                        setPaso(2);
                      }
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors"
                  >
                    Continuar
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}

            {paso === 2 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="p-6 bg-theme-secondary border border-theme rounded-xl">
                  <h2 className="text-lg font-semibold text-theme-primary mb-2">
                    Paso 2: Revisa los datos
                  </h2>
                  <p className="text-theme-secondary mb-6">
                    Verifica que toda la información sea correcta antes de generar el documento.
                  </p>

                  <div className="bg-theme-primary rounded-lg p-6 space-y-4">
                    {plantilla.variables.map((variable) => (
                      <div
                        key={variable.id}
                        className="flex items-start justify-between py-2 border-b border-theme last:border-0"
                      >
                        <span className="text-theme-secondary">
                          {variable.description}
                        </span>
                        <span className="font-medium text-theme-primary text-right max-w-[60%]">
                          {variable.type === 'date'
                            ? valores[variable.name]
                              ? format(
                                  new Date(String(valores[variable.name])),
                                  'dd/MM/yyyy',
                                  { locale: es }
                                )
                              : '-'
                            : variable.type === 'boolean'
                            ? valores[variable.name]
                              ? 'Sí'
                              : 'No'
                            : String(valores[variable.name] || '-')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => setPaso(1)}
                    className="flex items-center gap-2 px-6 py-3 bg-theme-tertiary text-theme-primary font-medium rounded-lg hover:bg-theme-hover transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Atrás
                  </button>

                  <button
                    onClick={generarDocumento}
                    disabled={generando}
                    className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50"
                  >
                    {generando ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5" />
                        Generar documento
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {paso === 3 && exito && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 mx-auto mb-6 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                </div>

                <h2 className="text-2xl font-bold text-theme-primary mb-2">
                  ¡Documento generado!
                </h2>

                <p className="text-theme-secondary mb-8 max-w-md mx-auto">
                  El documento se ha generado correctamente con todas las variables reemplazadas.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={handleDescargar}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-slate-950 font-medium rounded-lg hover:bg-emerald-400 transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Descargar documento
                  </button>

                  <button
                    onClick={() => {
                      // Vista previa: abrir en nueva pestaña con URL del documento
                      if (documentoGenerado?.downloadUrl) {
                        window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1'}${documentoGenerado.downloadUrl}`, '_blank');
                      }
                    }}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-theme-tertiary text-theme-primary font-medium rounded-lg hover:bg-theme-hover transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                    Vista previa
                  </button>
                </div>

                <div className="mt-8 pt-8 border-t border-theme">
                  <button
                    onClick={() => {
                      setPaso(1);
                      setExito(false);
                      setDocumentoGenerado(null);
                      // Resetear valores
                      const valoresIniciales: ValoresVariables = {};
                      plantilla.variables.forEach((v) => {
                        valoresIniciales[v.name] = '';
                      });
                      setValores(valoresIniciales);
                    }}
                    className="text-theme-secondary hover:text-amber-400 transition-colors"
                  >
                    Generar otro documento con esta plantilla
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
