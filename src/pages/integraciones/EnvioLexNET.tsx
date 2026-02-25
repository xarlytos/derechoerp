// M13 - Integraciones: Envío a LexNET
// Formulario específico para enviar comunicaciones a LexNET - CONECTADO AL BACKEND

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Send, ArrowLeft, Building2, FileText, Upload, 
  CheckCircle, AlertCircle, Paperclip, X
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { integracionesService, type Integracion } from '@/services/integracionesService';
import { toast } from 'sonner';

interface Adjunto {
  id: string;
  nombre: string;
  tamano: number;
  tipo: string;
}

export default function EnvioLexNET() {
  const navigate = useNavigate();
  const [integracion, setIntegracion] = useState<Integracion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [paso, setPaso] = useState(1);
  const [adjuntos, setAdjuntos] = useState<Adjunto[]>([]);

  const [formData, setFormData] = useState({
    organismo: '',
    tipoOrganismo: 'juzgado',
    expediente: '',
    asunto: '',
    contenido: '',
    urgente: false,
    certificada: true,
  });

  // Cargar integración LexNET
  useEffect(() => {
    cargarIntegracion();
  }, []);

  const cargarIntegracion = async () => {
    try {
      setCargando(true);
      const integraciones = await integracionesService.getIntegraciones({ tipo: 'LEXNET' });
      
      if (integraciones.length > 0) {
        setIntegracion(integraciones[0]);
      } else {
        // Crear si no existe
        const catalogo = await integracionesService.getCatalogo();
        const lexnet = catalogo.find(i => i.tipo === 'LEXNET');
        if (lexnet) {
          const nueva = await integracionesService.createIntegracion({
            tipo: 'LEXNET',
            nombre: lexnet.nombre,
            descripcion: lexnet.descripcion,
            icono: lexnet.icono,
            color: lexnet.color,
          });
          setIntegracion(nueva);
        }
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error('Error al cargar LexNET');
    } finally {
      setCargando(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const nuevosAdjuntos: Adjunto[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      nombre: file.name,
      tamano: file.size,
      tipo: file.type,
    }));

    setAdjuntos(prev => [...prev, ...nuevosAdjuntos]);
  };

  const removeAdjunto = (id: string) => {
    setAdjuntos(prev => prev.filter(a => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!integracion) return;

    try {
      setEnviando(true);
      await integracionesService.createComunicacionLexnet(integracion.id, {
        tipo: 'ENVIADO',
        organismo: formData.organismo,
        expedienteNumero: formData.expediente,
        asunto: formData.asunto,
        contenido: formData.contenido,
        adjuntos: adjuntos.map(a => a.nombre),
      });

      toast.success('Comunicación enviada exitosamente a LexNET');
      setPaso(3); // Ir a confirmación
    } catch (error: any) {
      console.error('Error al enviar:', error);
      toast.error('Error al enviar: ' + error.message);
    } finally {
      setEnviando(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (cargando) {
    return (
      <AppLayout title="Envío a LexNET" subtitle="Nueva comunicación judicial">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-theme-secondary">Cargando...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Envío a LexNET" subtitle="Nueva comunicación judicial">
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/integraciones/lexnet')}
            className="p-2 hover:bg-theme-tertiary rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-theme-primary">Envío a LexNET</h1>
              <p className="text-sm text-theme-secondary">Nueva comunicación judicial</p>
            </div>
          </div>
        </div>

        {/* Wizard Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 ${paso >= 1 ? 'text-accent' : 'text-theme-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                paso >= 1 ? 'bg-accent text-white' : 'bg-theme-tertiary text-theme-muted'
              }`}>
                1
              </div>
              <span className="text-sm hidden sm:block">Destino</span>
            </div>
            <div className="w-12 h-0.5 bg-theme-tertiary" />
            <div className={`flex items-center gap-2 ${paso >= 2 ? 'text-accent' : 'text-theme-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                paso >= 2 ? 'bg-accent text-white' : 'bg-theme-tertiary text-theme-muted'
              }`}>
                2
              </div>
              <span className="text-sm hidden sm:block">Contenido</span>
            </div>
            <div className="w-12 h-0.5 bg-theme-tertiary" />
            <div className={`flex items-center gap-2 ${paso >= 3 ? 'text-accent' : 'text-theme-muted'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                paso >= 3 ? 'bg-accent text-white' : 'bg-theme-tertiary text-theme-muted'
              }`}>
                3
              </div>
              <span className="text-sm hidden sm:block">Confirmación</span>
            </div>
          </div>
        </div>

        {/* Paso 1: Destino */}
        {paso === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <h2 className="text-lg font-semibold text-theme-primary mb-6">Destino de la comunicación</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Tipo de organismo *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['juzgado', 'audiencia', 'tribunal'].map((tipo) => (
                    <button
                      key={tipo}
                      onClick={() => setFormData({ ...formData, tipoOrganismo: tipo })}
                      className={`py-3 px-4 rounded-xl border transition-all capitalize ${
                        formData.tipoOrganismo === tipo
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-theme hover:border-accent/50'
                      }`}
                    >
                      {tipo}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Organismo destino *
                </label>
                <select
                  value={formData.organismo}
                  onChange={(e) => setFormData({ ...formData, organismo: e.target.value })}
                  className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                >
                  <option value="">Selecciona un organismo</option>
                  <option>Juzgado de Primera Instancia nº 1 - Madrid</option>
                  <option>Juzgado de Primera Instancia nº 2 - Madrid</option>
                  <option>Audiencia Provincial - Madrid</option>
                  <option>Juzgado de lo Social nº 5 - Madrid</option>
                  <option>Juzgado de lo Mercantil - Barcelona</option>
                  <option>Audiencia Nacional</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Número de expediente
                </label>
                <input
                  type="text"
                  value={formData.expediente}
                  onChange={(e) => setFormData({ ...formData, expediente: e.target.value })}
                  placeholder="EXP-2024-XXX"
                  className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                />
              </div>

              <div className="flex items-center gap-4 pt-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.urgente}
                    onChange={(e) => setFormData({ ...formData, urgente: e.target.checked })}
                    className="w-4 h-4 rounded border-theme text-accent focus:ring-accent"
                  />
                  <span className="text-sm text-theme-secondary">Marcar como urgente</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.certificada}
                    onChange={(e) => setFormData({ ...formData, certificada: e.target.checked })}
                    className="w-4 h-4 rounded border-theme text-accent focus:ring-accent"
                  />
                  <span className="text-sm text-theme-secondary">Envío certificado</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setPaso(2)}
                disabled={!formData.organismo}
                className="px-6 py-3 bg-accent text-white rounded-xl hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continuar
              </button>
            </div>
          </motion.div>
        )}

        {/* Paso 2: Contenido */}
        {paso === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <h2 className="text-lg font-semibold text-theme-primary mb-6">Contenido de la comunicación</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Asunto *
                </label>
                <input
                  type="text"
                  required
                  value={formData.asunto}
                  onChange={(e) => setFormData({ ...formData, asunto: e.target.value })}
                  placeholder="Asunto de la comunicación"
                  className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Contenido *
                </label>
                <textarea
                  required
                  value={formData.contenido}
                  onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
                  placeholder="Escribe el contenido de la comunicación judicial..."
                  rows={8}
                  className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary resize-none"
                />
              </div>

              {/* Adjuntos */}
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Documentos adjuntos
                </label>
                
                <div className="border-2 border-dashed border-theme rounded-xl p-6 text-center hover:border-accent/50 transition-colors">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-10 h-10 text-theme-muted mx-auto mb-3" />
                    <p className="text-theme-secondary mb-1">Arrastra archivos o haz clic para subir</p>
                    <p className="text-xs text-theme-muted">PDF, DOC, DOCX, JPG, PNG (max. 10MB por archivo)</p>
                  </label>
                </div>

                {/* Lista de adjuntos */}
                {adjuntos.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {adjuntos.map((adjunto) => (
                      <div key={adjunto.id} className="flex items-center gap-3 p-3 bg-theme-tertiary rounded-lg">
                        <FileText className="w-5 h-5 text-theme-muted" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-theme-primary truncate">{adjunto.nombre}</p>
                          <p className="text-xs text-theme-muted">{formatFileSize(adjunto.tamano)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAdjunto(adjunto.id)}
                          className="p-1 hover:bg-red-500/20 hover:text-red-400 rounded transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setPaso(1)}
                  className="flex-1 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  disabled={enviando || !formData.asunto || !formData.contenido}
                  className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {enviando ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Enviar a LexNET
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Paso 3: Confirmación */}
        {paso === 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-theme-card border border-theme rounded-xl p-8 text-center"
          >
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-theme-primary mb-2">
              ¡Comunicación enviada!
            </h2>
            <p className="text-theme-secondary mb-6">
              Tu comunicación ha sido enviada exitosamente a LexNET.<br />
              Recibirás una confirmación cuando sea entregada al organismo.
            </p>

            <div className="bg-theme-tertiary rounded-xl p-4 mb-6 text-left max-w-md mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-theme-muted" />
                <span className="text-sm text-theme-secondary">{formData.organismo}</span>
              </div>
              {formData.expediente && (
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-theme-muted" />
                  <span className="text-sm text-theme-secondary">{formData.expediente}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-theme-muted" />
                <span className="text-sm text-theme-secondary">{adjuntos.length} adjuntos</span>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/integraciones/lexnet')}
                className="px-6 py-3 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary"
              >
                Ver bandeja
              </button>
              <button
                onClick={() => {
                  setPaso(1);
                  setFormData({
                    organismo: '',
                    tipoOrganismo: 'juzgado',
                    expediente: '',
                    asunto: '',
                    contenido: '',
                    urgente: false,
                    certificada: true,
                  });
                  setAdjuntos([]);
                }}
                className="px-6 py-3 bg-accent text-white rounded-xl hover:bg-accent-hover"
              >
                Nueva comunicación
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
