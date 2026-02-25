import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Download, Eye, Search, Filter, X, Upload,
  File, FileSpreadsheet, FileImage, FileArchive, FileCode,
  Clock, AlertCircle, CheckCircle, ChevronDown, Grid, List,
  Trash2, Share2, MoreVertical
} from 'lucide-react';
import type { PortalDocumento, PortalExpediente } from '@/services/portalService';

interface PortalDocumentosProps {
  documentos: PortalDocumento[];
  expedientes: PortalExpediente[];
  isLoading?: boolean;
  onRefresh?: () => void;
  onUpload?: (file: File) => void;
}

const getFileIcon = (mimeType?: string) => {
  if (!mimeType) return FileText;
  
  if (mimeType.includes('pdf')) return FileText;
  if (mimeType.includes('image')) return FileImage;
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return FileSpreadsheet;
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z')) return FileArchive;
  if (mimeType.includes('html') || mimeType.includes('xml') || mimeType.includes('json')) return FileCode;
  
  return FileText;
};

const getFileColor = (mimeType?: string) => {
  if (!mimeType) return 'text-blue-400';
  
  if (mimeType.includes('pdf')) return 'text-red-400';
  if (mimeType.includes('image')) return 'text-purple-400';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'text-emerald-400';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'text-blue-400';
  if (mimeType.includes('zip') || mimeType.includes('rar')) return 'text-amber-400';
  
  return 'text-slate-400';
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return 'Tamaño desconocido';
  
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

export default function PortalDocumentos({
  documentos,
  expedientes,
  isLoading = false,
  onRefresh,
  onUpload
}: PortalDocumentosProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PortalDocumento | null>(null);

  const filteredDocumentos = useMemo(() => {
    return documentos.filter(doc => {
      const matchesSearch = !searchQuery || 
        doc.nombre.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = typeFilter === 'all' || 
        (typeFilter === 'pdf' && doc.mimeType?.includes('pdf')) ||
        (typeFilter === 'image' && doc.mimeType?.includes('image')) ||
        (typeFilter === 'office' && (doc.mimeType?.includes('word') || doc.mimeType?.includes('excel'))) ||
        (typeFilter === 'other' && !doc.mimeType?.includes('pdf') && !doc.mimeType?.includes('image') && !doc.mimeType?.includes('word') && !doc.mimeType?.includes('excel'));
      
      return matchesSearch && matchesType;
    });
  }, [documentos, searchQuery, typeFilter]);

  const getExpedienteName = (expedienteId?: string) => {
    if (!expedienteId) return 'General';
    const exp = expedientes.find(e => e.id === expedienteId);
    return exp?.numeroExpediente || 'General';
  };

  const toggleDocSelection = (docId: string) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(docId)) {
      newSelected.delete(docId);
    } else {
      newSelected.add(docId);
    }
    setSelectedDocs(newSelected);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onUpload) {
      onUpload(file);
    }
    setShowUploadModal(false);
  };

  if (previewDoc) {
    const FileIcon = getFileIcon(previewDoc.mimeType);
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setPreviewDoc(null)}
            className="flex items-center gap-2 px-4 py-2 text-theme-secondary hover:text-theme-primary transition-colors"
          >
            <X className="w-5 h-5" />
            Volver a documentos
          </button>
          
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors">
              <Download className="w-4 h-4" />
              Descargar
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-theme-secondary/60 border border-theme rounded-2xl p-8">
          <div className="flex items-start gap-6 mb-6">
            <div className="w-20 h-20 bg-theme-tertiary rounded-2xl flex items-center justify-center">
              <FileIcon className={`w-10 h-10 ${getFileColor(previewDoc.mimeType)}`} />
            </div>
            
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-theme-primary mb-2">{previewDoc.nombre}</h2>
              <div className="flex flex-wrap gap-4 text-sm text-theme-secondary">
                <span>{formatFileSize(previewDoc.tamano)}</span>
                <span>•</span>
                <span>{previewDoc.mimeType || 'Tipo desconocido'}</span>
                <span>•</span>
                <span>Subido el {new Date(previewDoc.createdAt).toLocaleDateString('es-ES')}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-theme-tertiary/30 rounded-xl">
              <p className="text-theme-muted mb-1">Expediente</p>
              <p className="font-medium text-theme-primary">{getExpedienteName(previewDoc.expedienteId)}</p>
            </div>
            
            <div className="p-4 bg-theme-tertiary/30 rounded-xl">
              <p className="text-theme-muted mb-1">Subido por</p>
              <p className="font-medium text-theme-primary">{previewDoc.subidoPor}</p>
            </div>
          </div>

          {/* Vista previa del documento (placeholder) */}
          <div className="mt-6 p-12 bg-theme-tertiary/30 rounded-2xl border-2 border-dashed border-theme flex flex-col items-center justify-center text-center">
            <FileIcon className={`w-16 h-16 ${getFileColor(previewDoc.mimeType)} mb-4 opacity-50`} />
            <p className="text-theme-secondary mb-2">Vista previa no disponible</p>
            <p className="text-sm text-theme-muted">Descarga el documento para ver su contenido</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-theme-primary">Mis Documentos</h2>
          <p className="text-sm text-theme-secondary">
            {filteredDocumentos.length} documento{filteredDocumentos.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {onUpload && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors"
            >
              <Upload className="w-4 h-4" />
              Subir documento
            </button>
          )}
          
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="px-4 py-2 bg-theme-secondary text-theme-primary rounded-xl hover:bg-theme-tertiary transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Actualizando...' : 'Actualizar'}
            </button>
          )}
        </div>
      </div>

      {/* Barra de herramientas */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-theme-muted" />
          <input
            type="text"
            placeholder="Buscar documentos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-theme-secondary/60 border border-theme rounded-xl text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-accent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-3 bg-theme-secondary/60 border border-theme rounded-xl text-theme-primary focus:outline-none focus:border-accent"
          >
            <option value="all">Todos los tipos</option>
            <option value="pdf">PDF</option>
            <option value="image">Imágenes</option>
            <option value="office">Office</option>
            <option value="other">Otros</option>
          </select>
          
          <div className="flex items-center bg-theme-secondary/60 border border-theme rounded-xl p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-accent text-white' : 'text-theme-secondary hover:text-theme-primary'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-accent text-white' : 'text-theme-secondary hover:text-theme-primary'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Lista de documentos */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-theme-secondary">Cargando documentos...</p>
        </div>
      ) : filteredDocumentos.length === 0 ? (
        <div className="text-center py-12 bg-theme-secondary/60 border border-theme rounded-2xl">
          <FileText className="w-16 h-16 text-theme-muted mx-auto mb-4" />
          <p className="text-theme-secondary">
            {searchQuery || typeFilter !== 'all' 
              ? 'No se encontraron documentos con esos filtros' 
              : 'No tienes documentos disponibles'}
          </p>
          {onUpload && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="mt-4 px-6 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors"
            >
              Subir tu primer documento
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredDocumentos.map((doc) => {
            const FileIcon = getFileIcon(doc.mimeType);
            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                className="p-4 bg-theme-secondary/60 border border-theme rounded-2xl cursor-pointer hover:border-accent/50 transition-all group"
                onClick={() => setPreviewDoc(doc)}
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-theme-tertiary rounded-xl flex items-center justify-center mb-3 group-hover:bg-accent/10 transition-colors">
                    <FileIcon className={`w-8 h-8 ${getFileColor(doc.mimeType)}`} />
                  </div>
                  
                  <p className="text-sm font-medium text-theme-primary line-clamp-2 mb-1">{doc.nombre}</p>
                  <p className="text-xs text-theme-muted">{formatFileSize(doc.tamano)}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredDocumentos.map((doc) => {
            const FileIcon = getFileIcon(doc.mimeType);
            return (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-theme-secondary/60 border border-theme rounded-xl flex items-center gap-4 group hover:border-accent/50 transition-all"
              >
                <div className="w-12 h-12 bg-theme-tertiary rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileIcon className={`w-6 h-6 ${getFileColor(doc.mimeType)}`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-theme-primary truncate">{doc.nombre}</p>
                  <div className="flex items-center gap-3 text-sm text-theme-muted">
                    <span>{formatFileSize(doc.tamano)}</span>
                    <span>•</span>
                    <span>{getExpedienteName(doc.expedienteId)}</span>
                    <span>•</span>
                    <span>{new Date(doc.createdAt).toLocaleDateString('es-ES')}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    className="p-2 text-theme-secondary hover:text-accent transition-colors"
                    onClick={() => setPreviewDoc(doc)}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-theme-secondary hover:text-accent transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal de upload */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-theme-secondary border border-theme rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-theme-primary mb-4">Subir documento</h3>
              
              <div className="border-2 border-dashed border-theme rounded-xl p-8 text-center">
                <Upload className="w-12 h-12 text-theme-muted mx-auto mb-4" />
                <p className="text-theme-secondary mb-4">Arrastra un archivo aquí o haz clic para seleccionar</p>
                
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Seleccionar archivo
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
              
              <button
                onClick={() => setShowUploadModal(false)}
                className="mt-4 w-full py-2 text-theme-secondary hover:text-theme-primary transition-colors"
              >
                Cancelar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { PortalDocumentos };
export type { PortalDocumentosProps };
