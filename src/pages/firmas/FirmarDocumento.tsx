// ============================================
// PÁGINA PARA FIRMAR UN DOCUMENTO ESPECÍFICO
// ============================================

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileSignature, ArrowLeft, AlertCircle, CheckCircle,
  Loader2, FileText, Clock, Users, Shield
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { useSignature } from '@/components/signature';
import { SignatureModal } from '@/components/signature';
import { Button } from '@/components/ui/Button';

export default function FirmarDocumento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role, user } = useRole();
  const signature = useSignature(role, user?.email);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  
  // Cargar la solicitud de firma
  useEffect(() => {
    if (id) {
      loadRequest();
    }
  }, [id]);
  
  const loadRequest = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      await signature.fetchRequestById(id!);
    } catch (err) {
      setError('No se pudo cargar la solicitud de firma');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSign = () => {
    setShowSignatureModal(true);
  };
  
  const handleComplete = async () => {
    setShowSignatureModal(false);
    await loadRequest();
    await signature.fetchStats();
  };
  
  const handleReject = async () => {
    const reason = window.prompt('Por favor, indique el motivo del rechazo:');
    if (reason) {
      try {
        await signature.rejectSignature(id!, reason);
        navigate('/firmas');
      } catch (err) {
        setError('Error al rechazar la firma');
      }
    }
  };
  
  if (isLoading) {
    return (
      <AppLayout title="Firmar Documento">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      </AppLayout>
    );
  }
  
  if (error || !signature.currentRequest) {
    return (
      <AppLayout title="Firmar Documento">
        <div className="max-w-2xl mx-auto mt-8">
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Error</h2>
            <p className="text-slate-400">{error || 'Solicitud no encontrada'}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => navigate('/firmas')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a Firmas
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }
  
  const request = signature.currentRequest;
  const canSign = signature.canSign(request);
  const currentSigner = signature.getCurrentSigner(request);
  
  return (
    <AppLayout 
      title="Firmar Documento"
      subtitle={request.documentName}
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
        {/* Estado de la solicitud */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-xl">
                <FileText className="w-8 h-8 text-amber-500" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">{request.documentName}</h1>
                <p className="text-sm text-slate-400">ID: {request.id}</p>
              </div>
            </div>
            
            <StatusBadge status={request.status} />
          </div>
          
          {/* Detalles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <DetailItem 
              icon={Clock}
              label="Tipo de Firma"
              value={request.signatureType}
            />
            <DetailItem 
              icon={Users}
              label="Flujo"
              value={request.workflow === 'sequential' ? 'Secuencial' : 'Paralelo'}
            />
            <DetailItem 
              icon={Shield}
              label="Sello de Tiempo"
              value={request.enableTimestamp ? 'Activado' : 'Desactivado'}
            />
          </div>
          
          {/* Mensaje */}
          {request.message && (
            <div className="bg-slate-800/50 rounded-xl p-4 mb-6">
              <p className="text-sm text-slate-300">{request.message}</p>
            </div>
          )}
          
          {/* Firmantes */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-slate-400 mb-3">Firmantes</h3>
            <div className="space-y-2">
              {request.signers.map((signer, index) => (
                <motion.div
                  key={signer.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex items-center justify-between p-3 rounded-xl ${
                    signer.email === user?.email 
                      ? 'bg-amber-500/10 border border-amber-500/20' 
                      : 'bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-medium text-white">
                      {signer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm text-white">{signer.name}</p>
                      <p className="text-xs text-slate-400">{signer.email}</p>
                    </div>
                    {signer.email === user?.email && (
                      <span className="px-2 py-0.5 bg-amber-500 text-slate-950 text-xs font-medium rounded-full">
                        Tú
                      </span>
                    )}
                  </div>
                  
                  <SignerStatusBadge status={signer.status} />
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Acciones */}
          {canSign && request.status !== 'completed' && request.status !== 'cancelled' && (
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950"
                onClick={handleSign}
              >
                <FileSignature className="w-4 h-4 mr-2" />
                Firmar Documento
              </Button>
              
              <Button
                variant="outline"
                className="border-red-500/20 text-red-400 hover:bg-red-500/10"
                onClick={handleReject}
              >
                Rechazar
              </Button>
            </div>
          )}
          
          {!canSign && request.status === 'pending' && (
            <div className="bg-slate-800/50 rounded-xl p-4 text-center">
              <Clock className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-400">
                {request.workflow === 'sequential' 
                  ? 'Esperando a que firmen los firmantes anteriores'
                  : 'No puedes firmar este documento'}
              </p>
            </div>
          )}
        </div>
        
        {/* Información adicional */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-4">Información de la Solicitud</h3>
            <div className="space-y-3">
              <InfoRow label="Creado por" value={request.createdBy} />
              <InfoRow 
                label="Fecha de creación" 
                value={new Date(request.createdAt).toLocaleDateString('es-ES')} 
              />
              {request.expiresAt && (
                <InfoRow 
                  label="Expira el" 
                  value={new Date(request.expiresAt).toLocaleDateString('es-ES')} 
                  highlight={new Date(request.expiresAt) < new Date()}
                />
              )}
              {request.completedAt && (
                <InfoRow 
                  label="Completado el" 
                  value={new Date(request.completedAt).toLocaleDateString('es-ES')} 
                />
              )}
            </div>
          </div>
          
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-4">Progreso</h3>
            <div className="space-y-4">
              <ProgressBar 
                current={request.signatures.length} 
                total={request.signers.length} 
              />
              <p className="text-center text-sm text-slate-400">
                {request.signatures.length} de {request.signers.length} firmas completadas
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modal de Firma */}
      <SignatureModal
        isOpen={showSignatureModal}
        onClose={() => setShowSignatureModal(false)}
        mode="sign"
        documentId={request.documentId}
        documentName={request.documentName}
        requestId={request.id}
        onComplete={handleComplete}
      />
    </AppLayout>
  );
}

// ============================================
// SUB-COMPONENTES
// ============================================

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; label: string }> = {
    draft: { color: 'bg-slate-500/20 text-slate-400', label: 'Borrador' },
    pending: { color: 'bg-amber-500/20 text-amber-400', label: 'Pendiente' },
    in_progress: { color: 'bg-blue-500/20 text-blue-400', label: 'En progreso' },
    completed: { color: 'bg-emerald-500/20 text-emerald-400', label: 'Completada' },
    cancelled: { color: 'bg-red-500/20 text-red-400', label: 'Cancelada' },
    expired: { color: 'bg-slate-500/20 text-slate-400', label: 'Expirada' },
  };
  
  const { color, label } = config[status] || config.pending;
  
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${color}`}>
      {label}
    </span>
  );
}

function SignerStatusBadge({ status }: { status: string }) {
  const config: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    pending: { 
      icon: <Clock className="w-3 h-3" />, 
      color: 'text-amber-400', 
      label: 'Pendiente' 
    },
    signed: { 
      icon: <CheckCircle className="w-3 h-3" />, 
      color: 'text-emerald-400', 
      label: 'Firmado' 
    },
    rejected: { 
      icon: <AlertCircle className="w-3 h-3" />, 
      color: 'text-red-400', 
      label: 'Rechazado' 
    },
    expired: { 
      icon: <Clock className="w-3 h-3" />, 
      color: 'text-slate-400', 
      label: 'Expirado' 
    },
  };
  
  const { icon, color, label } = config[status] || config.pending;
  
  return (
    <span className={`flex items-center gap-1.5 text-sm ${color}`}>
      {icon}
      {label}
    </span>
  );
}

function DetailItem({ 
  icon: Icon, 
  label, 
  value 
}: { 
  icon: React.ElementType; 
  label: string; 
  value: string 
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="p-2 bg-slate-800 rounded-lg">
        <Icon className="w-5 h-5 text-slate-400" />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm text-white capitalize">{value.replace(/_/g, ' ')}</p>
      </div>
    </div>
  );
}

function InfoRow({ 
  label, 
  value, 
  highlight = false 
}: { 
  label: string; 
  value: string; 
  highlight?: boolean 
}) {
  return (
    <div className="flex justify-between">
      <span className="text-sm text-slate-400">{label}</span>
      <span className={`text-sm ${highlight ? 'text-red-400' : 'text-white'}`}>{value}</span>
    </div>
  );
}

function ProgressBar({ current, total }: { current: number; total: number }) {
  const percentage = total > 0 ? (current / total) * 100 : 0;
  
  return (
    <div className="w-full bg-slate-800 rounded-full h-2">
      <div 
        className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
