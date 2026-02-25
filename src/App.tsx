import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import VerifyEmail from './pages/auth/VerifyEmail'

// Landing Pages
import GestionExpedientes from './pages/landing/GestionExpedientes'
import FacturacionVerifactu from './pages/landing/FacturacionVerifactu'
import CalendarioJudicial from './pages/landing/CalendarioJudicial'
import PortalCliente from './pages/landing/PortalCliente'
import IALegal from './pages/landing/IALegal'
import Integraciones from './pages/landing/Integraciones'
import SolucionAutonomos from './pages/landing/SolucionAutonomos'
import SolucionDespachosPequenos from './pages/landing/SolucionDespachosPequenos'
import SolucionBufetesMedianos from './pages/landing/SolucionBufetesMedianos'
import SolucionGrandesBufetes from './pages/landing/SolucionGrandesBufetes'
import GuiaVerifactu from './pages/landing/GuiaVerifactu'
import ComparativaMNProgram from './pages/landing/ComparativaMNProgram'
import SobreNosotros from './pages/landing/SobreNosotros'
import Demo from './pages/landing/Demo'
import PillarPage from './pages/landing/PillarPage'

// M1 - Core Legal
import Expedientes from './pages/core/Expedientes'
import ExpedienteDetail from './pages/ExpedienteDetail'
import Calendario from './pages/core/Calendario'
import Audiencias from './pages/core/Audiencias'
import Prescripciones from './pages/core/Prescripciones'
import CoreDashboard from './pages/core/CoreDashboard'
import ExpedienteNuevo from './pages/core/ExpedienteNuevo'
import PlazosProcesales from './pages/core/PlazosProcesales'

// M2 - Gestión Documental
import Biblioteca from './pages/documentos/Biblioteca'
import DocumentoDetalle from './pages/documentos/DocumentoDetalle'
import Buscar from './pages/documentos/Buscar'
import BusquedaAvanzada from './pages/documentos/BusquedaAvanzada'
import OCR from './pages/documentos/OCR'
import OCRProcesar from './pages/documentos/OCRProcesar'
import OCRResultados from './pages/documentos/OCRResultados'

// M3 - Finanzas
import Facturacion from './pages/finanzas/Facturacion'
import Contabilidad from './pages/finanzas/Contabilidad'
import Gastos from './pages/finanzas/Gastos'
import Rentabilidad from './pages/finanzas/Rentabilidad'

// M4 - Cobranza
import Cobranza from './pages/cobranza/Cobranza'
import CobranzaProveedores from './pages/cobranza/Proveedores'
import CobranzaConfig from './pages/cobranza/Config'
import Vencimientos from './pages/cobranza/Vencimientos'
import GestionCobros from './pages/cobranza/GestionCobros'

// M5 - Tiempo & Tareas
import Tareas from './pages/tiempo/Tareas'
import TareaForm from './pages/tiempo/TareaForm'
import TareaDetail from './pages/tiempo/TareaDetail'
import Tiempo from './pages/tiempo/Tiempo'
import RegistroHoras from './pages/tiempo/RegistroHoras'
import TiempoInformes from './pages/tiempo/Informes'
import ReporteAbogado from './pages/tiempo/ReporteAbogado'
import ReporteProyecto from './pages/tiempo/ReporteProyecto'

// M6 - Comunicaciones
import Mensajes from './pages/comunicaciones/Mensajes'
import Conversacion from './pages/comunicaciones/Conversacion'
import NuevoMensaje from './pages/comunicaciones/NuevoMensaje'
import Juzgados from './pages/comunicaciones/Juzgados'
import JuzgadoDetail from './pages/comunicaciones/JuzgadoDetail'
import Notificaciones from './pages/comunicaciones/Notificaciones'
import ConfigNotificaciones from './pages/comunicaciones/ConfigNotificaciones'

// M7 - Portal Cliente
import PortalClientePage from './pages/portal/PortalCliente'

// M8 - Firmas Digitales
import Firmas from './pages/firmas/SignatureManagement'
import FirmarDocumento from './pages/firmas/FirmarDocumento'
import HistorialFirmas from './pages/firmas/HistorialFirmas'
import ConfigFirma from './pages/firmas/ConfigFirma'

// M9 - Informes & BI
import Informes from './pages/informes/Informes'
import KPIs from './pages/informes/KPIs'
import ReportesFinancieros from './pages/informes/ReportesFinancieros'
import ReportesOperativos from './pages/informes/ReportesOperativos'
import AnalisisPredictivo from './pages/informes/AnalisisPredictivo'

// M10 - Biblioteca Legal
import Legislacion from './pages/biblioteca/Legislacion'
import Plantillas from './pages/biblioteca/Plantillas'
import BOE from './pages/biblioteca/BOE'
import CENDOJ from './pages/biblioteca/CENDOJ'
import Jurisprudencia from './pages/biblioteca/Jurisprudencia'
import Doctrina from './pages/biblioteca/Doctrina'
import PlantillaForm from './pages/biblioteca/PlantillaForm'
import UsarPlantilla from './pages/biblioteca/UsarPlantilla'

// M11 - IA Legal
import IAChat from './pages/ia/Chat'
import IABusqueda from './pages/ia/Busqueda'
import IAGenerador from './pages/ia/Generador'
import NuevaConversacion from './pages/ia/NuevaConversacion'
import HistorialChat from './pages/ia/HistorialChat'
import ResultadosBusqueda from './pages/ia/ResultadosBusqueda'
import CrearEscrito from './pages/ia/CrearEscrito'
import EscritosGuardados from './pages/ia/EscritosGuardados'
import AnalisisContratos from './pages/ia/AnalisisContratos'
import SubirContrato from './pages/ia/SubirContrato'
import Predicciones from './pages/ia/Predicciones'

// M12 - Biblioteca Forense
import ForenseVerificar from './pages/forense/Verificar'
import VerificarDocumento from './pages/forense/VerificarDocumento'
import VerificarFirma from './pages/forense/VerificarFirma'
import InformesPericiales from './pages/forense/InformesPericiales'
import NuevoInforme from './pages/forense/NuevoInforme'

// M13 - Integraciones
import Lexnet from './pages/integraciones/Lexnet'
import IntegracionesPage from './pages/integraciones/Integraciones'
import EnvioLexNET from './pages/integraciones/EnvioLexNET'
import Office365 from './pages/integraciones/Office365'
import ConfigOffice from './pages/integraciones/ConfigOffice'
import GoogleWorkspace from './pages/integraciones/GoogleWorkspace'
import ConfigGoogle from './pages/integraciones/ConfigGoogle'
import APIRest from './pages/integraciones/APIRest'
import APIDocs from './pages/integraciones/APIDocs'

// Admin
import Admin from './pages/admin/Admin'

// F4 - CRM Pipeline
import CRMPipeline from './pages/crm/Pipeline'
import CRMLeads from './pages/crm/Leads'
import CRMContacto from './pages/crm/Contacto'
import CRMDashboard from './pages/crm/DashboardCRM'
import Oportunidades from './pages/crm/Oportunidades'
import OportunidadDetail from './pages/crm/OportunidadDetail'
import LeadForm from './pages/crm/LeadForm'

// M14 - CRM Clientes
import Clientes from './pages/clientes/Clientes'
import ClienteForm from './pages/clientes/ClienteForm'
import ClienteDetail from './pages/clientes/ClienteDetail'
import ContactosCliente from './pages/clientes/ContactosCliente'

// N7 - Turnos de Oficio
import OficioDashboard from './pages/oficio/DashboardOficio'
import Turnos from './pages/oficio/Turnos'
import Guardias from './pages/oficio/Guardias'
import Actuaciones from './pages/oficio/Actuaciones'
import Liquidacion from './pages/oficio/Liquidacion'

// Otros
import Bitacora from './pages/Bitacora'
import Conflictos from './pages/Conflictos'
import ConflictosPartesContrarias from './pages/ConflictosPartesContrarias'
import AnalisisConflictos from './pages/AnalisisConflictos'

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
        {/* Landing & Auth */}
        <Route path="/" element={<PillarPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* Landing Pages - Marketing */}
        <Route path="/software-gestion-abogados" element={<PillarPage />} />
        <Route path="/gestion-expedientes-abogados" element={<GestionExpedientes />} />
        <Route path="/facturacion-abogados-verifactu" element={<FacturacionVerifactu />} />
        <Route path="/calendario-judicial-plazos" element={<CalendarioJudicial />} />
        <Route path="/portal-cliente-abogados" element={<PortalClientePage />} />
        <Route path="/ia-legal-abogados" element={<IALegal />} />
        <Route path="/integraciones" element={<IntegracionesPage />} />
        <Route path="/soluciones/autonomos" element={<SolucionAutonomos />} />
        <Route path="/soluciones/despachos-pequenos" element={<SolucionDespachosPequenos />} />
        <Route path="/soluciones/bufetes-medianos" element={<SolucionBufetesMedianos />} />
        <Route path="/soluciones/grandes-bufetes" element={<SolucionGrandesBufetes />} />
        <Route path="/sobre-nosotros" element={<SobreNosotros />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/guias/guia-verifactu-abogados" element={<GuiaVerifactu />} />
        <Route path="/comparativas/mn-program-vs-derechgo" element={<ComparativaMNProgram />} />

        {/* M1 - Core Legal */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/core/dashboard" element={<CoreDashboard />} />
        <Route path="/core/expedientes" element={<Expedientes />} />
        <Route path="/core/expedientes/nuevo" element={<ExpedienteNuevo />} />
        <Route path="/core/expedientes/:id" element={<ExpedienteDetail />} />
        <Route path="/core/calendario" element={<Calendario />} />
        <Route path="/core/audiencias" element={<Audiencias />} />
        <Route path="/core/prescripciones" element={<Prescripciones />} />
        <Route path="/core/plazos" element={<PlazosProcesales />} />

        {/* M2 - Gestión Documental */}
        <Route path="/documentos/biblioteca" element={<Biblioteca />} />
        <Route path="/documentos/biblioteca/:id" element={<DocumentoDetalle />} />
        <Route path="/documentos/buscar" element={<Buscar />} />
        <Route path="/documentos/buscar/avanzada" element={<BusquedaAvanzada />} />
        <Route path="/documentos/ocr" element={<OCR />} />
        <Route path="/documentos/ocr/procesar" element={<OCRProcesar />} />
        <Route path="/documentos/ocr/resultados" element={<OCRResultados />} />

        {/* M3 - Finanzas */}
        <Route path="/finanzas/facturacion" element={<Facturacion />} />
        <Route path="/finanzas/contabilidad" element={<Contabilidad />} />
        <Route path="/finanzas/gastos" element={<Gastos />} />
        <Route path="/finanzas/rentabilidad" element={<Rentabilidad />} />

        {/* M4 - Cobranza */}
        <Route path="/cobranza/dashboard" element={<Cobranza />} />
        <Route path="/cobranza/gestion" element={<GestionCobros />} />
        <Route path="/cobranza/vencimientos" element={<Vencimientos />} />
        <Route path="/cobranza/proveedores" element={<CobranzaProveedores />} />
        <Route path="/cobranza/config" element={<CobranzaConfig />} />

        {/* M5 - Tiempo & Tareas */}
        <Route path="/tiempo/tareas" element={<Tareas />} />
        <Route path="/tiempo/tareas/nueva" element={<TareaForm />} />
        <Route path="/tiempo/tareas/:id" element={<TareaDetail />} />
        <Route path="/tiempo/tareas/:id/editar" element={<TareaForm />} />
        <Route path="/tiempo/tracking" element={<Tiempo />} />
        <Route path="/tiempo/tracking/registro" element={<RegistroHoras />} />
        <Route path="/tiempo/informes" element={<TiempoInformes />} />
        <Route path="/tiempo/informes/abogado" element={<ReporteAbogado />} />
        <Route path="/tiempo/informes/proyecto" element={<ReporteProyecto />} />

        {/* M6 - Comunicaciones */}
        <Route path="/comunicaciones/mensajes" element={<Mensajes />} />
        <Route path="/comunicaciones/mensajes/nuevo" element={<NuevoMensaje />} />
        <Route path="/comunicaciones/mensajes/:id" element={<Conversacion />} />
        <Route path="/comunicaciones/juzgados" element={<Juzgados />} />
        <Route path="/comunicaciones/juzgados/:id" element={<JuzgadoDetail />} />
        <Route path="/comunicaciones/notificaciones" element={<Notificaciones />} />
        <Route path="/comunicaciones/notificaciones/config" element={<ConfigNotificaciones />} />

        {/* M7 - Portal Cliente */}
        <Route path="/portal" element={<PortalClientePage />} />
        <Route path="/portal-cliente" element={<PortalClientePage />} />

        {/* M8 - Firmas Digitales */}
        <Route path="/firmas" element={<Firmas />} />
        <Route path="/firmas/firmar/:id" element={<FirmarDocumento />} />
        <Route path="/firmas/historial" element={<HistorialFirmas />} />
        <Route path="/firmas/config" element={<ConfigFirma />} />

        {/* M9 - Informes & BI */}
        <Route path="/informes" element={<Informes />} />
        <Route path="/informes/kpis" element={<KPIs />} />
        <Route path="/informes/financieros" element={<ReportesFinancieros />} />
        <Route path="/informes/operativos" element={<ReportesOperativos />} />
        <Route path="/informes/predictivo" element={<AnalisisPredictivo />} />

        {/* M10 - Biblioteca Legal */}
        <Route path="/biblioteca/legislacion" element={<Legislacion />} />
        <Route path="/biblioteca/legislacion/boe" element={<BOE />} />
        <Route path="/biblioteca/legislacion/cendoj" element={<CENDOJ />} />
        <Route path="/biblioteca/legislacion/jurisprudencia" element={<Jurisprudencia />} />
        <Route path="/biblioteca/legislacion/doctrina" element={<Doctrina />} />
        <Route path="/biblioteca/plantillas" element={<Plantillas />} />
        <Route path="/biblioteca/plantillas/crear" element={<PlantillaForm />} />
        <Route path="/biblioteca/plantillas/:id/editar" element={<PlantillaForm />} />
        <Route path="/biblioteca/plantillas/:id/usar" element={<UsarPlantilla />} />

        {/* M11 - IA Legal */}
        <Route path="/ia/chat" element={<IAChat />} />
        <Route path="/ia/chat/nueva" element={<NuevaConversacion />} />
        <Route path="/ia/chat/historial" element={<HistorialChat />} />
        <Route path="/ia/chat/:id" element={<IAChat />} />
        <Route path="/ia/busqueda" element={<IABusqueda />} />
        <Route path="/ia/busqueda/resultados" element={<ResultadosBusqueda />} />
        <Route path="/ia/generador" element={<IAGenerador />} />
        <Route path="/ia/generador/crear" element={<CrearEscrito />} />
        <Route path="/ia/generador/guardados" element={<EscritosGuardados />} />
        <Route path="/ia/analisis" element={<AnalisisContratos />} />
        <Route path="/ia/analisis/subir" element={<SubirContrato />} />
        <Route path="/ia/analisis/:id" element={<AnalisisContratos />} />
        <Route path="/ia/predicciones" element={<Predicciones />} />

        {/* M12 - Biblioteca Forense */}
        <Route path="/forense/verificar" element={<ForenseVerificar />} />
        <Route path="/forense/verificar/documento" element={<ForenseVerificar />} />
        <Route path="/forense/verificar/documento/:id" element={<VerificarDocumento />} />
        <Route path="/forense/verificar/firma" element={<VerificarFirma />} />
        <Route path="/forense/informes" element={<InformesPericiales />} />
        <Route path="/forense/informes/nuevo" element={<NuevoInforme />} />

        {/* M13 - Integraciones */}
        <Route path="/integraciones" element={<IntegracionesPage />} />
        <Route path="/integraciones/lexnet" element={<Lexnet />} />
        <Route path="/integraciones/lexnet/envio" element={<EnvioLexNET />} />
        <Route path="/integraciones/office" element={<Office365 />} />
        <Route path="/integraciones/office/config" element={<ConfigOffice />} />
        <Route path="/integraciones/google" element={<GoogleWorkspace />} />
        <Route path="/integraciones/google/config" element={<ConfigGoogle />} />
        <Route path="/integraciones/api" element={<APIRest />} />
        <Route path="/integraciones/api/docs" element={<APIDocs />} />

        {/* Admin */}
        <Route path="/admin" element={<Admin />} />

        {/* M14 - CRM (Clientes y Contactos) */}
        <Route path="/crm/dashboard" element={<CRMDashboard />} />
        <Route path="/crm/pipeline" element={<CRMPipeline />} />
        <Route path="/crm/leads" element={<CRMLeads />} />
        <Route path="/crm/leads/nuevo" element={<LeadForm />} />
        <Route path="/crm/leads/:id/editar" element={<LeadForm />} />
        <Route path="/crm/oportunidades" element={<Oportunidades />} />
        <Route path="/crm/oportunidades/:id" element={<OportunidadDetail />} />
        <Route path="/crm/contacto" element={<CRMContacto />} />
        <Route path="/contacto" element={<CRMContacto />} />

        {/* N7 - Turnos de Oficio */}
        <Route path="/oficio/dashboard" element={<OficioDashboard />} />
        <Route path="/oficio/turnos" element={<Turnos />} />
        <Route path="/oficio/guardias" element={<Guardias />} />
        <Route path="/oficio/actuaciones" element={<Actuaciones />} />
        <Route path="/oficio/liquidacion" element={<Liquidacion />} />

        {/* M14 - Clientes (rutas principales) */}
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/clientes/nuevo" element={<ClienteForm />} />
        <Route path="/clientes/:id" element={<ClienteDetail />} />
        <Route path="/clientes/:id/editar" element={<ClienteForm />} />
        <Route path="/clientes/:id/contactos" element={<ContactosCliente />} />

        {/* Otros (compatibilidad) */}
        <Route path="/expedientes" element={<Expedientes />} />
        <Route path="/expedientes/:id" element={<ExpedienteDetail />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route path="/mensajes" element={<Mensajes />} />
        <Route path="/facturacion" element={<Facturacion />} />
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/tareas" element={<Tareas />} />
        <Route path="/audiencias" element={<Audiencias />} />
        <Route path="/cobranza" element={<Cobranza />} />
        <Route path="/gastos" element={<Gastos />} />
        <Route path="/plantillas" element={<Plantillas />} />
        <Route path="/notificaciones" element={<Notificaciones />} />
        <Route path="/bitacora" element={<Bitacora />} />
        <Route path="/proveedores" element={<CobranzaProveedores />} />
        <Route path="/contabilidad" element={<Contabilidad />} />
        <Route path="/tiempo" element={<Tiempo />} />
        <Route path="/prescripciones" element={<Prescripciones />} />
        <Route path="/conflictos/partes" element={<ConflictosPartesContrarias />} />
        <Route path="/conflictos" element={<Conflictos />} />
        <Route path="/conflictos/analisis" element={<AnalisisConflictos />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  )
}

export default App
