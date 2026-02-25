import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Plus, Edit2, Trash2, Mail, Phone, User, Briefcase,
  X, Save, AlertCircle
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableSkeleton } from '@/components/ui/Skeleton';
import {
  clienteService,
  type Cliente,
  type Contacto,
  type CreateContactoData,
} from '@/services/clienteService';

export default function ContactosCliente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedContacto, setSelectedContacto] = useState<Contacto | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateContactoData>({
    nombre: '',
    email: '',
    telefono: '',
    cargo: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (id) {
      loadData(id);
    }
  }, [id]);

  const loadData = async (clienteId: string) => {
    try {
      setIsLoading(true);
      const clienteData = await clienteService.obtenerCliente(clienteId);
      setCliente(clienteData);
      setContactos((clienteData as any).contactos || []);
    } catch (error) {
      console.error('Error cargando datos:', error);
      showToast('Error al cargar los datos', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !id) return;

    try {
      setIsSubmitting(true);
      
      if (modalMode === 'create') {
        await clienteService.crearContacto(id, formData);
        showToast('Contacto creado correctamente', 'success');
      }
      
      // Recargar datos
      await loadData(id);
      closeModal();
    } catch (error) {
      console.error('Error guardando contacto:', error);
      showToast('Error al guardar el contacto', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setFormData({
      nombre: '',
      email: '',
      telefono: '',
      cargo: '',
    });
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (contacto: Contacto) => {
    setModalMode('edit');
    setSelectedContacto(contacto);
    setFormData({
      nombre: contacto.nombre,
      email: contacto.email || '',
      telefono: contacto.telefono || '',
      cargo: contacto.cargo || '',
    });
    setErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedContacto(null);
    setErrors({});
  };

  const handleDelete = async (contactoId: string) => {
    // Nota: El backend no tiene endpoint DELETE para contactos individuales
    // Se implementaría cuando esté disponible
    showToast('Función no implementada en backend', 'warning');
    setShowDeleteConfirm(null);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6">
          <TableSkeleton rows={5} />
        </div>
      </AppLayout>
    );
  }

  if (!cliente) {
    return (
      <AppLayout>
        <div className="p-6">
          <EmptyState
            icon={AlertCircle}
            title="Cliente no encontrado"
            description="El cliente que buscas no existe o ha sido eliminado"
            action={{
              label: 'Volver a clientes',
              onClick: () => navigate('/clientes'),
            }}
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/clientes/${id}`)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-theme-primary">
                Contactos de {cliente.nombre}
              </h1>
              <p className="text-sm text-theme-secondary">
                Gestiona los contactos asociados a este cliente
              </p>
            </div>
          </div>
          <Button onClick={openCreateModal} className="gap-2">
            <Plus className="w-4 h-4" />
            Añadir Contacto
          </Button>
        </div>

        {/* Lista de contactos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            {contactos.length === 0 ? (
              <EmptyState
                icon={User}
                title="Sin contactos"
                description="Este cliente no tiene contactos registrados"
                action={{
                  label: 'Añadir primer contacto',
                  onClick: openCreateModal,
                }}
              />
            ) : (
              <div className="divide-y divide-theme">
                {contactos.map((contacto) => (
                  <div
                    key={contacto.id}
                    className="p-4 flex items-center justify-between hover:bg-theme-hover transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                        <User className="w-6 h-6 text-accent" />
                      </div>
                      <div>
                        <h3 className="font-medium text-theme-primary">
                          {contacto.nombre}
                        </h3>
                        {contacto.cargo && (
                          <p className="text-sm text-theme-secondary flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            {contacto.cargo}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-1 text-sm text-theme-secondary">
                          {contacto.email && (
                            <a
                              href={`mailto:${contacto.email}`}
                              className="flex items-center gap-1 hover:text-accent"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Mail className="w-3 h-3" />
                              {contacto.email}
                            </a>
                          )}
                          {contacto.telefono && (
                            <a
                              href={`tel:${contacto.telefono}`}
                              className="flex items-center gap-1 hover:text-accent"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Phone className="w-3 h-3" />
                              {contacto.telefono}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(contacto)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => setShowDeleteConfirm(contacto.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Modal Crear/Editar */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={modalMode === 'create' ? 'Añadir Contacto' : 'Editar Contacto'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-theme-primary mb-1">
              Nombre completo *
            </label>
            <Input
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej: Juan García"
              error={errors.nombre}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-theme-primary mb-1">
              Cargo
            </label>
            <Input
              value={formData.cargo}
              onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
              placeholder="Ej: Director Legal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-theme-primary mb-1">
              Email
            </label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Ej: juan@empresa.com"
              error={errors.email}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-theme-primary mb-1">
              Teléfono
            </label>
            <Input
              value={formData.telefono}
              onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
              placeholder="Ej: +34 612 345 678"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {modalMode === 'create' ? 'Crear Contacto' : 'Guardar Cambios'}
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Confirmar Eliminar */}
      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        title="Confirmar eliminación"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-theme-secondary">
            ¿Estás seguro de que quieres eliminar este contacto? Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
