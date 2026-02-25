import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Save, User, Mail, Phone, Building2, DollarSign,
  Percent, Tag, FileText, AlertCircle, Loader2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { crmService, type CreateLeadData, type UpdateLeadData } from '@/services/crmService';
import type { Lead, FuenteCaptacion, PrioridadLead } from '@/types/crm';
import { FUENTES_LABELS } from '@/types/crm';

const FUENTES_OPTIONS: { value: FuenteCaptacion; label: string }[] = [
  { value: 'web', label: 'Página Web' },
  { value: 'referido', label: 'Referido' },
  { value: 'publicidad', label: 'Publicidad' },
  { value: 'colegio', label: 'Colegio de Abogados' },
  { value: 'redes_sociales', label: 'Redes Sociales' },
  { value: 'evento', label: 'Evento' },
  { value: 'otro', label: 'Otro' },
];

const PRIORIDAD_OPTIONS: { value: PrioridadLead; label: string }[] = [
  { value: 'alta', label: 'Alta' },
  { value: 'media', label: 'Media' },
  { value: 'baja', label: 'Baja' },
];

const ESTADO_OPTIONS = [
  { value: 'NUEVO', label: 'Nuevo' },
  { value: 'CONTACTADO', label: 'Contactado' },
  { value: 'CALIFICADO', label: 'Calificado' },
  { value: 'CONVERTIDO', label: 'Convertido' },
  { value: 'DESCARTADO', label: 'Descartado' },
];

export default function LeadForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEditing = !!id;

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lead, setLead] = useState<Lead | null>(null);

  const [formData, setFormData] = useState<CreateLeadData & Partial<UpdateLeadData>>({
    nombre: '',
    email: '',
    telefono: '',
    empresa: '',
    fuente: 'otro',
    valorEstimado: 0,
    probabilidad: 10,
    prioridad: 'media',
    tipoServicio: '',
    notas: '',
    estado: 'NUEVO',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditing && id) {
      loadLead(id);
    }
  }, [isEditing, id]);

  const loadLead = async (leadId: string) => {
    try {
      setIsLoading(true);
      const leadData = await crmService.getLeadById(leadId);
      
      if (leadData) {
        setLead(leadData);
        setFormData({
          nombre: leadData.nombre,
          email: leadData.email,
          telefono: leadData.telefono,
          empresa: leadData.empresa,
          fuente: leadData.fuente,
          valorEstimado: leadData.valorEstimado,
          probabilidad: leadData.probabilidad,
          prioridad: leadData.prioridad,
          tipoServicio: leadData.tipoServicio,
          notas: leadData.notas,
          estado: leadData.etapa === 'ganado' ? 'CONVERTIDO' : 
                  leadData.etapa === 'perdido' ? 'DESCARTADO' : 'NUEVO',
        });
      } else {
        showToast('Lead no encontrado', 'error');
        navigate('/crm/leads');
      }
    } catch (error) {
      console.error('Error cargando lead:', error);
      showToast('Error al cargar el lead', 'error');
      navigate('/crm/leads');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre?.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }

    if (formData.telefono && !/^[\d\s\+\-\(\)]{9,}$/.test(formData.telefono)) {
      newErrors.telefono = 'El teléfono no es válido';
    }

    if (formData.valorEstimado < 0) {
      newErrors.valorEstimado = 'El valor no puede ser negativo';
    }

    if (formData.probabilidad < 0 || formData.probabilidad > 100) {
      newErrors.probabilidad = 'La probabilidad debe estar entre 0 y 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setIsSubmitting(true);

      if (isEditing && id) {
        await crmService.updateLead(id, formData as UpdateLeadData);
        showToast('Lead actualizado correctamente', 'success');
      } else {
        await crmService.createLead(formData as CreateLeadData);
        showToast('Lead creado correctamente', 'success');
      }

      navigate('/crm/leads');
    } catch (error) {
      console.error('Error guardando lead:', error);
      showToast('Error al guardar el lead', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/crm/leads')}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">
              {isEditing ? 'Editar Lead' : 'Nuevo Lead'}
            </h1>
            <p className="text-sm text-theme-secondary">
              {isEditing 
                ? 'Actualiza la información del lead' 
                : 'Completa los datos para crear un nuevo lead'}
            </p>
          </div>
        </div>

        {/* Formulario */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <form onSubmit={handleSubmit}>
            <Card className="p-6 space-y-6">
              {/* Información básica */}
              <div>
                <h2 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-accent" />
                  Información de Contacto
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Nombre completo *
                    </label>
                    <Input
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Ej: María García López"
                      error={errors.nombre}
                      icon={User}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Email *
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Ej: maria@empresa.com"
                      error={errors.email}
                      icon={Mail}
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
                      error={errors.telefono}
                      icon={Phone}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Empresa / Organización
                    </label>
                    <Input
                      value={formData.empresa}
                      onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                      placeholder="Ej: Empresa S.A."
                      icon={Building2}
                    />
                  </div>
                </div>
              </div>

              <hr className="border-theme" />

              {/* Información de la oportunidad */}
              <div>
                <h2 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-accent" />
                  Información de la Oportunidad
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Tipo de Servicio
                    </label>
                    <Input
                      value={formData.tipoServicio}
                      onChange={(e) => setFormData({ ...formData, tipoServicio: e.target.value })}
                      placeholder="Ej: Derecho Mercantil"
                      icon={Tag}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Fuente de captación
                    </label>
                    <Select
                      value={formData.fuente}
                      onChange={(e) => setFormData({ ...formData, fuente: e.target.value as FuenteCaptacion })}
                      options={FUENTES_OPTIONS}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Valor Estimado (€)
                    </label>
                    <Input
                      type="number"
                      value={formData.valorEstimado}
                      onChange={(e) => setFormData({ ...formData, valorEstimado: Number(e.target.value) })}
                      placeholder="0"
                      error={errors.valorEstimado}
                      icon={DollarSign}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Probabilidad (%)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.probabilidad}
                      onChange={(e) => setFormData({ ...formData, probabilidad: Number(e.target.value) })}
                      placeholder="10"
                      error={errors.probabilidad}
                      icon={Percent}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-theme-primary mb-1">
                      Prioridad
                    </label>
                    <Select
                      value={formData.prioridad}
                      onChange={(e) => setFormData({ ...formData, prioridad: e.target.value as PrioridadLead })}
                      options={PRIORIDAD_OPTIONS}
                    />
                  </div>

                  {isEditing && (
                    <div>
                      <label className="block text-sm font-medium text-theme-primary mb-1">
                        Estado
                      </label>
                      <Select
                        value={formData.estado}
                        onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                        options={ESTADO_OPTIONS}
                      />
                    </div>
                  )}
                </div>
              </div>

              <hr className="border-theme" />

              {/* Notas */}
              <div>
                <h2 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-accent" />
                  Notas
                </h2>
                <Textarea
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  placeholder="Añade cualquier información relevante sobre este lead..."
                  rows={4}
                />
              </div>

              {/* Acciones */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/crm/leads')}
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
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {isEditing ? 'Guardar Cambios' : 'Crear Lead'}
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </form>
        </motion.div>
      </div>
    </AppLayout>
  );
}
