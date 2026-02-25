import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Edit2, Trash2, Target, DollarSign, User,
  Calendar, Clock, CheckCircle, XCircle, Plus, Phone,
  Mail, MessageSquare, Users, FileText, AlertCircle,
  TrendingUp, TrendingDown
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, Badge, Tabs } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  crmService,
  type OportunidadBackend,
  type ActividadBackend,
} from '@/services/crmService';

const ETAPAS_LABELS: Record<string, string> = {
  'PROSPECTO': 'Prospecto',
  'CALIFICACION': 'Calificación',
  'PROPUESTA': 'Propuesta',
  'NEGOCIACION': 'Negociación',
  'CIERRE': 'Cierre',
};

const ESTADOS_LABELS: Record<string, string> = {
  'EN_PROCESO': 'En Proceso',
  'GANADA': 'Ganada',
  'PERDIDA': 'Perdida',
  'PAUSADA': 'Pausada',
};

const TIPOS_ACTIVIDAD: Record<string, string> = {
  'LLAMADA': 'Llamada',
  'EMAIL': 'Email',
  'REUNION': 'Reunión',
  'NOTA': 'Nota',
  'TAREA': 'Tarea',
};

const ESTADOS_VARIANTS: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
  'EN_PROCESO': 'info',
  'GANADA': 'success',
  'PERDIDA': 'error',
  'PAUSADA': 'warning',
};

interface Tab {
  id: string;
  label: string;
  badge?: number;
}

export default function OportunidadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [oportunidad, setOportunidad] = useState<OportunidadBackend | null>(null);
  const [actividades, setActividades] = useState<ActividadBackend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  
  // Modales
  const [showEditar, setShowEditar] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddActividad, setShowAddActividad] = useState(false);
  
  // Formularios
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    estado: 'EN_PROCESO',
    etapa: 'PROSPECTO',
    importe: '',
    probabilidad: '',
    fechaCierreEstimada: '',
  });

  const [nuevaActividad, setNuevaActividad] = useState({
    tipo: 'NOTA',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0],
    resultado: '',
    completada: false,
  });

  useEffect(() => {
    if (id) {
      loadOportunidad(id);
    }
  }, [id]);

  const loadOportunidad = async (oportunidadId: string) => {
    try {
      setIsLoading(true);
      const [oportunidadData, actividadesData] = await Promise.all([
        crmService.getOportunidadById(oportunidadId),
        crmService.getActividades({ oportunidadId }),
      ]);

      if (oportunidadData) {
        setOportunidad(oportunidadData);
        setFormData({
          titulo: oportunidadData.titulo,
          descripcion: oportunidadData.descripcion || '',
          estado: oportunidadData.estado,
          etapa: oportunidadData.etapa,
          importe: oportunidadData.importe.toString(),
          probabilidad: oportunidadData.probabilidad.toString(),
          fechaCierreEstimada: oportunidadData.fechaCierreEstimada?.split('T')[0] || '',
        });
      }
      setActividades(actividadesData);
    } catch (error) {
      console.error('Error cargando oportunidad:', error);
      showToast('Error al cargar la oportunidad', 'error');
      navigate('/crm/oportunidades');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!id || !oportunidad) return;

    try {
      await crmService.updateOportunidad(id, {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        estado: formData.estado as any,
        etapa: formData.etapa as any,
        importe: Number(formData.importe),
        probabilidad: Number(formData.probabilidad),
        fechaCierreEstimada: formData.fechaCierreEstimada || undefined,
      });
      showToast('Oportunidad actualizada correctamente', 'success');
      setShowEditar(false);
      if (id) loadOportunidad(id);
    } catch (error) {
      console.error('Error actualizando oportunidad:', error);
      showToast('Error al actualizar oportunidad', 'error');
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await crmService.deleteOportunidad(id);
      showToast('Oportunidad eliminada correctamente', 'success');
      navigate('/crm/oportunidades');
    } catch (error) {
      console.error('Error eliminando oportunidad:', error);
      showToast('Error al eliminar oportunidad', 'error');
    }
    setShowDeleteConfirm(false);
  };

  const handleAddActividad = async () => {
    if (!id || !nuevaActividad.descripcion.trim()) {
      showToast('La descripción es obligatoria', 'error');
      return;
    }

    try {
      await crmService.createActividad({
        oportunidadId: id,
        tipo: nuevaActividad.tipo as any,
        descripcion: nuevaActividad.descripcion,
        fecha: new Date(nuevaActividad.fecha).toISOString(),
        resultado: nuevaActividad.resultado,
        completada: nuevaActividad.completada,
      });
      showToast('Actividad añadida correctamente', 'success');
      setShowAddActividad(false);
      setNuevaActividad({
        tipo: 'NOTA',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0],
        resultado: '',
        completada: false,
      });
      if (id) {
        const actividadesData = await crmService.getActividades({ oportunidadId: id });
        setActividades(actividadesData);
      }
    } catch (error) {
      console.error('Error añadiendo actividad:', error);
      showToast('Error al añadir actividad', 'error');
    }
  };

  const toggleActividadCompletada = async (actividad: ActividadBackend) => {
    try {
      await crmService.updateActividad(actividad.id, {
        completada: !actividad.completada,
      });
      if (id) {
        const actividadesData = await crmService.getActividades({ oportunidadId: id });
        setActividades(actividadesData);
      }
      showToast('Actividad actualizada', 'success');
    } catch (error) {
      console.error('Error actualizando actividad:', error);
      showToast('Error al actualizar actividad', 'error');
    }
  };

  const tabs: Tab[] = [
    { id: 'info', label: 'Información' },
    { id: 'actividades', label: 'Actividades', badge: actividades.length },
  ];

  const getIconoActividad = (tipo: string) => {
    switch (tipo) {
      case 'LLAMADA': return <Phone className="w-4 h-4" />;
      case 'EMAIL': return <Mail className="w-4 h-4" />;
      case 'REUNION': return <Users className="w-4 h-4" />;
      case 'NOTA': return <FileText className="w-4 h-4" />;
      case 'TAREA': return <CheckCircle className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);

  if (isLoading) {
    return (
      <AppLayout title="Cargando...">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        </div>
      </AppLayout>
    );
  }

  if (!oportunidad) {
    return (
      <AppLayout title="Oportunidad no encontrada">
        <div className="p-6">
          <EmptyState
            title="Oportunidad no encontrada"
            description="La oportunidad que buscas no existe o ha sido eliminada."
            action={
              <Button onClick={() => navigate('/crm/oportunidades')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver a oportunidades
              </Button>
            }
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={oportunidad.titulo} subtitle="Detalle de oportunidad">
      <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => navigate('/crm/oportunidades')}
                className="text-theme-muted hover:text-theme-primary"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>

              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-theme-primary">{oportunidad.titulo}</h1>
                  <Badge variant={ESTADOS_VARIANTS[oportunidad.estado] || 'default'}>
                    {ESTADOS_LABELS[oportunidad.estado]}
                  </Badge>
                </div>
                <p className="text-theme-muted mt-1">
                  {oportunidad.lead?.nombre} {oportunidad.lead?.empresa && `- ${oportunidad.lead.empresa}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => setShowEditar(true)}
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Editar
              </Button>

              <Button
                variant="danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-theme-primary">{formatCurrency(oportunidad.importe)}</p>
                  <p className="text-xs text-theme-muted">Importe</p>
                </div>
              </div>
            </Card>

            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-theme-primary">{oportunidad.probabilidad}%</p>
                  <p className="text-xs text-theme-muted">Probabilidad</p>
                </div>
              </div>
            </Card>

            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-theme-primary">{ETAPAS_LABELS[oportunidad.etapa]}</p>
                  <p className="text-xs text-theme-muted">Etapa</p>
                </div>
              </div>
            </Card>

            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-theme-primary">
                    {oportunidad.usuario?.nombre || 'Sin asignar'}
                  </p>
                  <p className="text-xs text-theme-muted">Responsable</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

          {/* Contenido según tab */}
          <div className="mt-6">
            {activeTab === 'info' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Información General */}
                <Card className="!p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Información General</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-theme-muted mb-1">Título</p>
                      <p className="text-theme-primary">{oportunidad.titulo}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-theme-muted mb-1">Estado</p>
                        <Badge variant={ESTADOS_VARIANTS[oportunidad.estado] || 'default'}>
                          {ESTADOS_LABELS[oportunidad.estado]}
                        </Badge>
                      </div>

                      <div>
                        <p className="text-sm text-theme-muted mb-1">Etapa</p>
                        <p className="text-theme-primary">{ETAPAS_LABELS[oportunidad.etapa]}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-theme-muted mb-1">Descripción</p>
                      <p className="text-theme-secondary bg-theme-tertiary rounded-lg p-3">
                        {oportunidad.descripcion || 'Sin descripción'}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Información Financiera */}
                <Card className="!p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <DollarSign className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Información Financiera</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-theme-tertiary rounded-lg">
                      <span className="text-theme-secondary">Importe estimado</span>
                      <span className="text-lg font-bold text-emerald-400">{formatCurrency(oportunidad.importe)}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-theme-tertiary rounded-lg">
                      <span className="text-theme-secondary">Probabilidad de cierre</span>
                      <span className="text-lg font-bold text-blue-400">{oportunidad.probabilidad}%</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-theme-tertiary rounded-lg">
                      <span className="text-theme-secondary">Valor ponderado</span>
                      <span className="text-lg font-bold text-amber-400">
                        {formatCurrency(oportunidad.importe * (oportunidad.probabilidad / 100))}
                      </span>
                    </div>

                    {oportunidad.fechaCierreEstimada && (
                      <div>
                        <p className="text-sm text-theme-muted mb-1">Fecha de cierre estimada</p>
                        <div className="flex items-center gap-2 text-theme-secondary">
                          <Calendar className="w-4 h-4" />
                          {new Date(oportunidad.fechaCierreEstimada).toLocaleDateString('es-ES')}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Lead */}
                <Card className="!p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Lead Asociado</h3>
                  </div>

                  {oportunidad.lead ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                          <span className="text-lg font-medium text-accent">
                            {oportunidad.lead.nombre.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-theme-primary">{oportunidad.lead.nombre}</p>
                          {oportunidad.lead.empresa && (
                            <p className="text-sm text-theme-muted">{oportunidad.lead.empresa}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-theme-muted">No hay lead asociado</p>
                  )}
                </Card>

                {/* Responsable */}
                <Card className="!p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Responsable</h3>
                  </div>

                  {oportunidad.usuario ? (
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                        <span className="text-lg text-white font-medium">
                          {oportunidad.usuario.nombre.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-theme-primary">
                          {oportunidad.usuario.nombre} {oportunidad.usuario.apellido1}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-theme-muted">Sin responsable asignado</p>
                  )}
                </Card>

                {/* Fechas del Sistema */}
                <Card className="!p-6 md:col-span-2">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Información del Sistema</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-theme-muted mb-1">Creado</p>
                      <p className="text-theme-secondary">
                        {new Date(oportunidad.createdAt).toLocaleString('es-ES')}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-theme-muted mb-1">Última actualización</p>
                      <p className="text-theme-secondary">
                        {new Date(oportunidad.updatedAt).toLocaleString('es-ES')}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'actividades' && (
              <Card className="!p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Historial de Actividades</h3>
                  </div>

                  <Button size="sm" onClick={() => setShowAddActividad(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Añadir Actividad
                  </Button>
                </div>

                {actividades.length === 0 ? (
                  <EmptyState
                    title="Sin actividades"
                    description="Esta oportunidad no tiene actividades registradas."
                    action={
                      <Button size="sm" onClick={() => setShowAddActividad(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Registrar primera actividad
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-3">
                    {actividades
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map((actividad) => (
                        <div
                          key={actividad.id}
                          className={`p-4 border border-theme rounded-lg transition-all ${
                            actividad.completada ? 'bg-theme-tertiary/30 opacity-70' : 'bg-theme-card'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              actividad.completada ? 'bg-emerald-500/20' : 'bg-accent/10'
                            }`}>
                              <span className={actividad.completada ? 'text-emerald-400' : 'text-accent'}>
                                {getIconoActividad(actividad.tipo)}
                              </span>
                            </div>

                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary" size="sm">
                                    {TIPOS_ACTIVIDAD[actividad.tipo]}
                                  </Badge>
                                  <span className="text-sm text-theme-muted">
                                    {new Date(actividad.fecha).toLocaleDateString('es-ES')}
                                  </span>
                                  {actividad.completada && (
                                    <Badge variant="success" size="sm">
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Completada
                                    </Badge>
                                  )}
                                </div>

                                <button
                                  onClick={() => toggleActividadCompletada(actividad)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    actividad.completada
                                      ? 'text-emerald-400 hover:bg-emerald-500/10'
                                      : 'text-theme-muted hover:text-emerald-400 hover:bg-emerald-500/10'
                                  }`}
                                  title={actividad.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              </div>

                              <p className="text-theme-primary mt-2">{actividad.descripcion}</p>

                              {actividad.resultado && (
                                <div className="mt-2 p-2 bg-theme-tertiary rounded text-sm text-theme-secondary">
                                  <span className="font-medium">Resultado:</span> {actividad.resultado}
                                </div>
                              )}

                              {actividad.usuario && (
                                <p className="text-xs text-theme-muted mt-2">
                                  Por: {actividad.usuario.nombre} {actividad.usuario.apellido1}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Modal de Editar */}
          <Modal
            isOpen={showEditar}
            onClose={() => setShowEditar(false)}
            title="Editar Oportunidad"
            size="lg"
          >
            <div className="space-y-4">
              <Input
                label="Título *"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              />

              <Textarea
                label="Descripción"
                rows={3}
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Select
                  label="Estado"
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  options={[
                    { value: 'EN_PROCESO', label: 'En Proceso' },
                    { value: 'GANADA', label: 'Ganada' },
                    { value: 'PERDIDA', label: 'Perdida' },
                    { value: 'PAUSADA', label: 'Pausada' },
                  ]}
                />

                <Select
                  label="Etapa"
                  value={formData.etapa}
                  onChange={(e) => setFormData({ ...formData, etapa: e.target.value })}
                  options={[
                    { value: 'PROSPECTO', label: 'Prospecto' },
                    { value: 'CALIFICACION', label: 'Calificación' },
                    { value: 'PROPUESTA', label: 'Propuesta' },
                    { value: 'NEGOCIACION', label: 'Negociación' },
                    { value: 'CIERRE', label: 'Cierre' },
                  ]}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Importe (€)"
                  type="number"
                  value={formData.importe}
                  onChange={(e) => setFormData({ ...formData, importe: e.target.value })}
                />

                <Input
                  label="Probabilidad (%)"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.probabilidad}
                  onChange={(e) => setFormData({ ...formData, probabilidad: e.target.value })}
                />
              </div>

              <Input
                label="Fecha de cierre estimada"
                type="date"
                value={formData.fechaCierreEstimada}
                onChange={(e) => setFormData({ ...formData, fechaCierreEstimada: e.target.value })}
              />

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="secondary" onClick={() => setShowEditar(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleUpdate}>
                  Guardar Cambios
                </Button>
              </div>
            </div>
          </Modal>

          {/* Modal de Confirmación de Eliminación */}
          <Modal
            isOpen={showDeleteConfirm}
            onClose={() => setShowDeleteConfirm(false)}
            title="Eliminar Oportunidad"
            size="sm"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-red-500/10 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-sm text-red-400">
                  Esta acción no se puede deshacer.
                </p>
              </div>

              <p className="text-theme-secondary">
                ¿Estás seguro de que quieres eliminar la oportunidad <strong>{oportunidad.titulo}</strong>?
              </p>

              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar
                </Button>
              </div>
            </div>
          </Modal>

          {/* Modal de Añadir Actividad */}
          <Modal
            isOpen={showAddActividad}
            onClose={() => setShowAddActividad(false)}
            title="Añadir Actividad"
            size="md"
          >
            <div className="space-y-4">
              <Select
                label="Tipo de actividad"
                value={nuevaActividad.tipo}
                onChange={(e) => setNuevaActividad({ ...nuevaActividad, tipo: e.target.value })}
                options={[
                  { value: 'LLAMADA', label: '📞 Llamada' },
                  { value: 'EMAIL', label: '📧 Email' },
                  { value: 'REUNION', label: '👥 Reunión' },
                  { value: 'NOTA', label: '📝 Nota' },
                  { value: 'TAREA', label: '✅ Tarea' },
                ]}
              />

              <Input
                label="Fecha"
                type="date"
                value={nuevaActividad.fecha}
                onChange={(e) => setNuevaActividad({ ...nuevaActividad, fecha: e.target.value })}
              />

              <Textarea
                label="Descripción *"
                placeholder="Describe la actividad realizada..."
                rows={3}
                value={nuevaActividad.descripcion}
                onChange={(e) => setNuevaActividad({ ...nuevaActividad, descripcion: e.target.value })}
              />

              <Input
                label="Resultado (opcional)"
                placeholder="¿Qué resultado tuvo esta actividad?"
                value={nuevaActividad.resultado}
                onChange={(e) => setNuevaActividad({ ...nuevaActividad, resultado: e.target.value })}
              />

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="completada"
                  checked={nuevaActividad.completada}
                  onChange={(e) => setNuevaActividad({ ...nuevaActividad, completada: e.target.checked })}
                  className="rounded border-theme bg-theme-card text-accent"
                />
                <label htmlFor="completada" className="text-sm text-theme-secondary">
                  Marcar como completada
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="secondary" onClick={() => setShowAddActividad(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddActividad}>
                  Añadir Actividad
                </Button>
              </div>
            </div>
          </Modal>
        </motion.div>
      </div>
    </AppLayout>
  );
}
