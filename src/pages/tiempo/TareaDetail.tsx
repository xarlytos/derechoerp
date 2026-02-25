import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Edit2, Trash2, CheckCircle, Clock, Calendar, 
  Flag, User, Briefcase, Tag, MessageSquare, Plus, X,
  CheckCircle2, AlertCircle, Loader2, Send, History,
  FileText, MoreHorizontal, ChevronDown, ChevronUp
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { useTareas } from '@/hooks/useTareas';
import { tareaService, type Tarea, type ComentarioTarea, type EstadoTarea } from '@/services/tareaService';
import type { UserRole } from '@/types/roles';

const ESTADOS_CONFIG: Record<EstadoTarea, { label: string; color: string; bgColor: string; icon: typeof CheckCircle }> = {
  PENDIENTE: { label: 'Pendiente', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: Clock },
  EN_PROGRESO: { label: 'En Progreso', color: 'text-blue-400', bgColor: 'bg-blue-500/20', icon: Loader2 },
  COMPLETADA: { label: 'Completada', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', icon: CheckCircle2 },
  CANCELADA: { label: 'Cancelada', color: 'text-slate-400', bgColor: 'bg-slate-500/20', icon: X },
  VENCIDA: { label: 'Vencida', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: AlertCircle },
};

const PRIORIDADES_CONFIG: Record<string, { label: string; color: string }> = {
  BAJA: { label: 'Baja', color: 'text-emerald-400' },
  MEDIA: { label: 'Media', color: 'text-amber-400' },
  ALTA: { label: 'Alta', color: 'text-orange-400' },
  URGENTE: { label: 'Urgente', color: 'text-red-400' },
};

export default function TareaDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { role } = useRole();
  const { deleteTarea, completeTarea, addComentario } = useTareas();
  
  const [tarea, setTarea] = useState<Tarea | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [comentario, setComentario] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  const [activeTab, setActiveTab] = useState<'detalles' | 'comentarios' | 'historial'>('detalles');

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

  const loadTarea = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await tareaService.obtenerTarea(id);
      setTarea(data);
    } catch (error) {
      console.error('Error cargando tarea:', error);
      showToast('Error al cargar la tarea', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTarea();
  }, [loadTarea]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await deleteTarea(id);
      showToast('Tarea eliminada correctamente');
      setTimeout(() => navigate('/tiempo/tareas'), 1000);
    } catch (error) {
      console.error('Error eliminando tarea:', error);
      showToast('Error al eliminar la tarea', 'error');
      setIsDeleting(false);
    }
  };

  const handleComplete = async () => {
    if (!id) return;
    try {
      await completeTarea(id);
      showToast('Tarea completada correctamente');
      await loadTarea();
    } catch (error) {
      console.error('Error completando tarea:', error);
      showToast('Error al completar la tarea', 'error');
    }
  };

  const handleAddComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !comentario.trim()) return;
    
    setIsSubmittingComment(true);
    try {
      await addComentario(id, comentario);
      setComentario('');
      showToast('Comentario agregado');
      await loadTarea();
    } catch (error) {
      console.error('Error agregando comentario:', error);
      showToast('Error al agregar comentario', 'error');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleStatusChange = async (nuevoEstado: EstadoTarea) => {
    if (!id || !tarea) return;
    try {
      await tareaService.actualizarTarea(id, { estado: nuevoEstado });
      showToast(`Estado cambiado a ${ESTADOS_CONFIG[nuevoEstado].label}`);
      await loadTarea();
      setShowStatusMenu(false);
    } catch (error) {
      console.error('Error cambiando estado:', error);
      showToast('Error al cambiar el estado', 'error');
    }
  };

  const canEdit = () => {
    if (!tarea) return false;
    const currentUser = getCurrentUserId(role);
    if (role === 'super_admin' || role === 'socio') return true;
    if (role === 'abogado_senior') {
      return tarea.asignadoAId === currentUser || tarea.creadoPorId === currentUser;
    }
    return tarea.asignadoAId === currentUser;
  };

  const canDelete = () => {
    return role === 'super_admin' || role === 'socio';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No definida';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDueStatus = () => {
    if (!tarea?.fechaVencimiento || tarea.estado === 'COMPLETADA') return null;
    const due = new Date(tarea.fechaVencimiento);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    
    const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: `Vencida hace ${Math.abs(diffDays)} días`, color: 'text-red-400', bgColor: 'bg-red-500/20' };
    if (diffDays === 0) return { text: 'Vence hoy', color: 'text-red-400', bgColor: 'bg-red-500/20' };
    if (diffDays === 1) return { text: 'Vence mañana', color: 'text-amber-400', bgColor: 'bg-amber-500/20' };
    if (diffDays <= 3) return { text: `Vence en ${diffDays} días`, color: 'text-amber-400', bgColor: 'bg-amber-500/20' };
    return { text: `Vence en ${diffDays} días`, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' };
  };

  if (isLoading) {
    return (
      <AppLayout title="Detalle de Tarea">
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 text-accent animate-spin" />
          </div>
        </main>
      </AppLayout>
    );
  }

  if (!tarea) {
    return (
      <AppLayout title="Tarea no encontrada">
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto text-center"
          >
            <div className="w-20 h-20 mx-auto mb-6 bg-theme-tertiary rounded-full flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-theme-tertiary" />
            </div>
            <h2 className="text-2xl font-bold text-theme-primary mb-2">Tarea no encontrada</h2>
            <p className="text-theme-secondary mb-6">La tarea que buscas no existe o ha sido eliminada.</p>
            <button
              onClick={() => navigate('/tiempo/tareas')}
              className="px-6 py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors"
            >
              Volver a Tareas
            </button>
          </motion.div>
        </main>
      </AppLayout>
    );
  }

  const estadoConfig = ESTADOS_CONFIG[tarea.estado];
  const prioridadConfig = PRIORIDADES_CONFIG[tarea.prioridad];
  const dueStatus = getDueStatus();
  const EstadoIcon = estadoConfig.icon;

  return (
    <AppLayout title={tarea.titulo} subtitle={`Tarea #${tarea.id}`}>
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-theme-primary">
        {/* Header con acciones */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between flex-wrap gap-4"
        >
          <button
            onClick={() => navigate('/tiempo/tareas')}
            className="flex items-center gap-2 text-theme-secondary hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Tareas</span>
          </button>

          <div className="flex items-center gap-2">
            {tarea.estado !== 'COMPLETADA' && (
              <button
                onClick={handleComplete}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                Completar
              </button>
            )}
            
            {canEdit() && (
              <button
                onClick={() => navigate(`/tiempo/tareas/${tarea.id}/editar`)}
                className="flex items-center gap-2 px-4 py-2 bg-accent/20 text-accent rounded-xl hover:bg-accent/30 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                Editar
              </button>
            )}
            
            {canDelete() && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl hover:bg-red-500/30 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card principal */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-theme-card border border-theme rounded-2xl overflow-hidden"
            >
              {/* Header de la tarea */}
              <div className="p-6 border-b border-theme">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 ${estadoConfig.bgColor} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                    <EstadoIcon className={`w-7 h-7 ${estadoConfig.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-bold text-theme-primary mb-2">{tarea.titulo}</h1>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-3 py-1 ${estadoConfig.bgColor} ${estadoConfig.color} rounded-lg text-sm font-medium`}>
                        {estadoConfig.label}
                      </span>
                      <span className={`px-3 py-1 bg-theme-tertiary ${prioridadConfig.color} rounded-lg text-sm font-medium`}>
                        Prioridad {prioridadConfig.label}
                      </span>
                      {dueStatus && (
                        <span className={`px-3 py-1 ${dueStatus.bgColor} ${dueStatus.color} rounded-lg text-sm font-medium`}>
                          {dueStatus.text}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-theme">
                <div className="flex">
                  {(['detalles', 'comentarios', 'historial'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === tab
                          ? 'border-accent text-accent'
                          : 'border-transparent text-theme-secondary hover:text-theme-primary'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      {tab === 'comentarios' && tarea.comentarios?.length > 0 && (
                        <span className="ml-2 px-2 py-0.5 bg-accent/20 text-accent rounded-full text-xs">
                          {tarea.comentarios.length}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contenido de tabs */}
              <div className="p-6">
                <AnimatePresence mode="wait">
                  {activeTab === 'detalles' && (
                    <motion.div
                      key="detalles"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      {/* Descripción */}
                      <div>
                        <h3 className="text-sm font-medium text-theme-secondary mb-2 flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Descripción
                        </h3>
                        <p className="text-theme-primary whitespace-pre-wrap">
                          {tarea.descripcion || 'Sin descripción'}
                        </p>
                      </div>

                      {/* Grid de información */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                          <div className="flex items-center gap-2 text-theme-secondary text-sm mb-1">
                            <User className="w-4 h-4" /> Asignado a
                          </div>
                          <div className="text-theme-primary font-medium">
                            {tarea.asignadoA?.nombre} {tarea.asignadoA?.apellido1}
                          </div>
                        </div>

                        <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                          <div className="flex items-center gap-2 text-theme-secondary text-sm mb-1">
                            <User className="w-4 h-4" /> Creado por
                          </div>
                          <div className="text-theme-primary font-medium">
                            {tarea.creadoPor?.nombre} {tarea.creadoPor?.apellido1}
                          </div>
                        </div>

                        <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                          <div className="flex items-center gap-2 text-theme-secondary text-sm mb-1">
                            <Calendar className="w-4 h-4" /> Fecha de vencimiento
                          </div>
                          <div className="text-theme-primary font-medium">
                            {tarea.fechaVencimiento 
                              ? formatDate(tarea.fechaVencimiento)
                              : 'Sin fecha de vencimiento'
                            }
                          </div>
                        </div>

                        <div className="p-4 bg-theme-tertiary/30 rounded-xl">
                          <div className="flex items-center gap-2 text-theme-secondary text-sm mb-1">
                            <History className="w-4 h-4" /> Creado el
                          </div>
                          <div className="text-theme-primary font-medium">
                            {formatDate(tarea.createdAt)}
                          </div>
                        </div>
                      </div>

                      {/* Expediente */}
                      {tarea.expediente && (
                        <div className="p-4 bg-accent/10 border border-accent/30 rounded-xl">
                          <div className="flex items-center gap-2 text-accent text-sm mb-2">
                            <Briefcase className="w-4 h-4" /> Expediente Relacionado
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-theme-primary font-medium">
                                {tarea.expediente.numeroExpediente}
                              </div>
                              {tarea.expediente.cliente && (
                                <div className="text-theme-secondary text-sm">
                                  Cliente: {tarea.expediente.cliente.nombre}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => navigate(`/core/expedientes/${tarea.expediente?.id}`)}
                              className="px-4 py-2 bg-accent text-slate-950 text-sm font-medium rounded-lg hover:bg-amber-400 transition-colors"
                            >
                              Ver Expediente
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      {tarea.tags && tarea.tags.length > 0 && (
                        <div>
                          <h3 className="text-sm font-medium text-theme-secondary mb-2 flex items-center gap-2">
                            <Tag className="w-4 h-4" /> Etiquetas
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {tarea.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-theme-tertiary text-theme-secondary rounded-lg text-sm"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'comentarios' && (
                    <motion.div
                      key="comentarios"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      {/* Formulario de comentario */}
                      <form onSubmit={handleAddComentario} className="flex gap-3">
                        <div className="flex-1">
                          <textarea
                            value={comentario}
                            onChange={(e) => setComentario(e.target.value)}
                            placeholder="Escribe un comentario..."
                            rows={2}
                            className="w-full px-4 py-3 bg-theme-tertiary/50 border border-theme rounded-xl text-theme-primary placeholder-theme-tertiary focus:outline-none focus:border-accent transition-colors resize-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isSubmittingComment || !comentario.trim()}
                          className="px-4 py-3 bg-accent text-slate-950 font-medium rounded-xl hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmittingComment ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <Send className="w-5 h-5" />
                          )}
                        </button>
                      </form>

                      {/* Lista de comentarios */}
                      <div className="space-y-4">
                        {tarea.comentarios?.length === 0 ? (
                          <div className="text-center py-8 text-theme-secondary">
                            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p>No hay comentarios aún</p>
                            <p className="text-sm opacity-70">Sé el primero en comentar</p>
                          </div>
                        ) : (
                          tarea.comentarios?.map((comentario) => (
                            <motion.div
                              key={comentario.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-4 bg-theme-tertiary/30 rounded-xl"
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center flex-shrink-0">
                                  <User className="w-5 h-5 text-accent" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-medium text-theme-primary">
                                      {comentario.autor?.nombre} {comentario.autor?.apellido1}
                                    </span>
                                    <span className="text-xs text-theme-tertiary">
                                      {formatDate(comentario.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-theme-secondary">{comentario.contenido}</p>
                                </div>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'historial' && (
                    <motion.div
                      key="historial"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8 text-theme-secondary"
                    >
                      <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>Historial de cambios</p>
                      <p className="text-sm opacity-70">Esta función estará disponible próximamente</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Cambiar estado */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-theme-card border border-theme rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-theme-secondary mb-4">Cambiar Estado</h3>
              <div className="relative">
                <button
                  onClick={() => setShowStatusMenu(!showStatusMenu)}
                  className={`w-full flex items-center justify-between px-4 py-3 ${estadoConfig.bgColor} ${estadoConfig.color} rounded-xl font-medium`}
                >
                  <span className="flex items-center gap-2">
                    <EstadoIcon className="w-4 h-4" />
                    {estadoConfig.label}
                  </span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showStatusMenu ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showStatusMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-theme-card border border-theme rounded-xl overflow-hidden shadow-lg z-10"
                    >
                      {Object.entries(ESTADOS_CONFIG).map(([estado, config]) => {
                        const Icon = config.icon;
                        return (
                          <button
                            key={estado}
                            onClick={() => handleStatusChange(estado as EstadoTarea)}
                            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-theme-tertiary/50 transition-colors ${
                              tarea.estado === estado ? 'bg-accent/10' : ''
                            }`}
                          >
                            <Icon className={`w-4 h-4 ${config.color}`} />
                            <span className={config.color}>{config.label}</span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Información rápida */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-theme-card border border-theme rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-theme-secondary mb-4">Información</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-theme-tertiary mb-1">ID de Tarea</div>
                  <div className="text-theme-primary font-mono text-sm">#{tarea.id}</div>
                </div>
                <div>
                  <div className="text-xs text-theme-tertiary mb-1">Última actualización</div>
                  <div className="text-theme-primary text-sm">{formatDate(tarea.updatedAt)}</div>
                </div>
                {tarea.completadaEn && (
                  <div>
                    <div className="text-xs text-theme-tertiary mb-1">Completada el</div>
                    <div className="text-emerald-400 text-sm">{formatDate(tarea.completadaEn)}</div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Acciones rápidas */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-theme-card border border-theme rounded-2xl p-6"
            >
              <h3 className="text-sm font-medium text-theme-secondary mb-4">Acciones Rápidas</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/tiempo/tareas/nueva')}
                  className="w-full flex items-center gap-2 px-4 py-2 bg-theme-tertiary text-theme-primary rounded-xl hover:bg-theme-hover transition-colors text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Nueva Tarea
                </button>
                <button
                  onClick={() => navigate('/tiempo/tracking')}
                  className="w-full flex items-center gap-2 px-4 py-2 bg-theme-tertiary text-theme-primary rounded-xl hover:bg-theme-hover transition-colors text-sm"
                >
                  <Clock className="w-4 h-4" />
                  Registrar Tiempo
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Modal de confirmación de eliminación */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowDeleteConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-theme-card border border-theme rounded-2xl w-full max-w-md p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-theme-primary">¿Eliminar tarea?</h3>
                    <p className="text-sm text-theme-secondary">Esta acción no se puede deshacer.</p>
                  </div>
                </div>
                
                <p className="text-theme-secondary mb-6">
                  ¿Estás seguro de que quieres eliminar la tarea "<span className="text-theme-primary font-medium">{tarea.titulo}</span>"?
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-4 py-3 bg-theme-tertiary text-theme-primary font-medium rounded-xl hover:bg-theme-hover transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-3 bg-red-500 text-white font-medium rounded-xl hover:bg-red-400 transition-colors disabled:opacity-50"
                  >
                    {isDeleting ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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
