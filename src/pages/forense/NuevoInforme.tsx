// M12 - Biblioteca Forense: Nuevo Informe Pericial
// Formulario para crear nuevos informes periciales

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Save, FileText, User, Briefcase, Calendar,
  DollarSign, AlertCircle, CheckCircle, X
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { 
  forenseService,
  TipoInforme,
  CrearInformePericialDTO 
} from '@/services/forenseService';
import { clienteService } from '@/services/clienteService';
import { expedienteService } from '@/services/expedienteService';
import { authService } from '@/services/authService';
import { toast } from 'sonner';

interface Cliente {
  id: string;
  nombre: string;
  apellidos?: string;
}

interface Expediente {
  id: string;
  referencia: string;
  titulo?: string;
}

interface Usuario {
  id: string;
  nombre: string;
  apellidos?: string;
  email: string;
}

const tiposInforme: { value: TipoInforme; label: string; descripcion: string }[] = [
  { 
    value: 'documentoscopia', 
    label: 'Documentoscopia', 
    descripcion: 'Análisis de autenticidad de documentos'
  },
  { 
    value: 'caligrafia', 
    label: 'Caligrafía', 
    descripcion: 'Estudio de escritura y firmas manuscritas'
  },
  { 
    value: 'documento', 
    label: 'Análisis Documental', 
    descripcion: 'Examen detallado de documentos'
  },
  { 
    value: 'firma', 
    label: 'Análisis de Firma', 
    descripcion: 'Verificación de firmas digitales y manuscritas'
  },
  { 
    value: 'otro', 
    label: 'Otro', 
    descripcion: 'Otros tipos de informes periciales'
  },
];

export default function NuevoInforme() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState<{
    tipo: TipoInforme;
    titulo: string;
    descripcion: string;
    clienteId: string;
    expedienteId: string;
    peritoId: string;
  }>({
    tipo: 'documentoscopia',
    titulo: '',
    descripcion: '',
    clienteId: '',
    expedienteId: '',
    peritoId: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  const cargarDatosIniciales = async () => {
    try {
      setLoadingData(true);
      
      // Cargar clientes
      const clientesData = await clienteService.getClientes({ limit: 100 });
      setClientes(clientesData.data || []);
      
      // Cargar expedientes
      const expedientesData = await expedienteService.getExpedientes({ limit: 100 });
      setExpedientes(expedientesData.data || []);
      
      // Cargar usuarios (peritos potenciales)
      const userData = await authService.getUsers();
      setUsuarios(userData || []);
      
      // Establecer perito por defecto (usuario actual)
      const currentUser = authService.getCurrentUser();
      if (currentUser?.id) {
        setFormData(prev => ({ ...prev, peritoId: currentUser.id }));
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      toast.error('Error al cargar datos iniciales');
    } finally {
      setLoadingData(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.titulo.trim()) {
      newErrors.titulo = 'El título es obligatorio';
    }
    
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es obligatoria';
    }
    
    if (!formData.peritoId) {
      newErrors.peritoId = 'Debes seleccionar un perito';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Por favor, corrige los errores del formulario');
      return;
    }

    try {
      setLoading(true);
      
      const datos: CrearInformePericialDTO = {
        tipo: formData.tipo,
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        peritoId: formData.peritoId,
      };
      
      if (formData.clienteId) datos.clienteId = formData.clienteId;
      if (formData.expedienteId) datos.expedienteId = formData.expedienteId;
      
      const nuevoInforme = await forenseService.crearInforme(datos);
      
      toast.success('Informe creado exitosamente');
      navigate(`/forense/informes/${nuevoInforme.id}`);
    } catch (error) {
      console.error('Error al crear informe:', error);
      toast.error('Error al crear el informe');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (loadingData) {
    return (
      <AppLayout title="Nuevo Informe">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
            <p className="mt-4 text-theme-secondary">Cargando datos...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Nuevo Informe Pericial" subtitle="Crear un nuevo informe pericial">
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/forense/informes')}
            className="flex items-center gap-2 text-theme-secondary hover:text-theme-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tipo de informe */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <h2 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" />
              Tipo de Informe
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tiposInforme.map((tipo) => (
                <button
                  key={tipo.value}
                  type="button"
                  onClick={() => handleChange('tipo', tipo.value)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    formData.tipo === tipo.value
                      ? 'border-accent bg-accent/10'
                      : 'border-theme hover:border-accent/50'
                  }`}
                >
                  <p className={`font-medium ${
                    formData.tipo === tipo.value ? 'text-accent' : 'text-theme-primary'
                  }`}>
                    {tipo.label}
                  </p>
                  <p className="text-sm text-theme-secondary mt-1">{tipo.descripcion}</p>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Información básica */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <h2 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" />
              Información del Informe
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Título *
                </label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => handleChange('titulo', e.target.value)}
                  placeholder="Ej: Informe de Documentoscopia - Contrato sospechoso"
                  className={`w-full px-4 py-3 bg-theme-tertiary border rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent ${
                    errors.titulo ? 'border-red-400' : 'border-theme'
                  }`}
                />
                {errors.titulo && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.titulo}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Descripción *
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => handleChange('descripcion', e.target.value)}
                  placeholder="Describe el objeto del informe y los documentos a analizar..."
                  rows={4}
                  className={`w-full px-4 py-3 bg-theme-tertiary border rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent resize-none ${
                    errors.descripcion ? 'border-red-400' : 'border-theme'
                  }`}
                />
                {errors.descripcion && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.descripcion}
                  </p>
                )}
              </div>
            </div>
          </motion.div>

          {/* Asignación */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-theme-card border border-theme rounded-xl p-6"
          >
            <h2 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-accent" />
              Asignación
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Cliente (opcional)
                </label>
                <select
                  value={formData.clienteId}
                  onChange={(e) => handleChange('clienteId', e.target.value)}
                  className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-accent"
                >
                  <option value="">Seleccionar cliente...</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombre} {cliente.apellidos || ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Expediente (opcional)
                </label>
                <select
                  value={formData.expedienteId}
                  onChange={(e) => handleChange('expedienteId', e.target.value)}
                  className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-accent"
                >
                  <option value="">Seleccionar expediente...</option>
                  {expedientes.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.referencia} - {exp.titulo || 'Sin título'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Perito Asignado *
                </label>
                <select
                  value={formData.peritoId}
                  onChange={(e) => handleChange('peritoId', e.target.value)}
                  className={`w-full px-4 py-3 bg-theme-tertiary border rounded-lg text-theme-primary focus:outline-none focus:border-accent ${
                    errors.peritoId ? 'border-red-400' : 'border-theme'
                  }`}
                >
                  <option value="">Seleccionar perito...</option>
                  {usuarios.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.nombre} {user.apellidos || ''} ({user.email})
                    </option>
                  ))}
                </select>
                {errors.peritoId && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.peritoId}
                  </p>
                )}
              </div>
            </div>
          </motion.div>

          {/* Acciones */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-4 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Creando...' : 'Crear Informe'}
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/forense/informes')}
              disabled={loading}
              className="px-8 py-4 border border-theme text-theme-secondary rounded-xl hover:bg-theme-tertiary transition-colors"
            >
              Cancelar
            </button>
          </motion.div>
        </form>
      </div>
    </AppLayout>
  );
}
