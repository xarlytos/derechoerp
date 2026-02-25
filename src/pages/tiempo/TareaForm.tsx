import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Save, X, Calendar, Flag, Briefcase, 
  User, Tag, AlertCircle, CheckCircle, Clock,
  FileText, ChevronDown, Loader2
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { useTareas } from '@/hooks/useTareas';
import { tareaService, type Tarea, type PrioridadTarea, type EstadoTarea } from '@/services/tareaService';
import type { UserRole } from '@/types/roles';

// Simulación de usuarios para asignación
const USUARIOS_MOCK = [
  { id: 'super_admin', nombre: 'Administrador', apellido1: 'Sistema', rol: 'super_admin' as UserRole },
  { id: 'socio_1', nombre: 'Carlos', apellido1: 'Martínez', rol: 'socio' as UserRole },
  { id: 'abogado_senior_1', nombre: 'María', apellido1: 'García', rol: 'abogado_senior' as UserRole },
  { id: 'abogado_junior_1', nombre: 'Juan', apellido1: 'López', rol: 'abogado_junior' as UserRole },
  { id: 'paralegal_1', nombre: 'Ana', apellido1: 'Rodríguez', rol: 'paralegal' as UserRole },
  { id: 'secretario_1', nombre: 'Pedro', apellido1: 'Sánchez', rol: 'secretario' as UserRole },
];

// Simulación de expedientes
const EXPEDIENTES_MOCK = [
  { id: 'exp-001', numeroExpediente: 'EXP-2026-001', titulo: 'Contrato TechCorp SL', cliente: 'TechCorp SL' },
  { id: 'exp-002', numeroExpediente: 'EXP-2026-002', titulo: 'Demanda Laboral María García', cliente: 'María García' },
  { id: 'exp-003', numeroExpediente: 'EXP-2026-003', titulo: 'Fusión InnovateLab SA', cliente: 'InnovateLab SA' },
  { id: 'exp-004', numeroExpediente: 'EXP-2026-004', titulo: 'Propiedad Intelectual GlobalTech', cliente: 'GlobalTech Inc' },
];

const PRIORIDADES: { value: PrioridadTarea; label: string; color: string; bgColor: string }[] = [
  { value: 'BAJA', label: 'Baja', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  { value: 'MEDIA', label: 'Media', color: 'text-amber-400', bgColor: 'bg-amber-500/20' },
  { value: 'ALTA', label: 'Alta', color: 'text-orange-400', bgColor: 'bg-orange-500/20' },
  { value: 'URGENTE', label: 'Urgente', color: 'text-red-400', bgColor: 'bg-red-500/20' },
];

const ESTADOS: { value: EstadoTarea; label: string; color: string; bgColor: string }[] = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'text-amber-400', bgColor: 'bg-amber-500/20' },
  { value: 'EN_PROGRESO', label: 'En Progreso', color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
  { value: 'COMPLETADA', label: 'Completada', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
  { value: 'CANCELADA', label: 'Cancelada', color: 'text-slate-400', bgColor: 'bg-slate-500/20' },
];

export default function TareaForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { role } = useRole();
  const { createTarea, updateTarea } = useTareas();
  
  const isEditing = !!id;
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    prioridad: 'MEDIA' as PrioridadTarea,
    estado: 'PENDIENTE' as EstadoTarea,
    fechaVencimiento: '',
    asignadoAId: '',
    expedienteId: '',
    tags: [] as string[],
    tagInput: '',
  });

  // Cargar tarea existente si estamos editando
  useEffect(() => {
    if (isEditing && id) {
      loadTarea(id);
    } else {
      // Valores por defecto para nueva tarea
      const hoy = new Date();
      const unaSemana = new Date(hoy.getTime() + 7 * 24 * 60 * 60 * 1000);
      setFormData(prev => ({
        ...prev,
        fechaVencimiento: unaSemana.toISOString().split('T')[0],
        asignadoAId: getCurrentUserId(role),
      }));
    }
  }, [id, isEditing, role]);

  const getCurrentUserId = (userRole: UserRole): string => {
    const userIds: Record<UserRole, string> = {
      super_admin: 'super_admin',
      socio: 'socio_1',
      abogado_senior: 'abogado_senior_1',
      abogado_junior: 'abogado_junior_1',
      paralegal: 'paralegal_1',
      secretario: 'secretario_1',
      administrador: 'administrador_1',
      contador: 'contador_1',
      recepcionista: 'recepcionista_1',
    };
    return userIds[userRole] || 'unknown';
  };

  const loadTarea = async (tareaId: string) => {
    setIsLoading(true);
    try {
      const tarea = await tareaService.obtenerTarea(tareaId);
      setFormData({
        titulo: tarea.titulo,
        descripcion: tarea.descripcion || '',
        prioridad: tarea.prioridad,
        estado: tarea.estado,
        fechaVencimiento: tarea.fechaVencimiento ? tarea.fechaVencimiento.split('T')[0] : '',
        asignadoAId: tarea.asignadoAId,
        expedienteId: tarea.expedienteId || '',
        tags: tarea.tags || [],
        tagInput: '',
      });
    } catch (error) {
      console.error('Error cargando tarea:', error);
      showToast('Error al cargar la tarea', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.titulo.trim()) {
      showToast('El título es obligatorio', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const data = {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        prioridad: formData.prioridad,
        estado: formData.estado,
        fechaVencimiento: formData.fechaVencimiento || undefined,
        asignadoAId: formData.asignadoAId || undefined,
        expedienteId: formData.expedienteId || undefined,
        tags: formData.tags,
      };

      if (isEditing && id) {
        await updateTarea(id, data);
        showToast('Tarea actualizada correctamente');
      } else {
        await createTarea(data);
        showToast('Tarea creada correctamente');
      }

      // Redirigir después de guardar
      setTimeout(() => {
        navigate('/tiempo/tareas');
      }, 1000);
    } catch (error) {
      console.error('Error guardando tarea:', error);
      showToast('Error al guardar la tarea', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTag = () => {
    if (formData.tagInput.trim() && !formData.tags.includes(formData.tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, prev.tagInput.trim()],
        tagInput: '',
      }));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const getUsuariosDisponibles = () => {
    switch (role) {
      case 'super_admin':
      case 'socio':
        return USUARIOS_MOCK;
      case 'abogado_senior':
        return USUARIOS_MOCK.filter(u => 
          u.rol === 'abogado_junior' || u.rol === 'paralegal' || u.id === getCurrentUserId(role)
        );
      default:
        return USUARIOS_MOCK.filter(u => u.id === getCurrentUserId(role));
    }
  };

  const canAssignToOthers = role === 'super_admin' || role === 'socio' || role === 'abogado_senior';

  if (isLoading) {
    return (
      <AppLayout title={isEditing ? 'Editar Tarea' : 'Nueva Tarea'}>
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
          </div>
        </main>
      </AppLayout>
    );
  }

  return (
    <AppLayout 
      title={isEditing ? 'Editar Tarea' : 'Nueva Tarea'}
      subtitle={isEditing ? `Modificando tarea #${id}` : 'Crear una nueva tarea'}
    >
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate('/tiempo/tareas')}
            className="flex items-center gap-2 text-theme-secondary hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Tareas</span>
          </button>
        </motion.div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-theme-card border border-theme rounded-2xl overflow-hidden">
            {/* Form Header */}
            <div className="p-6 border-b border-theme bg-gradient-to-r from-theme-tertiary/30 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-theme-primary">
                    {isEditing ? 'Editar Tarea' : 'Nueva Tarea'}
                  </h1>
                  <p className="text-sm text-theme-secondary">
                    {isEditing ? 'Actualiza los detalles de la tarea' : 'Completa la información para crear una nueva tarea'}
                  </p>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6 space-y-6">
              {/* Título */}
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Título <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData(prev => ({ ...prev, titulo: e.target.value }))}
                  placeholder="Ej: Revisar contrato de confidencialidad"
                  className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors"
                  required
                />
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                  placeholder="Describe los detalles de la tarea..."
                  rows={4}
                  className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors resize-none"
                />
              </div>

              {/* Grid de campos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Prioridad */}
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">
                    <Flag className="w-4 h-4 inline mr-1" /> Prioridad
                  </label>
                  <div className="relative">
                    <select
                      value={formData.prioridad}
                      onChange={(e) => setFormData(prev => ({ ...prev, prioridad: e.target.value as PrioridadTarea }))}
                      className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors appearance-none"
                    >
                      {PRIORIDADES.map(p => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary pointer-events-none" />
                  </div>
                </div>

                {/* Estado */}
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">
                    <Clock className="w-4 h-4 inline mr-1" /> Estado
                  </label>
                  <div className="relative">
                    <select
                      value={formData.estado}
                      onChange={(e) => setFormData(prev => ({ ...prev, estado: e.target.value as EstadoTarea }))}
                      className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors appearance-none"
                    >
                      {ESTADOS.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary pointer-events-none" />
                  </div>
                </div>

                {/* Fecha de vencimiento */}
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" /> Fecha de Vencimiento
                  </label>
                  <input
                    type="date"
                    value={formData.fechaVencimiento}
                    onChange={(e) => setFormData(prev => ({ ...prev, fechaVencimiento: e.target.value }))}
                    className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors"
                  />
                </div>

                {/* Asignado a */}
                <div>
                  <label className="block text-sm font-medium text-theme-primary mb-2">
                    <User className="w-4 h-4 inline mr-1" /> Asignado a
                  </label>
                  <div className="relative">
                    <select
                      value={formData.asignadoAId}
                      onChange={(e) => setFormData(prev => ({ ...prev, asignadoAId: e.target.value }))}
                      disabled={!canAssignToOthers}
                      className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">Seleccionar usuario...</option>
                      {getUsuariosDisponibles().map(u => (
                        <option key={u.id} value={u.id}>
                          {u.nombre} {u.apellido1} ({u.rol.replace('_', ' ')})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary pointer-events-none" />
                  </div>
                  {!canAssignToOthers && (
                    <p className="text-xs text-theme-tertiary mt-1">
                      Solo puedes asignarte tareas a ti mismo
                    </p>
                  )}
                </div>
              </div>

              {/* Expediente */}
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  <Briefcase className="w-4 h-4 inline mr-1" /> Expediente Relacionado
                </label>
                <div className="relative">
                  <select
                    value={formData.expedienteId}
                    onChange={(e) => setFormData(prev => ({ ...prev, expedienteId: e.target.value }))}
                    className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent transition-colors appearance-none"
                  >
                    <option value="">Sin expediente relacionado</option>
                    {EXPEDIENTES_MOCK.map(exp => (
                      <option key={exp.id} value={exp.id}>
                        {exp.numeroExpediente} - {exp.titulo} ({exp.cliente})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-tertiary pointer-events-none" />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-theme-primary mb-2">
                  <Tag className="w-4 h-4 inline mr-1" /> Etiquetas
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={formData.tagInput}
                    onChange={(e) => setFormData(prev => ({ ...prev, tagInput: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Añadir etiqueta..."
                    className="flex-1 px-4 py-2 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-4 py-2 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
                  >
                    Añadir
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-accent/20 text-accent rounded-lg text-sm"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-amber-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Form Footer */}
            <div className="p-6 border-t border-theme bg-theme-tertiary/20 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate('/tiempo/tareas')}
                className="px-6 py-3 bg-theme-tertiary text-theme-primary font-medium rounded-xl hover:bg-theme-hover transition-colors"
              >
                Cancelar
              </button>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {isEditing ? 'Guardar Cambios' : 'Crear Tarea'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.form>

        {/* Toast */}
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 ${
              toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'
            } text-slate-950 font-medium`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </main>
    </AppLayout>
  );
}
