import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Save, ArrowLeft, Building2, Mail, Phone,
  MapPin, FileText, User,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { clienteService, type CreateClienteData, type UpdateClienteData } from '@/services/clienteService';

export default function ClienteForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const isEditing = !!id;

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<CreateClienteData>({
    nombre: '',
    cif: '',
    email: '',
    telefono: '',
    direccion: '',
    codigoPostal: '',
    ciudad: '',
    provincia: '',
    pais: 'España',
    observaciones: '',
  });

  useEffect(() => {
    if (isEditing && id) {
      loadCliente(id);
    }
  }, [isEditing, id]);

  const loadCliente = async (clienteId: string) => {
    try {
      setIsLoading(true);
      const cliente = await clienteService.obtenerCliente(clienteId);
      setFormData({
        nombre: cliente.nombre,
        cif: cliente.cif || '',
        email: cliente.email || '',
        telefono: cliente.telefono || '',
        direccion: cliente.direccion || '',
        codigoPostal: cliente.codigoPostal || '',
        ciudad: cliente.ciudad || '',
        provincia: cliente.provincia || '',
        pais: cliente.pais || 'España',
        observaciones: cliente.observaciones || '',
      });
    } catch (error) {
      console.error('Error cargando cliente:', error);
      showToast('Error al cargar el cliente', 'error');
      navigate('/clientes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof CreateClienteData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre.trim()) {
      showToast('El nombre es obligatorio', 'error');
      return;
    }

    try {
      setIsSaving(true);

      if (isEditing && id) {
        await clienteService.actualizarCliente(id, formData as UpdateClienteData);
        showToast('Cliente actualizado correctamente', 'success');
      } else {
        await clienteService.crearCliente(formData);
        showToast('Cliente creado correctamente', 'success');
      }

      navigate('/clientes');
    } catch (error: any) {
      console.error('Error guardando cliente:', error);
      showToast(error.message || 'Error al guardar el cliente', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout title="Cargando...">
        <div className="p-6 flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}
      subtitle={isEditing ? 'Modificar información del cliente' : 'Crear un nuevo cliente en el sistema'}
    >
      <div className="p-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate('/clientes')}
              className="text-theme-muted hover:text-theme-primary"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {/* Información General */}
              <Card className="!p-6">
                <div className="flex items-center gap-2 mb-4">
                  <User className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-theme-primary">Información General</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Nombre *"
                    placeholder="Nombre completo o razón social"
                    value={formData.nombre}
                    onChange={(e) => handleChange('nombre', e.target.value)}
                    required
                  />

                  <Input
                    label="CIF/NIF"
                    placeholder="B12345678 o 12345678A"
                    value={formData.cif}
                    onChange={(e) => handleChange('cif', e.target.value)}
                  />
                </div>
              </Card>

              {/* Contacto */}
              <Card className="!p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Mail className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-theme-primary">Contacto</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Email"
                    type="email"
                    placeholder="cliente@empresa.com"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    icon={<Mail className="w-4 h-4" />}
                  />

                  <Input
                    label="Teléfono"
                    placeholder="+34 600 000 000"
                    value={formData.telefono}
                    onChange={(e) => handleChange('telefono', e.target.value)}
                    icon={<Phone className="w-4 h-4" />}
                  />
                </div>
              </Card>

              {/* Dirección */}
              <Card className="!p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-theme-primary">Dirección</h3>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Dirección"
                    placeholder="Calle, número, piso..."
                    value={formData.direccion}
                    onChange={(e) => handleChange('direccion', e.target.value)}
                    icon={<Building2 className="w-4 h-4" />}
                  />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Input
                      label="Código Postal"
                      placeholder="28001"
                      value={formData.codigoPostal}
                      onChange={(e) => handleChange('codigoPostal', e.target.value)}
                    />

                    <Input
                      label="Ciudad"
                      placeholder="Madrid"
                      value={formData.ciudad}
                      onChange={(e) => handleChange('ciudad', e.target.value)}
                    />

                    <Input
                      label="Provincia"
                      placeholder="Madrid"
                      value={formData.provincia}
                      onChange={(e) => handleChange('provincia', e.target.value)}
                    />

                    <Input
                      label="País"
                      placeholder="España"
                      value={formData.pais}
                      onChange={(e) => handleChange('pais', e.target.value)}
                    />
                  </div>
                </div>
              </Card>

              {/* Observaciones */}
              <Card className="!p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-accent" />
                  <h3 className="text-lg font-semibold text-theme-primary">Observaciones</h3>
                </div>

                <Textarea
                  placeholder="Notas adicionales sobre el cliente..."
                  rows={4}
                  value={formData.observaciones}
                  onChange={(e) => handleChange('observaciones', e.target.value)}
                />
              </Card>

              {/* Botones de acción */}
              <div className="flex items-center justify-end gap-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate('/clientes')}
                  disabled={isSaving}
                >
                  Cancelar
                </Button>

                <Button
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {isEditing ? 'Actualizar Cliente' : 'Crear Cliente'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AppLayout>
  );
}
