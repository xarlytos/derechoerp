// M11 - IA Legal: Crear Escrito
// Formulario detallado para generar escritos con IA

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Sparkles, FileText, User, Building2, Scale,
  Send, Loader2, AlertCircle, ChevronRight, CheckCircle2
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { iaService } from '@/services/iaService';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';

const tiposEscritos = [
  { id: 'demanda', nombre: 'Demanda', categoria: 'Procesal', icon: '📋' },
  { id: 'contestacion', nombre: 'Contestación a demanda', categoria: 'Procesal', icon: '📝' },
  { id: 'recurso', nombre: 'Recurso de apelación', categoria: 'Procesal', icon: '🔄' },
  { id: 'subsanacion', nombre: 'Subsanación de defectos', categoria: 'Procesal', icon: '✏️' },
  { id: 'alegaciones', nombre: 'Alegaciones previas', categoria: 'Procesal', icon: '📃' },
  { id: 'escrito', nombre: 'Escrito general', categoria: 'General', icon: '📄' },
];

const materias = [
  { id: 'civil', nombre: 'Civil' },
  { id: 'penal', nombre: 'Penal' },
  { id: 'laboral', nombre: 'Laboral' },
  { id: 'administrativo', nombre: 'Administrativo' },
  { id: 'mercantil', nombre: 'Mercantil' },
];

export default function CrearEscrito() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [paso, setPaso] = useState(1);
  const [tipoSeleccionado, setTipoSeleccionado] = useState('');
  const [materiaSeleccionada, setMateriaSeleccionada] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [escritoGenerado, setEscritoGenerado] = useState<any | null>(null);
  
  const [formData, setFormData] = useState({
    // Datos del cliente
    nombreCliente: '',
    dniCliente: '',
    direccionCliente: '',
    telefonoCliente: '',
    emailCliente: '',
    
    // Datos de la parte contraria
    nombreContrario: '',
    dniContrario: '',
    direccionContrario: '',
    
    // Datos del procedimiento
    juzgado: '',
    numeroProcedimiento: '',
    tipoProcedimiento: '',
    materia: '',
    
    // Contenido del caso
    hechos: '',
    fundamentosDerecho: '',
    petitum: '',
    
    // Opciones avanzadas
    tono: 'formal',
    longitud: 'detallado',
    incluyeJurisprudencia: true,
  });

  const updateFormField = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
  };

  const generarEscrito = async () => {
    setIsGenerating(true);
    try {
      const escrito = await iaService.generarEscrito(tipoSeleccionado, {
        ...formData,
        tipo: tipoSeleccionado,
        materia: materiaSeleccionada,
      });
      setEscritoGenerado(escrito);
      setPaso(4);
      showToast({
        type: 'success',
        title: 'Escrito generado',
        message: 'El escrito ha sido generado exitosamente',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo generar el escrito. Intenta de nuevo.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const guardarEscrito = async () => {
    try {
      await iaService.guardarEscrito(escritoGenerado);
      showToast({
        type: 'success',
        title: 'Guardado',
        message: 'Escrito guardado correctamente',
      });
      navigate('/ia/generador/guardados');
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'No se pudo guardar el escrito',
      });
    }
  };

  const isPasoValido = () => {
    switch (paso) {
      case 1:
        return tipoSeleccionado && materiaSeleccionada;
      case 2:
        return formData.nombreCliente && formData.dniCliente;
      case 3:
        return formData.hechos && formData.petitum;
      default:
        return true;
    }
  };

  const renderPaso1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-theme-primary mb-4">Selecciona el tipo de escrito</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tiposEscritos.map((tipo) => (
            <button
              key={tipo.id}
              onClick={() => setTipoSeleccionado(tipo.id)}
              className={`p-4 border rounded-xl text-left transition-all ${
                tipoSeleccionado === tipo.id
                  ? 'border-accent bg-accent/10'
                  : 'border-theme bg-theme-card hover:border-accent/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{tipo.icon}</span>
                <div>
                  <p className="font-medium text-theme-primary">{tipo.nombre}</p>
                  <p className="text-sm text-theme-muted">{tipo.categoria}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-theme-primary mb-4">Selecciona la materia</h3>
        <div className="flex flex-wrap gap-3">
          {materias.map((materia) => (
            <button
              key={materia.id}
              onClick={() => setMateriaSeleccionada(materia.id)}
              className={`px-4 py-2 rounded-xl border transition-all ${
                materiaSeleccionada === materia.id
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-theme bg-theme-card text-theme-secondary hover:border-accent/50'
              }`}
            >
              {materia.nombre}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPaso2 = () => (
    <div className="space-y-6">
      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
          <User className="w-5 h-5" />
          Datos del Cliente / Letrado
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Nombre completo"
            value={formData.nombreCliente}
            onChange={(e) => updateFormField('nombreCliente', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="DNI/NIE"
            value={formData.dniCliente}
            onChange={(e) => updateFormField('dniCliente', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Dirección"
            value={formData.direccionCliente}
            onChange={(e) => updateFormField('direccionCliente', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Teléfono"
            value={formData.telefonoCliente}
            onChange={(e) => updateFormField('telefonoCliente', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          Datos de la Parte Contraria
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Nombre / Razón social"
            value={formData.nombreContrario}
            onChange={(e) => updateFormField('nombreContrario', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="DNI/CIF"
            value={formData.dniContrario}
            onChange={(e) => updateFormField('dniContrario', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Dirección"
            value={formData.direccionContrario}
            onChange={(e) => updateFormField('direccionContrario', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent md:col-span-2"
          />
        </div>
      </div>

      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4 flex items-center gap-2">
          <Scale className="w-5 h-5" />
          Datos del Procedimiento
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Juzgado/Tribunal"
            value={formData.juzgado}
            onChange={(e) => updateFormField('juzgado', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Número de procedimiento"
            value={formData.numeroProcedimiento}
            onChange={(e) => updateFormField('numeroProcedimiento', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Tipo de procedimiento"
            value={formData.tipoProcedimiento}
            onChange={(e) => updateFormField('tipoProcedimiento', e.target.value)}
            className="px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent md:col-span-2"
          />
        </div>
      </div>
    </div>
  );

  const renderPaso3 = () => (
    <div className="space-y-6">
      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4">Hechos</h3>
        <textarea
          placeholder="Describe los hechos relevantes del caso..."
          value={formData.hechos}
          onChange={(e) => updateFormField('hechos', e.target.value)}
          rows={6}
          className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent resize-none"
        />
        <p className="text-sm text-theme-muted mt-2">
          Incluye fechas, personas involucradas y eventos importantes
        </p>
      </div>

      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4">Fundamentos de Derecho</h3>
        <textarea
          placeholder="Artículos y normativa aplicable..."
          value={formData.fundamentosDerecho}
          onChange={(e) => updateFormField('fundamentosDerecho', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent resize-none"
        />
      </div>

      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4">Petitum (Petición)</h3>
        <textarea
          placeholder="¿Qué se solicita al tribunal?"
          value={formData.petitum}
          onChange={(e) => updateFormField('petitum', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary placeholder-theme-muted focus:outline-none focus:border-accent resize-none"
        />
      </div>

      <div className="bg-theme-card border border-theme rounded-xl p-6">
        <h3 className="text-lg font-semibold text-theme-primary mb-4">Opciones avanzadas</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-theme-secondary mb-2">Tono del escrito</label>
            <select
              value={formData.tono}
              onChange={(e) => updateFormField('tono', e.target.value)}
              className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="formal">Formal</option>
              <option value="enfatico">Enfático</option>
              <option value="conciliador">Conciliador</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-theme-secondary mb-2">Nivel de detalle</label>
            <select
              value={formData.longitud}
              onChange={(e) => updateFormField('longitud', e.target.value)}
              className="w-full px-4 py-3 bg-theme-tertiary border border-theme rounded-xl text-theme-primary"
            >
              <option value="conciso">Conciso</option>
              <option value="detallado">Detallado</option>
              <option value="exhaustivo">Exhaustivo</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-3 mt-4 cursor-pointer"
        >
          <input
            type="checkbox"
            checked={formData.incluyeJurisprudencia}
            onChange={(e) => updateFormField('incluyeJurisprudencia', e.target.checked)}
            className="w-5 h-5 rounded border-theme bg-theme-tertiary text-accent focus:ring-accent"
          />
          <span className="text-theme-secondary">Incluir referencias a jurisprudencia relevante</span>
        </label>
      </div>
    </div>
  );

  const renderPaso4 = () => (
    <div className="space-y-6">
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          <div>
            <p className="font-semibold text-emerald-400">Escrito generado exitosamente</p>
            <p className="text-sm text-emerald-400/80">Revisa el contenido antes de guardar o exportar</p>
          </div>
        </div>
      </div>

      <div className="bg-theme-card border border-theme rounded-xl"
        >
        <div className="p-4 border-b border-theme flex items-center justify-between"
        >
          <h3 className="font-semibold text-theme-primary">Vista previa del escrito</h3>
          <div className="flex gap-2"
          >
            <Button variant="secondary" size="sm">
              Copiar
            </Button>
            <Button variant="secondary" size="sm">
              Descargar PDF
            </Button>
          </div>
        </div>

        <div className="p-6"
        >
          <pre className="whitespace-pre-wrap text-sm text-theme-primary font-mono leading-relaxed"
          >
            {escritoGenerado?.contenido || 'AL JUZGADO DE PRIMERA INSTANCIA...\n\nD./Dña. ___, abogado/a...\n\nDICE:...'}
          </pre>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl"
      >
        <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
        <p className="text-sm text-amber-400">
          Este escrito ha sido generado por IA como borrador. Debes revisarlo, verificar la información y personalizarlo antes de su presentación oficial.
        </p>
      </div>
    </div>
  );

  return (
    <AppLayout title="Crear Escrito" subtitle="Genera un escrito legal con IA">
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/ia/generador')}
            className="p-2 hover:bg-theme-tertiary rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-theme-secondary" />
          </button>
          
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">Crear Escrito</h1>
            <p className="text-theme-secondary">Completa el formulario para generar un escrito legal</p>
          </div>
        </div>

        {/* Indicador de pasos */}
        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3, 4].map((numero, index) => (
            <>
              <div
                key={numero}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  paso >= numero
                    ? 'bg-accent text-white'
                    : 'bg-theme-tertiary text-theme-muted'
                }`}
              >
                {paso > numero ? <CheckCircle2 className="w-5 h-5" /> : numero}
              </div>
              {index < 3 && (
                <div
                  className={`w-16 h-1 mx-2 ${
                    paso > numero ? 'bg-accent' : 'bg-theme-tertiary'
                  }`}
                />
              )}
            </>
          ))}
        </div>

        {/* Contenido del paso */}
        <motion.div
          key={paso}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {paso === 1 && renderPaso1()}
          {paso === 2 && renderPaso2()}
          {paso === 3 && renderPaso3()}
          {paso === 4 && renderPaso4()}
        </motion.div>

        {/* Navegación */}
        {paso < 4 && (
          <div className="flex justify-between mt-8 pt-6 border-t border-theme">
            <Button
              variant="secondary"
              onClick={() => setPaso(paso - 1)}
              disabled={paso === 1}
            >
              Anterior
            </Button>
            
            {paso < 3 ? (
              <Button
                onClick={() => setPaso(paso + 1)}
                disabled={!isPasoValido()}
              >
                Siguiente
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={generarEscrito}
                disabled={!isPasoValido() || isGenerating}
                className="flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generar Escrito
                  </>
                )}
              </Button>
            )}
          </div>
        )}

        {/* Acciones finales */}
        {paso === 4 && (
          <div className="flex justify-between mt-8 pt-6 border-t border-theme">
            <Button
              variant="secondary"
              onClick={() => setPaso(1)}
            >
              Crear otro escrito
            </Button>
            
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate('/ia/generador/guardados')}
              >
                Ver guardados
              </Button>
              <Button
                onClick={guardarEscrito}
                className="flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Guardar Escrito
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
