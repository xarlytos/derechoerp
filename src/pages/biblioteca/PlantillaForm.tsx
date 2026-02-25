/**
 * Formulario para crear/editar plantillas de documentos
 * 
 * Permite crear nuevas plantillas con variables dinámicas
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  FileText,
  Type,
  Calendar,
  Hash,
  ToggleLeft,
  AlertCircle,
  CheckCircle2,
  X,
  Upload,
  Variable,
  Eye,
  FileSignature,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useNavigate, useParams } from 'react-router-dom';
import type { UserRole } from '@/types/roles';
import { crearPlantilla, actualizarPlantilla, obtenerPlantillaPorId } from '@/services/bibliotecaLegalApi';

interface Variable {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select';
  description: string;
  required: boolean;
  defaultValue?: string;
  options?: string[];
}

interface Plantilla {
  id?: string;
  title: string;
  description: string;
  category: string;
  type: 'word' | 'excel' | 'pdf';
  content?: string;
  fileUrl?: string;
  variables: Variable[];
  tags: string[];
  isPublic: boolean;
  allowedRoles: UserRole[];
}

const categorias = [
  { id: 'demandas', nombre: 'Demandas y Escritos', icon: FileSignature },
  { id: 'contratos', nombre: 'Contratos', icon: FileText },
  { id: 'administrativo', nombre: 'Administrativo', icon: FileText },
  { id: 'correspondencia', nombre: 'Correspondencia', icon: FileText },
  { id: 'empresas', nombre: 'Empresas', icon: FileText },
];

const tiposDocumento = [
  { id: 'word', nombre: 'Word (.docx)', icon: FileText },
  { id: 'excel', nombre: 'Excel (.xlsx)', icon: FileText },
  { id: 'pdf', nombre: 'PDF (.pdf)', icon: FileText },
];

const rolesDisponibles: UserRole[] = [
  'super_admin',
  'socio',
  'abogado_senior',
  'abogado_junior',
  'paralegal',
  'secretario',
  'administrador',
];

export default function PlantillaForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [plantilla, setPlantilla] = useState<Plantilla>({
    title: '',
    description: '',
    category: '',
    type: 'word',
    content: '',
    variables: [],
    tags: [],
    isPublic: true,
    allowedRoles: ['super_admin', 'socio', 'abogado_senior', 'abogado_junior', 'paralegal'],
  });

  const [nuevaVariable, setNuevaVariable] = useState<Variable>({
    id: '',
    name: '',
    type: 'text',
    description: '',
    required: false,
  });

  const [nuevoTag, setNuevoTag] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [modoVista, setModoVista] = useState<'editar' | 'vista_previa'>('editar');

  // Cargar plantilla si estamos editando
  useEffect(() => {
    if (isEditing && id) {
      const cargarPlantilla = async () => {
        try {
          const data = await obtenerPlantillaPorId(id);
          // Mapear datos del backend al formato del formulario
          setPlantilla({
            id: data.id,
            title: data.title,
            description: data.description,
            category: data.category,
            type: data.type,
            fileUrl: data.fileUrl,
            variables: data.variables.map(v => ({
              id: v.id,
              name: v.name,
              type: v.type,
              description: v.description,
              required: v.required,
              defaultValue: v.defaultValue,
              options: v.options,
            })),
            tags: data.tags,
            isPublic: data.isPublic,
            allowedRoles: data.allowedRoles as UserRole[],
          });
        } catch (err) {
          setError('Error al cargar la plantilla');
          console.error(err);
        }
      };
      cargarPlantilla();
    }
  }, [isEditing, id]);

  const handleGuardar = async () => {
    // Validaciones
    if (!plantilla.title.trim()) {
      setError('El título es obligatorio');
      return;
    }
    if (!plantilla.category) {
      setError('Debes seleccionar una categoría');
      return;
    }

    setGuardando(true);
    setError(null);

    try {
      if (isEditing && plantilla.id) {
        // Actualizar plantilla existente
        await actualizarPlantilla(plantilla.id, {
          title: plantilla.title,
          description: plantilla.description,
          category: plantilla.category,
          type: plantilla.type,
          variables: plantilla.variables,
          tags: plantilla.tags,
          isPublic: plantilla.isPublic,
          allowedRoles: plantilla.allowedRoles,
        });
      } else {
        // Crear nueva plantilla
        await crearPlantilla({
          title: plantilla.title,
          description: plantilla.description,
          category: plantilla.category,
          type: plantilla.type,
          variables: plantilla.variables,
          tags: plantilla.tags,
          isPublic: plantilla.isPublic,
          allowedRoles: plantilla.allowedRoles,
        });
      }
      
      setExito(true);
      setTimeout(() => {
        navigate('/biblioteca/plantillas');
      }, 1500);
    } catch (err) {
      setError('Error al guardar la plantilla');
      console.error(err);
    } finally {
      setGuardando(false);
    }
  };

  const agregarVariable = () => {
    if (!nuevaVariable.name.trim()) return;

    const variable: Variable = {
      ...nuevaVariable,
      id: Date.now().toString(),
    };

    setPlantilla(prev => ({
      ...prev,
      variables: [...prev.variables, variable],
    }));

    setNuevaVariable({
      id: '',
      name: '',
      type: 'text',
      description: '',
      required: false,
    });
  };

  const eliminarVariable = (variableId: string) => {
    setPlantilla(prev => ({
      ...prev,
      variables: prev.variables.filter(v => v.id !== variableId),
    }));
  };

  const agregarTag = () => {
    if (!nuevoTag.trim()) return;
    if (plantilla.tags.includes(nuevoTag.trim())) return;

    setPlantilla(prev => ({
      ...prev,
      tags: [...prev.tags, nuevoTag.trim()],
    }));
    setNuevoTag('');
  };

  const eliminarTag = (tag: string) => {
    setPlantilla(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'text': return <Type className="w-4 h-4" />;
      case 'number': return <Hash className="w-4 h-4" />;
      case 'date': return <Calendar className="w-4 h-4" />;
      case 'boolean': return <ToggleLeft className="w-4 h-4" />;
      default: return <Type className="w-4 h-4" />;
    }
  };

  return (
    <AppLayout title={isEditing ? 'Editar Plantilla' : 'Nueva Plantilla'}>
      <div className="min-h-screen bg-theme-primary">
        {/* Header */}
        <div className="px-6 py-6 border-b border-theme">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/biblioteca/plantillas')}
                className="p-2 text-theme-secondary hover:text-theme-primary hover:bg-theme-hover rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-theme-primary">
                  {isEditing ? 'Editar Plantilla' : 'Nueva Plantilla'}
                </h1>
                <p className="text-theme-secondary">
                  {isEditing 
                    ? 'Modifica los detalles de la plantilla existente'
                    : 'Crea una nueva plantilla con variables dinámicas'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex bg-theme-secondary border border-theme rounded-lg p-1">
                <button
                  onClick={() => setModoVista('editar')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                    modoVista === 'editar'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => setModoVista('vista_previa')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                    modoVista === 'vista_previa'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  Vista previa
                </button>
              </div>
              
              <button
                onClick={handleGuardar}
                disabled={guardando}
                className="flex items-center gap-2 px-6 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {guardando ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear')}
              </button>
            </div>
          </div>
        </div>

        {/* Mensajes */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-6 py-4 bg-red-500/10 border-b border-red-500/30"
            >
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                {error}
              </div>
            </motion.div>
          )}
          
          {exito && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-6 py-4 bg-emerald-500/10 border-b border-emerald-500/30"
            >
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                Plantilla guardada correctamente
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Contenido */}
        <div className="px-6 py-6">
          {modoVista === 'editar' ? (
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Columna izquierda - Información básica */}
                <div className="space-y-6">
                  <div className="p-6 bg-theme-secondary border border-theme rounded-xl">
                    <h2 className="text-lg font-semibold text-theme-primary mb-4">
                      Información Básica
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm text-theme-secondary mb-2">
                          Título *
                        </label>
                        <input
                          type="text"
                          value={plantilla.title}
                          onChange={(e) => setPlantilla(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Ej: Demanda Civil - Modelo Básico"
                          className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm text-theme-secondary mb-2">
                          Descripción
                        </label>
                        <textarea
                          value={plantilla.description}
                          onChange={(e) => setPlantilla(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe el propósito de esta plantilla..."
                          rows={3}
                          className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500 resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-theme-secondary mb-2">
                            Categoría *
                          </label>
                          <select
                            value={plantilla.category}
                            onChange={(e) => setPlantilla(prev => ({ ...prev, category: e.target.value }))}
                            className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-amber-500"
                          >
                            <option value="">Seleccionar...</option>
                            {categorias.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm text-theme-secondary mb-2">
                            Tipo de archivo
                          </label>
                          <select
                            value={plantilla.type}
                            onChange={(e) => setPlantilla(prev => ({ 
                              ...prev, 
                              type: e.target.value as 'word' | 'excel' | 'pdf'
                            }))}
                            className="w-full px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-amber-500"
                          >
                            {tiposDocumento.map(tipo => (
                              <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm text-theme-secondary mb-2">
                          Etiquetas
                        </label>
                        <div className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={nuevoTag}
                            onChange={(e) => setNuevoTag(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), agregarTag())}
                            placeholder="Añadir etiqueta..."
                            className="flex-1 px-4 py-2 bg-theme-primary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500"
                          />
                          <button
                            type="button"
                            onClick={agregarTag}
                            className="px-4 py-2 bg-theme-tertiary text-theme-primary rounded-lg hover:bg-theme-hover transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {plantilla.tags.map(tag => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-amber-500/10 text-amber-400 rounded text-sm"
                            >
                              {tag}
                              <button
                                onClick={() => eliminarTag(tag)}
                                className="hover:text-amber-300"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Configuración de acceso */}
                  <div className="p-6 bg-theme-secondary border border-theme rounded-xl">
                    <h2 className="text-lg font-semibold text-theme-primary mb-4">
                      Configuración de Acceso
                    </h2>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-theme-primary font-medium">Plantilla pública</p>
                          <p className="text-sm text-theme-secondary">
                            Visible para todos los usuarios autorizados
                          </p>
                        </div>
                        <button
                          onClick={() => setPlantilla(prev => ({ ...prev, isPublic: !prev.isPublic }))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            plantilla.isPublic ? 'bg-amber-500' : 'bg-theme-tertiary'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              plantilla.isPublic ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div>
                        <p className="text-theme-primary font-medium mb-2">Roles con acceso</p>
                        <div className="space-y-2">
                          {rolesDisponibles.map(role => (
                            <label key={role} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={plantilla.allowedRoles.includes(role)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setPlantilla(prev => ({
                                      ...prev,
                                      allowedRoles: [...prev.allowedRoles, role],
                                    }));
                                  } else {
                                    setPlantilla(prev => ({
                                      ...prev,
                                      allowedRoles: prev.allowedRoles.filter(r => r !== role),
                                    }));
                                  }
                                }}
                                className="rounded border-theme text-amber-500 focus:ring-amber-500"
                              />
                              <span className="text-sm text-theme-secondary capitalize">
                                {role.replace(/_/g, ' ')}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna derecha - Variables */}
                <div className="space-y-6">
                  <div className="p-6 bg-theme-secondary border border-theme rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-theme-primary">
                        Variables
                      </h2>
                      <span className="text-sm text-theme-secondary">
                        {plantilla.variables.length} variables
                      </span>
                    </div>
                    
                    <p className="text-sm text-theme-secondary mb-4">
                      Define las variables que se reemplazarán automáticamente al generar documentos.
                      Usa la sintaxis {"{"}{"{nombre_variable}"}{"}"} en tu plantilla.
                    </p>

                    {/* Lista de variables */}
                    <div className="space-y-2 mb-6">
                      {plantilla.variables.map((variable) => (
                        <div
                          key={variable.id}
                          className="flex items-center gap-3 p-3 bg-theme-primary border border-theme rounded-lg"
                        >
                          <div className="w-8 h-8 bg-amber-500/10 rounded-lg flex items-center justify-center">
                            {getTipoIcon(variable.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-theme-primary truncate">
                              {"{"}{"{"}{variable.name}{"}"}{"}"}
                            </p>
                            <p className="text-xs text-theme-secondary truncate">
                              {variable.description}
                            </p>
                          </div>
                          
                          {variable.required && (
                            <span className="text-xs text-red-400 bg-red-500/10 px-2 py-0.5 rounded">
                              Req.
                            </span>
                          )}
                          
                          <button
                            onClick={() => eliminarVariable(variable.id)}
                            className="p-1.5 text-theme-muted hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Formulario para nueva variable */}
                    <div className="p-4 bg-theme-primary border border-theme rounded-xl">
                      <h3 className="text-sm font-medium text-theme-primary mb-3">
                        Agregar variable
                      </h3>
                      
                      <div className="space-y-3">
                        <div>
                          <input
                            type="text"
                            value={nuevaVariable.name}
                            onChange={(e) => setNuevaVariable(prev => ({ 
                              ...prev, 
                              name: e.target.value.toLowerCase().replace(/\s+/g, '_')
                            }))}
                            placeholder="nombre_variable"
                            className="w-full px-3 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500 text-sm"
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={nuevaVariable.type}
                            onChange={(e) => setNuevaVariable(prev => ({ 
                              ...prev, 
                              type: e.target.value as Variable['type']
                            }))}
                            className="px-3 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary focus:outline-none focus:border-amber-500 text-sm"
                          >
                            <option value="text">Texto</option>
                            <option value="number">Número</option>
                            <option value="date">Fecha</option>
                            <option value="boolean">Sí/No</option>
                            <option value="select">Selección</option>
                          </select>
                          
                          <label className="flex items-center gap-2 px-3 py-2">
                            <input
                              type="checkbox"
                              checked={nuevaVariable.required}
                              onChange={(e) => setNuevaVariable(prev => ({ 
                                ...prev, 
                                required: e.target.checked 
                              }))}
                              className="rounded border-theme text-amber-500 focus:ring-amber-500"
                            />
                            <span className="text-sm text-theme-secondary">Obligatorio</span>
                          </label>
                        </div>
                        
                        <input
                          type="text"
                          value={nuevaVariable.description}
                          onChange={(e) => setNuevaVariable(prev => ({ 
                            ...prev, 
                            description: e.target.value 
                          }))}
                          placeholder="Descripción de la variable"
                          className="w-full px-3 py-2 bg-theme-secondary border border-theme rounded-lg text-theme-primary placeholder-theme-muted focus:outline-none focus:border-amber-500 text-sm"
                        />
                        
                        <button
                          type="button"
                          onClick={agregarVariable}
                          disabled={!nuevaVariable.name.trim()}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 text-slate-950 font-medium rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-4 h-4" />
                          Agregar Variable
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Subir archivo */}
                  <div className="p-6 bg-theme-secondary border border-theme rounded-xl">
                    <h2 className="text-lg font-semibold text-theme-primary mb-4">
                      Archivo de Plantilla
                    </h2>
                    
                    <div className="border-2 border-dashed border-theme-tertiary rounded-xl p-8 text-center">
                      <Upload className="w-12 h-12 mx-auto mb-4 text-theme-muted" />
                      <p className="text-theme-primary font-medium mb-2">
                        Arrastra tu archivo aquí
                      </p>
                      <p className="text-sm text-theme-secondary mb-4">
                        o haz clic para seleccionar
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          // TODO: Implementar upload
                        }}
                        className="px-4 py-2 bg-theme-tertiary text-theme-primary rounded-lg hover:bg-theme-hover transition-colors"
                      >
                        Seleccionar archivo
                      </button>
                      <p className="text-xs text-theme-muted mt-4">
                        Formatos soportados: .docx, .xlsx, .pdf (Max. 10MB)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <div className="p-8 bg-theme-secondary border border-theme rounded-xl">
                <h2 className="text-xl font-bold text-theme-primary mb-4">
                  Vista Previa
                </h2>
                
                <div className="p-6 bg-white rounded-lg">
                  <div className="text-slate-950">
                    <h3 className="text-2xl font-bold mb-4">{plantilla.title || 'Título de la Plantilla'}</h3>
                    
                    <p className="text-slate-600 mb-6">
                      {plantilla.description || 'Descripción de la plantilla...'}
                    </p>
                    
                    <hr className="my-6 border-slate-200" />
                    
                    <div className="space-y-4">
                      <p>
                        Esta es una vista previa de cómo se verá el documento generado.
                        Las variables se reemplazarán con los valores proporcionados.
                      </p>
                      
                      {plantilla.variables.map(v => (
                        <div key={v.id} className="p-3 bg-slate-100 rounded">
                          <span className="font-mono text-amber-600">{"{"}{"{"}{v.name}{"}"}{"}"}</span>
                          <span className="text-slate-600 ml-2">- {v.description}</span>
                          {v.required && <span className="text-red-500 ml-2">*</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
