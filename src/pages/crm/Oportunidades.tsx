import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Plus, Download, Trash2, Eye, Edit2,
  ChevronUp, ChevronDown, Target, Users, DollarSign,
  ArrowUpDown, Briefcase,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, Badge } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { useToast } from '@/components/ui/Toast';
import { useDebounce } from '@/hooks/useDebounce';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { crmService, type OportunidadBackend } from '@/services/crmService';
import { useNavigate } from 'react-router-dom';

type SortField = 'titulo' | 'importe' | 'probabilidad' | 'createdAt';
type SortDir = 'asc' | 'desc';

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

const ESTADOS_VARIANTS: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
  'EN_PROCESO': 'info',
  'GANADA': 'success',
  'PERDIDA': 'error',
  'PAUSADA': 'warning',
};

function SortIndicator({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-theme-muted" />;
  return sortDir === 'asc'
    ? <ChevronUp className="w-3 h-3 text-accent" />
    : <ChevronDown className="w-3 h-3 text-accent" />;
}

export default function Oportunidades() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [oportunidades, setOportunidades] = useState<OportunidadBackend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<string>('');
  const [filtroEtapa, setFiltroEtapa] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const debouncedBusqueda = useDebounce(busqueda, 300);

  const fetchOportunidades = async () => {
    try {
      setIsLoading(true);
      const response = await crmService.getOportunidades({
        page,
        limit,
        search: debouncedBusqueda || undefined,
        estado: filtroEstado || undefined,
        etapa: filtroEtapa || undefined,
      });
      setOportunidades(response);
      // Calcular total estimado (el backend no devuelve meta en este endpoint)
      setTotal(response.length >= limit ? page * limit + 1 : response.length);
    } catch (error) {
      console.error('Error cargando oportunidades:', error);
      showToast('Error al cargar oportunidades', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOportunidades();
  }, [page, debouncedBusqueda, filtroEstado, filtroEtapa]);

  const handleDelete = async (id: string) => {
    try {
      await crmService.deleteOportunidad(id);
      showToast('Oportunidad eliminada correctamente', 'success');
      fetchOportunidades();
    } catch (error) {
      console.error('Error eliminando oportunidad:', error);
      showToast('Error al eliminar oportunidad', 'error');
    }
    setShowDeleteConfirm(null);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Título', 'Lead', 'Estado', 'Etapa', 'Importe', 'Probabilidad', 'Responsable', 'Creado'];
    const rows = oportunidades.map(o => [
      o.id,
      o.titulo,
      o.lead?.nombre || '',
      ESTADOS_LABELS[o.estado] || o.estado,
      ETAPAS_LABELS[o.etapa] || o.etapa,
      o.importe,
      `${o.probabilidad}%`,
      `${o.usuario?.nombre || ''} ${o.usuario?.apellido1 || ''}`.trim(),
      o.createdAt,
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'oportunidades.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exportado', 'success');
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  // Ordenar oportunidades
  const sortedOportunidades = useMemo(() => {
    const sorted = [...oportunidades];
    sorted.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'titulo':
          cmp = a.titulo.localeCompare(b.titulo);
          break;
        case 'importe':
          cmp = a.importe - b.importe;
          break;
        case 'probabilidad':
          cmp = a.probabilidad - b.probabilidad;
          break;
        case 'createdAt':
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [oportunidades, sortField, sortDir]);

  // Estadísticas
  const stats = useMemo(() => {
    const totalValor = oportunidades
      .filter(o => o.estado === 'EN_PROCESO')
      .reduce((sum, o) => sum + o.importe, 0);
    const ganadas = oportunidades.filter(o => o.estado === 'GANADA').length;
    const enProceso = oportunidades.filter(o => o.estado === 'EN_PROCESO').length;
    const probPonderada = oportunidades.length > 0
      ? oportunidades.reduce((sum, o) => sum + o.probabilidad, 0) / oportunidades.length
      : 0;

    return { totalValor, ganadas, enProceso, probPonderada };
  }, [oportunidades]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);

  return (
    <AppLayout title="Oportunidades" subtitle="Gestión de oportunidades comerciales">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-theme-primary">Oportunidades</h2>
            <p className="text-theme-secondary">
              {isLoading ? 'Cargando...' : `${oportunidades.length} oportunidades`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={() => navigate('/crm/pipeline')}>
              <Target className="w-4 h-4 mr-2" />
              Ver Pipeline
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <Target className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-theme-primary">{oportunidades.length}</p>
                <p className="text-xs text-theme-muted">Total</p>
              </div>
            </div>
          </Card>

          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-theme-primary">{formatCurrency(stats.totalValor)}</p>
                <p className="text-xs text-theme-muted">En Pipeline</p>
              </div>
            </div>
          </Card>

          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-theme-primary">{stats.ganadas}</p>
                <p className="text-xs text-theme-muted">Ganadas</p>
              </div>
            </div>
          </Card>

          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-theme-primary">{Math.round(stats.probPonderada)}%</p>
                <p className="text-xs text-theme-muted">Prob. Media</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="!p-4">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Buscar por título, lead..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                icon={<Search className="w-4 h-4" />}
              />
            </div>

            <Select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'EN_PROCESO', label: 'En Proceso' },
                { value: 'GANADA', label: 'Ganada' },
                { value: 'PERDIDA', label: 'Perdida' },
                { value: 'PAUSADA', label: 'Pausada' },
              ]}
            />

            <Select
              value={filtroEtapa}
              onChange={(e) => setFiltroEtapa(e.target.value)}
              options={[
                { value: '', label: 'Todas las etapas' },
                { value: 'PROSPECTO', label: 'Prospecto' },
                { value: 'CALIFICACION', label: 'Calificación' },
                { value: 'PROPUESTA', label: 'Propuesta' },
                { value: 'NEGOCIACION', label: 'Negociación' },
                { value: 'CIERRE', label: 'Cierre' },
              ]}
            />
          </div>
        </Card>

        {/* Tabla */}
        {isLoading ? (
          <TableSkeleton />
        ) : oportunidades.length === 0 ? (
          <EmptyState
            title="Sin oportunidades"
            description={debouncedBusqueda || filtroEstado || filtroEtapa
              ? 'No se encontraron oportunidades con los filtros aplicados.'
              : 'No hay oportunidades registradas. Crea una desde el Pipeline.'}
            action={
              !debouncedBusqueda && !filtroEstado && !filtroEtapa && (
                <Button onClick={() => navigate('/crm/pipeline')}>
                  <Target className="w-4 h-4 mr-2" />
                  Ir al Pipeline
                </Button>
              )
            }
          />
        ) : (
          <div className="bg-theme-card border border-theme rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-theme">
                    <th
                      className="text-left p-4 text-xs font-medium text-theme-muted uppercase cursor-pointer hover:text-theme-primary"
                      onClick={() => toggleSort('titulo')}
                    >
                      <div className="flex items-center gap-1">
                        Oportunidad
                        <SortIndicator field="titulo" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th className="text-left p-4 text-xs font-medium text-theme-muted uppercase">Lead</th>
                    <th className="text-left p-4 text-xs font-medium text-theme-muted uppercase">Estado</th>
                    <th className="text-left p-4 text-xs font-medium text-theme-muted uppercase">Etapa</th>
                    <th
                      className="text-right p-4 text-xs font-medium text-theme-muted uppercase cursor-pointer hover:text-theme-primary"
                      onClick={() => toggleSort('importe')}
                    >
                      <div className="flex items-center gap-1 justify-end">
                        Importe
                        <SortIndicator field="importe" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th
                      className="text-center p-4 text-xs font-medium text-theme-muted uppercase cursor-pointer hover:text-theme-primary"
                      onClick={() => toggleSort('probabilidad')}
                    >
                      <div className="flex items-center gap-1 justify-center">
                        Prob.
                        <SortIndicator field="probabilidad" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th className="text-left p-4 text-xs font-medium text-theme-muted uppercase">Responsable</th>
                    <th className="text-right p-4 text-xs font-medium text-theme-muted uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedOportunidades.map((oportunidad, i) => (
                    <motion.tr
                      key={oportunidad.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-theme last:border-0 hover:bg-theme-tertiary transition-colors"
                    >
                      <td className="p-4">
                        <div>
                          <p className="text-sm font-medium text-theme-primary">{oportunidad.titulo}</p>
                          <p className="text-xs text-theme-muted mt-0.5">
                            {new Date(oportunidad.createdAt).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-accent/10 rounded-full flex items-center justify-center">
                            <span className="text-[10px] font-medium text-accent">
                              {oportunidad.lead?.nombre.charAt(0).toUpperCase() || '?'}
                            </span>
                          </div>
                          <span className="text-sm text-theme-secondary">
                            {oportunidad.lead?.nombre || 'Sin lead'}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <Badge variant={ESTADOS_VARIANTS[oportunidad.estado] || 'default'} size="sm">
                          {ESTADOS_LABELS[oportunidad.estado] || oportunidad.estado}
                        </Badge>
                      </td>

                      <td className="p-4">
                        <span className="text-sm text-theme-secondary">
                          {ETAPAS_LABELS[oportunidad.etapa] || oportunidad.etapa}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <span className="text-sm font-semibold text-emerald-400">
                          {formatCurrency(oportunidad.importe)}
                        </span>
                      </td>

                      <td className="p-4 text-center">
                        <span className="text-sm text-theme-primary">{oportunidad.probabilidad}%</span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                            <span className="text-[10px] text-white font-medium">
                              {oportunidad.usuario?.nombre.charAt(0).toUpperCase() || '?'}
                            </span>
                          </div>
                          <span className="text-sm text-theme-secondary">
                            {`${oportunidad.usuario?.nombre || ''} ${oportunidad.usuario?.apellido1 || ''}`.trim() || 'Sin asignar'}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/crm/oportunidades/${oportunidad.id}`)}
                            className="p-1.5 text-theme-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                            title="Ver detalle"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => navigate(`/crm/oportunidades/${oportunidad.id}`)}
                            className="p-1.5 text-theme-muted hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(oportunidad.id)}
                            className="p-1.5 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación simplificada */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-theme">
              <div className="text-sm text-theme-muted">
                Mostrando {oportunidades.length} oportunidades
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <span className="text-sm text-theme-muted px-2">Página {page}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={oportunidades.length < limit}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de confirmación de eliminación */}
        <Modal
          isOpen={!!showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(null)}
          title="Eliminar Oportunidad"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-sm text-theme-secondary">
              ¿Estás seguro de que quieres eliminar esta oportunidad? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowDeleteConfirm(null)}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                onClick={() => showDeleteConfirm && handleDelete(showDeleteConfirm)}
              >
                Eliminar
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  );
}
