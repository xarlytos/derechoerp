// ============================================
// PÁGINA DE HISTORIAL DE FIRMAS
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  History, Download, FileText, CheckCircle, Clock,
  ArrowLeft, Calendar, Filter, Search, Loader2,
  ChevronLeft, ChevronRight, Eye
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useRole } from '@/hooks/useRole';
import { useSignature } from '@/components/signature';
import { Button } from '@/components/ui/Button';
import type { SignatureRequest } from '@/types/signature';

export default function HistorialFirmas() {
  const navigate = useNavigate();
  const { role, user } = useRole();
  const signature = useSignature(role, user?.email);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Cargar historial al montar
  useEffect(() => {
    loadHistory();
  }, []);
  
  const loadHistory = async () => {
    try {
      await signature.fetchHistory({
        page: currentPage,
        limit: itemsPerPage,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
    } catch (error) {
      console.error('Error al cargar historial:', error);
    }
  };
  
  // Aplicar filtros
  const applyFilters = () => {
    setCurrentPage(1);
    loadHistory();
  };
  
  // Exportar historial
  const handleExport = async (format: 'csv' | 'pdf' | 'excel') => {
    try {
      const blob = await signature.exportHistory(format, {
        status: filterStatus !== 'all' ? filterStatus : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      
      // Descargar archivo
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `historial_firmas_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al exportar:', error);
    }
  };
  
  // Filtrar por búsqueda
  const filteredRequests = signature.requests.filter(request =>
    request.documentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.signers.some(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
  
  // Paginación
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  return (
    <AppLayout 
      title="Historial de Firmas"
      subtitle="Registro completo de todas las firmas electrónicas"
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
      <div className="p-6">
        {/* Filtros */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Búsqueda */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar por documento, ID o firmante..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
            
            {/* Filtro de estado */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todos los estados</option>
              <option value="completed">Completadas</option>
              <option value="expired">Expiradas</option>
              <option value="cancelled">Canceladas</option>
            </select>
            
            {/* Fechas */}
            <div className="flex gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                placeholder="Desde"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                placeholder="Hasta"
              />
            </div>
            
            {/* Botón aplicar */}
            <Button
              variant="outline"
              onClick={applyFilters}
            >
              <Filter className="w-4 h-4 mr-2" />
              Aplicar
            </Button>
          </div>
          
          {/* Exportar */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-slate-800">
            <span className="text-sm text-slate-400 mr-2">Exportar:</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('csv')}
            >
              <Download className="w-4 h-4 mr-2" />
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('excel')}
            >
              <Download className="w-4 h-4 mr-2" />
              Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('pdf')}
            >
              <Download className="w-4 h-4 mr-2" />
              PDF
            </Button>
          </div>
        </div>
        
        {/* Tabla de historial */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Documento</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Estado</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Firmas</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Fecha</th>
                  <th className="text-left py-4 px-6 text-xs font-medium text-slate-400 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {signature.isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <Loader2 className="w-8 h-8 text-amber-500 mx-auto mb-4 animate-spin" />
                      <p className="text-slate-400">Cargando historial...</p>
                    </td>
                  </tr>
                ) : paginatedRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <History className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                      <p className="text-slate-400">No se encontraron registros en el historial</p>
                    </td>
                  </tr>
                ) : (
                  paginatedRequests.map((request, index) => (
                    <motion.tr
                      key={request.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-800 rounded-lg">
                            <FileText className="w-5 h-5 text-amber-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{request.documentName}</p>
                            <p className="text-xs text-slate-500 font-mono">{request.id}</p>
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <StatusBadge status={request.status} />
                      </td>
                      
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-white">
                            {request.signatures.length} / {request.signers.length}
                          </span>
                          <div className="w-20 bg-slate-800 rounded-full h-1.5">
                            <div
                              className="bg-emerald-500 h-1.5 rounded-full"
                              style={{
                                width: `${request.signers.length > 0 
                                  ? (request.signatures.length / request.signers.length) * 100 
                                  : 0}%`
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Calendar className="w-4 h-4" />
                          {new Date(request.createdAt).toLocaleDateString('es-ES')}
                        </div>
                        {request.completedAt && (
                          <div className="text-xs text-emerald-400 mt-1">
                            Completado: {new Date(request.completedAt).toLocaleDateString('es-ES')}
                          </div>
                        )}
                      </td>
                      
                      <td className="py-4 px-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/firmas/firmar/${request.id}`)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver
                        </Button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Paginación */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Mostrando {Math.min((currentPage - 1) * itemsPerPage + 1, filteredRequests.length)} - {Math.min(currentPage * itemsPerPage, filteredRequests.length)} de {filteredRequests.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Resumen */}
        {signature.stats && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <SummaryCard 
              label="Total Firmas"
              value={signature.stats.total}
              icon={History}
            />
            <SummaryCard 
              label="Completadas"
              value={signature.stats.completed}
              icon={CheckCircle}
              color="emerald"
            />
            <SummaryCard 
              label="Expiradas"
              value={signature.stats.expired}
              icon={Clock}
              color="amber"
            />
            <SummaryCard 
              label="Tasa Éxito"
              value={`${signature.stats.completionRate}%`}
              icon={FileText}
              color="blue"
            />
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// ============================================
// SUB-COMPONENTES
// ============================================

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; label: string }> = {
    completed: { color: 'bg-emerald-500/20 text-emerald-400', label: 'Completada' },
    expired: { color: 'bg-amber-500/20 text-amber-400', label: 'Expirada' },
    cancelled: { color: 'bg-red-500/20 text-red-400', label: 'Cancelada' },
  };
  
  const { color, label } = config[status] || config.completed;
  
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}

function SummaryCard({ 
  label, 
  value, 
  icon: Icon,
  color = 'slate'
}: { 
  label: string; 
  value: string | number; 
  icon: React.ElementType;
  color?: 'slate' | 'emerald' | 'amber' | 'blue';
}) {
  const colorClasses = {
    slate: { bg: 'bg-slate-800', text: 'text-white' },
    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
  };
  
  const colors = colorClasses[color];
  
  return (
    <div className={`${colors.bg} border border-slate-800 rounded-xl p-4`}>
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${colors.text}`} />
        <div>
          <p className={`text-2xl font-bold ${colors.text}`}>{value}</p>
          <p className="text-xs text-slate-400">{label}</p>
        </div>
      </div>
    </div>
  );
}
