import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Edit2, Trash2, Mail, Phone, MapPin,
  Building2, FileText, Calendar, Briefcase, Receipt,
  Plus, FolderOpen, User,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, Badge, Tabs } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  clienteService,
  type Cliente,
  type Contacto,
} from '@/services/clienteService';

interface Tab {
  id: string;
  label: string;
  badge?: number;
}

export default function ClienteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [expedientes, setExpedientes] = useState<any[]>([]);
  const [facturas, setFacturas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddContacto, setShowAddContacto] = useState(false);

  // Formulario de nuevo contacto
  const [nuevoContacto, setNuevoContacto] = useState({
    nombre: '',
    email: '',
    telefono: '',
    cargo: '',
  });

  useEffect(() => {
    if (id) {
      loadCliente(id);
    }
  }, [id]);

  const loadCliente = async (clienteId: string) => {
    try {
      setIsLoading(true);
      const [clienteData, expedientesData, facturasData] = await Promise.all([
        clienteService.obtenerCliente(clienteId),
        clienteService.obtenerExpedientesCliente(clienteId),
        clienteService.obtenerFacturasCliente(clienteId),
      ]);

      setCliente(clienteData);
      setContactos((clienteData as any).contactos || []);
      setExpedientes(expedientesData);
      setFacturas(facturasData);
    } catch (error) {
      console.error('Error cargando cliente:', error);
      showToast('Error al cargar el cliente', 'error');
      navigate('/clientes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    try {
      await clienteService.eliminarCliente(id);
      showToast('Cliente eliminado correctamente', 'success');
      navigate('/clientes');
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      showToast('Error al eliminar cliente', 'error');
    }
    setShowDeleteConfirm(false);
  };

  const handleAddContacto = async () => {
    if (!id || !nuevoContacto.nombre.trim()) {
      showToast('El nombre del contacto es obligatorio', 'error');
      return;
    }

    try {
      await clienteService.crearContacto(id, nuevoContacto);
      showToast('Contacto añadido correctamente', 'success');
      setShowAddContacto(false);
      setNuevoContacto({ nombre: '', email: '', telefono: '', cargo: '' });

      // Recargar cliente para obtener contactos actualizados
      if (id) {
        const clienteActualizado = await clienteService.obtenerCliente(id);
        setContactos((clienteActualizado as any).contactos || []);
      }
    } catch (error) {
      console.error('Error añadiendo contacto:', error);
      showToast('Error al añadir contacto', 'error');
    }
  };

  const tabs: Tab[] = [
    { id: 'info', label: 'Información' },
    { id: 'contactos', label: 'Contactos', badge: contactos.length },
    { id: 'expedientes', label: 'Expedientes', badge: expedientes.length },
    { id: 'facturas', label: 'Facturas', badge: facturas.length },
  ];

  if (isLoading) {
    return (
      <AppLayout title="Cargando...">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        </div>
      </AppLayout>
    );
  }

  if (!cliente) {
    return (
      <AppLayout title="Cliente no encontrado">
        <div className="p-6">
          <EmptyState
            title="Cliente no encontrado"
            description="El cliente que buscas no existe o ha sido eliminado."
            action={
              <Button onClick={() => navigate('/clientes')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver a clientes
              </Button>
            }
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={cliente.nombre} subtitle="Detalle del cliente">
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
                onClick={() => navigate('/clientes')}
                className="text-theme-muted hover:text-theme-primary"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>

              <div>
                <h1 className="text-2xl font-bold text-theme-primary">{cliente.nombre}</h1>
                {cliente.cif && (
                  <p className="text-theme-muted">CIF: {cliente.cif}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => navigate(`/clientes/${id}/editar`)}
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

          {/* Tabs */}
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

          {/* Contenido según tab */}
          <div className="mt-6">
            {activeTab === 'info' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Información de contacto */}
                <Card className="!p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Mail className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Información de Contacto</h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-theme-muted" />
                      <span className="text-theme-secondary">
                        {cliente.email || 'No especificado'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-theme-muted" />
                      <span className="text-theme-secondary">
                        {cliente.telefono || 'No especificado'}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Dirección */}
                <Card className="!p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Dirección</h3>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-theme-muted" />
                      <span className="text-theme-secondary">
                        {cliente.direccion || 'No especificada'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-theme-muted" />
                      <span className="text-theme-secondary">
                        {cliente.codigoPostal && `${cliente.codigoPostal}, `}
                        {cliente.ciudad || 'Ciudad no especificada'}
                        {cliente.provincia && `, ${cliente.provincia}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-theme-muted text-sm">País:</span>
                      <span className="text-theme-secondary">{cliente.pais || 'España'}</span>
                    </div>
                  </div>
                </Card>

                {/* Observaciones */}
                {cliente.observaciones && (
                  <Card className="!p-6 md:col-span-2">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-accent" />
                      <h3 className="text-lg font-semibold text-theme-primary">Observaciones</h3>
                    </div>

                    <p className="text-theme-secondary whitespace-pre-wrap">
                      {cliente.observaciones}
                    </p>
                  </Card>
                )}

                {/* Fechas */}
                <Card className="!p-6 md:col-span-2">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Información del Sistema</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-theme-muted">Creado</p>
                      <p className="text-theme-secondary">
                        {new Date(cliente.createdAt).toLocaleString('es-ES')}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-theme-muted">Última actualización</p>
                      <p className="text-theme-secondary">
                        {new Date(cliente.updatedAt).toLocaleString('es-ES')}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'contactos' && (
              <Card className="!p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-accent" />
                    <h3 className="text-lg font-semibold text-theme-primary">Contactos</h3>
                  </div>

                  <Button size="sm" onClick={() => setShowAddContacto(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Añadir Contacto
                  </Button>
                </div>

                {contactos.length === 0 ? (
                  <EmptyState
                    title="Sin contactos"
                    description="Este cliente no tiene contactos registrados."
                    action={
                      <Button size="sm" onClick={() => setShowAddContacto(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Añadir primer contacto
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {contactos.map((contacto) => (
                      <div
                        key={contacto.id}
                        className="p-4 border border-theme rounded-lg bg-theme-tertiary/30"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-accent">
                              {contacto.nombre.charAt(0).toUpperCase()}
                            </span>
                          </div>

                          <div className="flex-1">
                            <p className="font-medium text-theme-primary">{contacto.nombre}</p>

                            {contacto.cargo && (
                              <Badge variant="secondary" size="sm" className="mt-1">
                                {contacto.cargo}
                              </Badge>
                            )}

                            <div className="mt-2 space-y-1">
                              {contacto.email && (
                                <div className="flex items-center gap-1.5 text-sm text-theme-secondary">
                                  <Mail className="w-3.5 h-3.5 text-theme-muted" />
                                  {contacto.email}
                                </div>
                              )}

                              {contacto.telefono && (
                                <div className="flex items-center gap-1.5 text-sm text-theme-secondary">
                                  <Phone className="w-3.5 h-3.5 text-theme-muted" />
                                  {contacto.telefono}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {activeTab === 'expedientes' && (
              <Card className="!p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FolderOpen className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-theme-primary">Expedientes</h3>
                </div>

                {expedientes.length === 0 ? (
                  <EmptyState
                    title="Sin expedientes"
                    description="Este cliente no tiene expedientes registrados."
                  />
                ) : (
                  <div className="space-y-3">
                    {expedientes.map((exp) => (
                      <div
                        key={exp.id}
                        className="p-4 border border-theme rounded-lg hover:bg-theme-tertiary/30 transition-colors cursor-pointer"
                        onClick={() => navigate(`/expedientes/${exp.id}`)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-theme-primary">{exp.numeroExpediente}</p>
                            <p className="text-sm text-theme-secondary mt-1">{exp.descripcion}</p>
                          </div>

                          <Badge
                            variant={exp.estado === 'ACTIVO' ? 'success' : 'default'}
                            size="sm"
                          >
                            {exp.estado}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {activeTab === 'facturas' && (
              <Card className="!p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Receipt className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-theme-primary">Facturas</h3>
                </div>

                {facturas.length === 0 ? (
                  <EmptyState
                    title="Sin facturas"
                    description="Este cliente no tiene facturas registradas."
                  />
                ) : (
                  <div className="space-y-3">
                    {facturas.map((fact) => (
                      <div
                        key={fact.id}
                        className="p-4 border border-theme rounded-lg hover:bg-theme-tertiary/30 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-theme-primary">{fact.numero}</p>
                            <p className="text-sm text-theme-secondary mt-1">{fact.concepto}</p>
                          </div>

                          <div className="text-right">
                            <p className="font-semibold text-theme-primary">
                              {new Intl.NumberFormat('es-ES', {
                                style: 'currency',
                                currency: 'EUR',
                              }).format(fact.importe)}
                            </p>
                            <Badge
                              variant={
                                fact.estado === 'PAGADA'
                                  ? 'success'
                                  : fact.estado === 'VENCIDA'
                                  ? 'error'
                                  : 'warning'
                              }
                              size="sm"
                              className="mt-1"
                            >
                              {fact.estado}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Modal de confirmación de eliminación */}
          <Modal
            isOpen={showDeleteConfirm}
            onClose={() => setShowDeleteConfirm(false)}
            title="Eliminar Cliente"
            size="sm"
          >
            <div className="space-y-4">
              <p className="text-sm text-theme-secondary">
                ¿Estás seguro de que quieres eliminar este cliente? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={handleDelete}>
                  Eliminar
                </Button>
              </div>
            </div>
          </Modal>

          {/* Modal de añadir contacto */}
          <Modal
            isOpen={showAddContacto}
            onClose={() => setShowAddContacto(false)}
            title="Añadir Contacto"
            size="md"
          >
            <div className="space-y-4">
              <Input
                label="Nombre *"
                placeholder="Nombre completo"
                value={nuevoContacto.nombre}
                onChange={(e) => setNuevoContacto({ ...nuevoContacto, nombre: e.target.value })}
              />

              <Input
                label="Cargo"
                placeholder="Ej: Director Legal"
                value={nuevoContacto.cargo}
                onChange={(e) => setNuevoContacto({ ...nuevoContacto, cargo: e.target.value })}
              />

              <Input
                label="Email"
                type="email"
                placeholder="contacto@empresa.com"
                value={nuevoContacto.email}
                onChange={(e) => setNuevoContacto({ ...nuevoContacto, email: e.target.value })}
              />

              <Input
                label="Teléfono"
                placeholder="+34 600 000 000"
                value={nuevoContacto.telefono}
                onChange={(e) => setNuevoContacto({ ...nuevoContacto, telefono: e.target.value })}
              />

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="secondary" onClick={() => setShowAddContacto(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddContacto}>
                  Añadir Contacto
                </Button>
              </div>
            </div>
          </Modal>
        </motion.div>
      </div>
    </AppLayout>
  );
}
