// ============================================
// PÁGINA DE CONFIGURACIÓN DE FIRMAS
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Settings, ArrowLeft, Shield, Clock, Bell,
  Save, CheckCircle, Loader2, AlertCircle,
  FileSignature, Users, Award, Fingerprint
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { useSignature } from '@/components/signature';
import { Button } from '@/components/ui/Button';
import type { SignatureConfig, SignatureType } from '@/types/signature';

const signatureTypes: { value: SignatureType; label: string; icon: React.ElementType }[] = [
  { value: 'simple', label: 'Firma Simple', icon: FileSignature },
  { value: 'advanced', label: 'Firma Avanzada', icon: Shield },
  { value: 'qualified', label: 'Firma Cualificada', icon: Award },
  { value: 'biometric', label: 'Firma Biométrica', icon: Fingerprint },
];

const workflows = [
  { value: 'parallel', label: 'Paralelo', description: 'Todos firman simultáneamente' },
  { value: 'sequential', label: 'Secuencial', description: 'Los firmantes firman en orden' },
];

const reminderOptions = [
  { value: [7, 3, 1], label: '7, 3 y 1 días antes' },
  { value: [3, 1], label: '3 y 1 días antes' },
  { value: [1], label: '1 día antes' },
  { value: [], label: 'Sin recordatorios' },
];

export default function ConfigFirma() {
  const navigate = useNavigate();
  const { role } = useRole();
  const signature = useSignature(role);
  
  const [config, setConfig] = useState<Partial<SignatureConfig>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Cargar configuración al montar
  useEffect(() => {
    loadConfig();
  }, []);
  
  const loadConfig = async () => {
    setIsLoading(true);
    try {
      await signature.fetchConfig();
      setConfig(signature.config);
    } catch (err) {
      setError('No se pudo cargar la configuración');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);
    
    try {
      await signature.updateConfig(config);
      setSuccessMessage('Configuración guardada correctamente');
      
      // Limpiar mensaje después de 3 segundos
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Error al guardar la configuración');
    } finally {
      setIsSaving(false);
    }
  };
  
  const updateConfig = (updates: Partial<SignatureConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
    setSuccessMessage(null);
  };
  
  if (isLoading) {
    return (
      <AppLayout title="Configuración de Firmas">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      </AppLayout>
    );
  }
  
  return (
    <AppLayout 
      title="Configuración de Firmas"
      subtitle="Personaliza las opciones de firma electrónica"
      headerActions={
        <Button
          variant="outline"
          onClick={() => navigate('/firmas')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto p-6">
        {/* Mensajes */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-400" />
            <p className="text-red-400">{error}</p>
          </motion.div>
        )}
        
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-6 flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <p className="text-emerald-400">{successMessage}</p>
          </motion.div>
        )}
        
        {/* Tipo de firma por defecto */}
        <ConfigSection
          icon={FileSignature}
          title="Tipo de Firma por Defecto"
          description="Selecciona el tipo de firma que se usará por defecto en nuevas solicitudes"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {signatureTypes.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => updateConfig({ defaultType: value })}
                className={`p-4 rounded-xl border text-left transition-all ${
                  config.defaultType === value
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-700 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    config.defaultType === value ? 'bg-amber-500/20' : 'bg-slate-800'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      config.defaultType === value ? 'text-amber-500' : 'text-slate-400'
                    }`} />
                  </div>
                  <span className={config.defaultType === value ? 'text-white' : 'text-slate-400'}>
                    {label}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </ConfigSection>
        
        {/* Flujo de firma */}
        <ConfigSection
          icon={Users}
          title="Flujo de Firma"
          description="Define cómo se comportarán las solicitudes de firma múltiple"
        >
          <div className="space-y-3">
            {workflows.map(({ value, label, description }) => (
              <button
                key={value}
                onClick={() => updateConfig({ defaultWorkflow: value as 'parallel' | 'sequential' })}
                className={`w-full p-4 rounded-xl border text-left transition-all ${
                  config.defaultWorkflow === value
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-700 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-medium ${
                      config.defaultWorkflow === value ? 'text-white' : 'text-slate-300'
                    }`}>
                      {label}
                    </p>
                    <p className="text-sm text-slate-500">{description}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    config.defaultWorkflow === value
                      ? 'border-amber-500'
                      : 'border-slate-600'
                  }`}>
                    {config.defaultWorkflow === value && (
                      <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </ConfigSection>
        
        {/* Opciones adicionales */}
        <ConfigSection
          icon={Shield}
          title="Opciones de Seguridad"
          description="Configura las opciones de seguridad para las firmas"
        >
          <div className="space-y-4">
            <ToggleOption
              label="Permitir firma biométrica"
              description="Habilita la firma con datos biométricos"
              checked={config.allowBiometric ?? true}
              onChange={(checked) => updateConfig({ allowBiometric: checked })}
            />
            
            <ToggleOption
              label="Permitir certificados digitales"
              description="Permite usar certificados digitales para firmar"
              checked={config.allowCertificate ?? true}
              onChange={(checked) => updateConfig({ allowCertificate: checked })}
            />
            
            <ToggleOption
              label="Permitir FNMT"
              description="Permite usar certificados de la FNMT-RCM"
              checked={config.allowFNMT ?? true}
              onChange={(checked) => updateConfig({ allowFNMT: checked })}
            />
            
            <ToggleOption
              label="Permitir DNIe"
              description="Permite usar el DNI Electrónico para firmar"
              checked={config.allowDNIe ?? true}
              onChange={(checked) => updateConfig({ allowDNIe: checked })}
            />
            
            <ToggleOption
              label="Requerir autenticación"
              description="Los firmantes deben autenticarse antes de firmar"
              checked={config.requireAuthentication ?? true}
              onChange={(checked) => updateConfig({ requireAuthentication: checked })}
            />
          </div>
        </ConfigSection>
        
        {/* Sello de tiempo */}
        <ConfigSection
          icon={Clock}
          title="Sello de Tiempo"
          description="Configura el sellado de tiempo para las firmas"
        >
          <div className="space-y-4">
            <ToggleOption
              label="Habilitar sello de tiempo por defecto"
              description="Añade automáticamente sello de tiempo a las firmas"
              checked={config.enableTimestampByDefault ?? true}
              onChange={(checked) => updateConfig({ enableTimestampByDefault: checked })}
            />
            
            <div className="pl-11">
              <label className="block text-sm text-slate-400 mb-2">
                Autoridad de sellado preferida
              </label>
              <select
                value={config.defaultTimestampAuthority || 'ac_tsa'}
                onChange={(e) => updateConfig({ defaultTimestampAuthority: e.target.value })}
                disabled={!config.enableTimestampByDefault}
                className="w-full max-w-xs px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 disabled:opacity-50"
              >
                <option value="ac_tsa">AC TSA</option>
                <option value="fnmt_tsa">FNMT TSA</option>
                <option value="dnte_tsa">DNIE TSA</option>
                <option value="catcert">CATCert TSA</option>
              </select>
            </div>
          </div>
        </ConfigSection>
        
        {/* Recordatorios */}
        <ConfigSection
          icon={Bell}
          title="Recordatorios Automáticos"
          description="Configura cuándo se enviarán recordatorios a los firmantes"
        >
          <div className="space-y-3">
            <ToggleOption
              label="Habilitar recordatorios automáticos"
              description="Envía recordatorios automáticos a los firmantes pendientes"
              checked={(config.reminderDays?.length ?? 0) > 0}
              onChange={(checked) => updateConfig({ 
                reminderDays: checked ? [7, 3, 1] : []
              })}
            />
            
            {(config.reminderDays?.length ?? 0) > 0 && (
              <div className="pl-11">
                <label className="block text-sm text-slate-400 mb-2">
                  Frecuencia de recordatorios
                </label>
                <select
                  value={JSON.stringify(config.reminderDays || [7, 3, 1])}
                  onChange={(e) => updateConfig({ reminderDays: JSON.parse(e.target.value) })}
                  className="w-full max-w-xs px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                >
                  {reminderOptions.map((option) => (
                    <option 
                      key={JSON.stringify(option.value)} 
                      value={JSON.stringify(option.value)}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </ConfigSection>
        
        {/* Días de expiración */}
        <ConfigSection
          icon={Clock}
          title="Expiración"
          description="Define el tiempo de validez de las solicitudes de firma"
        >
          <div className="flex items-center gap-4">
            <input
              type="number"
              value={config.expirationDays || 30}
              onChange={(e) => updateConfig({ expirationDays: parseInt(e.target.value) })}
              min={1}
              max={365}
              className="w-24 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            />
            <span className="text-slate-400">días</span>
          </div>
          <p className="text-sm text-slate-500 mt-2">
            Las solicitudes de firma expirarán automáticamente después de este período
          </p>
        </ConfigSection>
        
        {/* Botón guardar */}
        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/firmas')}
          >
            Cancelar
          </Button>
          
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Guardar Configuración
              </>
            )}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}

// ============================================
// SUB-COMPONENTES
// ============================================

function ConfigSection({ 
  icon: Icon, 
  title, 
  description, 
  children 
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string; 
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 mb-6"
    >
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-amber-500/10 rounded-xl">
          <Icon className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="text-sm text-slate-400">{description}</p>
        </div>
      </div>
      
      {children}
    </motion.div>
  );
}

function ToggleOption({ 
  label, 
  description, 
  checked, 
  onChange 
}: { 
  label: string; 
  description: string; 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-4">
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          checked ? 'bg-amber-500' : 'bg-slate-700'
        }`}
      >
        <div
          className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
}
