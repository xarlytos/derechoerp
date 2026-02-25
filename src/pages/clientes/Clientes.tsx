import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Plus, Download, Trash2, Eye, Edit2,
  ChevronUp, ChevronDown, Mail, Phone, Building2,
  ArrowUpDown, FileText, Filter, Users, MapPin,
  RefreshCw, X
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
import { clienteService, type Cliente } from '@/services/clienteService';
import { useNavigate } from 'react-router-dom';

type SortField = 'nombre' | 'email' | 'ciudad' | 'provincia' | 'createdAt';
type SortDir = 'asc' | 'desc';

const PROVINCIAS_ESPANA = [
  'Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Barcelona',
  'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ciudad Real', 'Córdoba', 'Cuenca',
  'Gerona', 'Granada', 'Guadalajara', 'Guipúzcoa', 'Huelva', 'Huesca', 'Islas Baleares',
  'Jaén', 'La Coruña', 'La Rioja', 'Las Palmas', 'León', 'Lérida', 'Lugo', 'Madrid',
  'Málaga', 'Murcia', 'Navarra', 'Orense', 'Palencia', 'Pontevedra', 'Salamanca',
  'Santa Cruz de Tenerife', 'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel',
  'Toledo', 'Valencia', 'Valladolid', 'Vizcaya', 'Zamora', 'Zaragoza'
];

function SortIndicator({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-theme-muted" />;
  return sortDir === 'asc'
    ? <ChevronUp className="w-3 h-3 text-accent" />
    : <ChevronDown className="w-3 h-3 text-accent" />;
}

export default function Clientes() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [busqueda, setBusqueda] = useState('');
  const [filtroProvincia, setFiltroProvincia] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedBusqueda = useDebounce(busqueda, 300);

  // Provincias únicas de los clientes cargados
  const provinciasDisponibles = useMemo(() => {
    const provincias = [...new Set(clientes.map(c => c.provincia).filter(Boolean))];
    return provincias.sort();
  }, [clientes]);

  // Clientes filtrados por provincia (client-side)
  const clientesFiltrados = useMemo(() => {
    if (!filtroProvincia) return clientes;
    return clientes.filter(c => c.provincia === filtroProvincia);
  }, [clientes, filtroProvincia]);

  // Estadísticas
  const stats = useMemo(() => {
    const totalClientes = clientes.length;
    const conEmail = clientes.filter(c => c.email).length;
    const conTelefono = clientes.filter(c => c.telefono).length;
    const porProvincia: Record<string, number> = {};
    
    clientes.forEach(c => {
      if (c.provincia) {
        porProvincia[c.provincia] = (porProvincia[c.provincia] || 0) + 1;
      }
    });

    const topProvincia = Object.entries(porProvincia)
      .sort(([,a], [,b]) => b - a)[0];

    return {
      total: totalClientes,
      conEmail,
      conTelefono,
      porcentajeContacto: totalClientes > 0 ? Math.round(((conEmail + conTelefono) / (totalClientes * 2)) * 100) : 0,
      topProvincia: topProvincia?.[0] || '-',
      topProvinciaCount: topProvincia?.[1] || 0,
    };
  }, [clientes]);

  const clearFilters = () => {
    setBusqueda('');
    setFiltroProvincia('');
    setPage(1);
  };

  const hasActiveFilters = busqueda || filtroProvincia;

  const fetchClientes = async () => {
    try {
      setIsLoading(true);
      const response = await clienteService.listarClientes({
        page,
        limit,
        search: debouncedBusqueda || undefined,
        sort: sortField,
        order: sortDir,
      });
      setClientes(response.data);
      setTotal(response.meta.total);
    } catch (error) {
      console.error('Error cargando clientes:', error);
      showToast('Error al cargar clientes', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, [page, debouncedBusqueda, sortField, sortDir]);

  const handleDelete = async (id: string) => {
    try {
      await clienteService.eliminarCliente(id);
      showToast('Cliente eliminado correctamente', 'success');
      fetchClientes();
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      showToast('Error al eliminar cliente', 'error');
    }
    setShowDeleteConfirm(null);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Nombre', 'CIF', 'Email', 'Teléfono', 'Ciudad', 'Provincia', 'Creado'];
    const rows = clientes.map(c => [
      c.id,
      c.nombre,
      c.cif || '',
      c.email || '',
      c.telefono || '',
      c.ciudad || '',
      c.provincia || '',
      c.createdAt,
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'clientes.csv';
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

  const totalPages = Math.ceil(total / limit);

  return (
    <AppLayout title="Clientes" subtitle="Gestión de clientes y contactos">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-theme-primary">Clientes</h2>
            <p className="text-theme-secondary">
              {isLoading ? 'Cargando...' : `${clientesFiltrados.length} de ${total} clientes mostrados`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={fetchClientes}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar
            </Button>
            <Button variant="secondary" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={() => navigate('/clientes/nuevo')}>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Cliente
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {!isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-theme-primary">{stats.total}</p>
                  <p className="text-xs text-theme-muted">Total Clientes</p>
                </div>
              </div>
            </Card>

            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                  <Mail className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-theme-primary">{stats.conEmail}</p>
                  <p className="text-xs text-theme-muted">Con Email</p>
                </div>
              </div>
            </Card>

            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-theme-primary truncate max-w-[100px]">{stats.topProvincia}</p>
                  <p className="text-xs text-theme-muted">Provincia Top ({stats.topProvinciaCount})</p>
                </div>
              </div>
            </Card>

            <Card className="!p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <Phone className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-theme-primary">{stats.porcentajeContacto}%</p>
                  <p className="text-xs text-theme-muted">Datos de Contacto</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Filtros */}
        <Card className="!p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[250px]">
              <Input
                placeholder="Buscar por nombre, CIF, email, ciudad..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                icon={<Search className="w-4 h-4" />}
              />
            </div>

            {provinciasDisponibles.length > 0 && (
              <Select
                value={filtroProvincia}
                onChange={(e) => setFiltroProvincia(e.target.value)}
                options={[
                  { value: '', label: 'Todas las provincias' },
                  ...provinciasDisponibles.map(p => ({ value: p, label: p }))
                ]}
                className="min-w-[180px]"
              />
            )}

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-theme-muted hover:text-red-400"
              >
                <X className="w-4 h-4 mr-1" />
                Limpiar filtros
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? 'bg-accent/10 text-accent' : ''}
            >
              <Filter className="w-4 h-4 mr-1" />
              Filtros
            </Button>
          </div>

          {/* Filtros avanzados expandibles */}
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 pt-4 border-t border-theme"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-theme-muted mb-1 block">Ordenar por</label>
                  <Select
                    value={sortField}
                    onChange={(e) => setSortField(e.target.value as SortField)}
                    options={[
                      { value: 'nombre', label: 'Nombre' },
                      { value: 'email', label: 'Email' },
                      { value: 'ciudad', label: 'Ciudad' },
                      { value: 'provincia', label: 'Provincia' },
                      { value: 'createdAt', label: 'Fecha de creación' },
                    ]}
                  />
                </div>

                <div>
                  <label className="text-sm text-theme-muted mb-1 block">Dirección</label>
                  <div className="flex gap-2">
                    <Button
                      variant={sortDir === 'asc' ? 'default' : 'secondary'}
                      size="sm"
                      onClick={() => setSortDir('asc')}
                      className="flex-1"
                    >
                      <ArrowUpDown className="w-3 h-3 mr-1" />
                      Ascendente
                    </Button>
                    <Button
                      variant={sortDir === 'desc' ? 'default' : 'secondary'}
                      size="sm"
                      onClick={() => setSortDir('desc')}
                      className="flex-1"
                    >
                      <ArrowUpDown className="w-3 h-3 mr-1 rotate-180" />
                      Descendente
                    </Button>
                  </div>
                </div>

                <div className="flex items-end">
                  <p className="text-sm text-theme-muted">
                    Mostrando clientes {((page - 1) * limit) + 1} - {Math.min(page * limit, total)} de {total}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </Card>

        {/* Tabla */}
        {isLoading ? (
          <TableSkeleton />
        ) : clientesFiltrados.length === 0 ? (
          <EmptyState
            title="Sin resultados"
            description={debouncedBusqueda || filtroProvincia ? 'No se encontraron clientes con los filtros aplicados.' : 'No hay clientes registrados.'}
            action={
              !debouncedBusqueda && !filtroProvincia && (
                <Button onClick={() => navigate('/clientes/nuevo')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear primer cliente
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
                      onClick={() => toggleSort('nombre')}
                    >
                      <div className="flex items-center gap-1">
                        Cliente
                        <SortIndicator field="nombre" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th className="text-left p-4 text-xs font-medium text-theme-muted uppercase">Contacto</th>
                    <th
                      className="text-left p-4 text-xs font-medium text-theme-muted uppercase cursor-pointer hover:text-theme-primary"
                      onClick={() => toggleSort('ciudad')}
                    >
                      <div className="flex items-center gap-1">
                        Ciudad
                        <SortIndicator field="ciudad" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th
                      className="text-left p-4 text-xs font-medium text-theme-muted uppercase cursor-pointer hover:text-theme-primary"
                      onClick={() => toggleSort('provincia')}
                    >
                      <div className="flex items-center gap-1">
                        Provincia
                        <SortIndicator field="provincia" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th
                      className="text-left p-4 text-xs font-medium text-theme-muted uppercase cursor-pointer hover:text-theme-primary"
                      onClick={() => toggleSort('createdAt')}
                    >
                      <div className="flex items-center gap-1">
                        Creado
                        <SortIndicator field="createdAt" sortField={sortField} sortDir={sortDir} />
                      </div>
                    </th>
                    <th className="text-right p-4 text-xs font-medium text-theme-muted uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clientesFiltrados.map((cliente, i) => (
                    <motion.tr
                      key={cliente.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-theme last:border-0 hover:bg-theme-tertiary transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-accent">
                              {cliente.nombre.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-theme-primary">{cliente.nombre}</p>
                            {cliente.cif && (
                              <p className="text-xs text-theme-muted">CIF: {cliente.cif}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="space-y-1">
                          {cliente.email && (
                            <div className="flex items-center gap-1.5 text-sm text-theme-secondary">
                              <Mail className="w-3.5 h-3.5 text-theme-muted" />
                              {cliente.email}
                            </div>
                          )}
                          {cliente.telefono && (
                            <div className="flex items-center gap-1.5 text-sm text-theme-secondary">
                              <Phone className="w-3.5 h-3.5 text-theme-muted" />
                              {cliente.telefono}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-sm text-theme-secondary">
                          <Building2 className="w-3.5 h-3.5 text-theme-muted" />
                          {cliente.ciudad || 'No especificada'}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-sm text-theme-secondary">
                          <MapPin className="w-3.5 h-3.5 text-theme-muted" />
                          {cliente.provincia || 'No especificada'}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-sm text-theme-muted">
                          {new Date(cliente.createdAt).toLocaleDateString('es-ES')}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/clientes/${cliente.id}`)}
                            className="p-1.5 text-theme-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"
                            title="Ver detalle"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => navigate(`/clientes/${cliente.id}/editar`)}
                            className="p-1.5 text-theme-muted hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(cliente.id)}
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

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-theme">
                <div className="text-sm text-theme-muted">
                  Página {page} de {totalPages}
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
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal de confirmación de eliminación */}
        <Modal
          isOpen={!!showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(null)}
          title="Eliminar Cliente"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-sm text-theme-secondary">
              ¿Estás seguro de que quieres eliminar este cliente? Esta acción no se puede deshacer.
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
