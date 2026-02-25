import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, User, Briefcase, Clock, DollarSign, Check, Quote, Calculator, Shield, FileText, Folder, Receipt, CalendarDays, Cpu } from 'lucide-react';
import { LandingNav } from '../../components/landing/LandingNav';
import { LandingFooter } from '../../components/landing/LandingFooter';

// Content from derechgo-contenido-v3.json - soluciones-autonomos page (lines 1090-1200)
const pageContent = {
  seo: {
    title: 'Software para Abogados Autónomos | DerechGo — Desde 29€/mes',
    description: 'Software de gestión diseñado para abogados autónomos. Expedientes, facturación VeriFactu, plazos y IA legal por 29€/mes. Sin permanencia.',
    keywords: 'software abogados autónomos, software facturación abogados autónomos',
    canonical: 'https://www.derechgo.com/soluciones/autonomos/',
    ogImage: '/images/og-autonomos.jpg'
  },
  hero: {
    h1: 'Software de Gestión para Abogados Autónomos',
    subtitle: 'No necesitas un ERP complejo ni un equipo de TI. DerechGo Starter te da todo lo que un abogado autónomo necesita por 29€/mes: expedientes, facturación VeriFactu, calendario de plazos e IA legal.',
    cta: { text: 'Empezar como autónomo →', url: '/register/' }
  },
  retos: {
    h2: 'Los retos específicos del abogado autónomo',
    paragraphs: [
      'Como abogado autónomo, tú lo haces todo. Captas clientes, gestionas los casos, redactas escritos, acudes a vistas, facturas, cobras, llevas la contabilidad y atiendes las llamadas de tus clientes. No tienes un equipo de administración ni un departamento de TI. Cada minuto que dedicas a tareas no facturables es un minuto menos para atender a tus clientes o para ti.',
      'Y ahora, además, la normativa VeriFactu te obliga a usar un software de facturación certificado. Ya no puedes facturar con Excel o con un programa genérico. Necesitas una solución que te simplifique la vida, no que te la complique.',
      'El Plan Starter de DerechGo está diseñado exactamente para ti. Es simple, completo y económico. Por 29€ al mes (23€ si pagas anualmente) tienes todo lo que necesitas para gestionar tu despacho unipersonal de forma profesional.'
    ]
  },
  planStarter: {
    h2: '¿Qué incluye el Plan Starter?',
    paragraphs: [
      'Expedientes ilimitados: organiza todos tus casos con documentos adjuntos, notas, estados personalizables y búsqueda instantánea. Facturación VeriFactu completa: genera facturas electrónicas en formato FACTURAe, envía a la AEAT automáticamente, controla cobros y genera informes fiscales. Calendario judicial: plazos con alertas automáticas, sincronización con Google Calendar y cálculo de días hábiles judiciales. Control de tiempo: registra horas trabajadas por expediente para facturar por horas o para medir tu productividad. IA Legal: genera borradores de escritos, analiza contratos, busca jurisprudencia y resume sentencias. Gestión documental: almacena todos tus documentos organizados por expediente con búsqueda por contenido. Hasta 3 usuarios y 10 GB de almacenamiento. Soporte por email con tiempo de respuesta de 24 horas.'
    ]
  },
  comparativa: {
    h2: 'Comparativa: DerechGo Starter vs tu setup actual',
    headers: ['Necesidad', 'Excel + Google + Facturador', 'DerechGo Starter 29€/mes'],
    rows: [
      ['Expedientes', 'Carpetas en el ordenador', 'Centralizados con búsqueda ✓'],
      ['Facturación', 'Programa genérico (no VeriFactu)', 'VeriFactu nativo automático ✓'],
      ['Plazos', 'Google Calendar manual', 'Alertas automáticas multinivel ✓'],
      ['IA Legal', 'No disponible', 'Escritos, contratos, jurisprudencia ✓'],
      ['Coste mensual', '0-30€ (pero sin VeriFactu)', '29€ todo incluido ✓'],
      ['Tiempo perdido', '10+ horas/semana en admin', '4 horas/semana máximo ✓']
    ]
  },
  testimonio: {
    h2: 'Testimonio',
    quote: 'Como abogada autónoma necesitaba algo simple y completo. Probé varias opciones pero eran demasiado complejas o demasiado caras para una sola persona. Con el plan Starter de DerechGo tengo todo lo que necesito por 29 euros al mes: expedientes, facturación VeriFactu, calendario de plazos y la IA para redactar escritos me ahorra horas cada semana. Fue la mejor decisión profesional del año.',
    autor: 'Laura Torres',
    role: 'Abogada Autónoma',
    location: 'Valencia',
    metric: 'Reemplazó Excel + Google Calendar + programa facturación'
  },
  cta: {
    h2: 'Empieza a gestionar tu despacho de forma profesional',
    text: '30 días gratis con todas las funcionalidades del plan Starter. Sin tarjeta de crédito.',
    button: { text: 'Empezar como autónomo →', url: '/register/' },
    subtext: 'Sin tarjeta de crédito · Configuración en 5 min · Cancela cuando quieras'
  }
};

export default function SolucionAutonomosPage() {
  return (
    <>
      <Helmet>
        <title>{pageContent.seo.title}</title>
        <meta name="description" content={pageContent.seo.description} />
        <meta name="keywords" content={pageContent.seo.keywords} />
        <link rel="canonical" href={pageContent.seo.canonical} />
        <meta property="og:title" content={pageContent.seo.title} />
        <meta property="og:description" content={pageContent.seo.description} />
        <meta property="og:image" content={pageContent.seo.ogImage} />
        <meta name="robots" content="index, follow" />
      </Helmet>

      <div className="min-h-screen bg-theme-primary">
        <LandingNav />
        
        {/* Hero */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-theme-secondary to-theme-primary" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-theme-primary mb-6">{pageContent.hero.h1}</h1>
              <p className="text-xl text-theme-secondary mb-8 max-w-3xl">{pageContent.hero.subtitle}</p>
              <motion.a href={pageContent.hero.cta.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white font-semibold text-lg rounded-xl hover:bg-emerald-600 transition-colors shadow-lg">
                {pageContent.hero.cta.text}<ArrowRight className="w-5 h-5" />
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Retos Section */}
        <section className="py-20 bg-theme-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.retos.h2}</h2>
              <div className="space-y-6">
                {pageContent.retos.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Plan Starter Section */}
        <section className="py-20 bg-emerald-500/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-8">{pageContent.planStarter.h2}</h2>
              <div className="space-y-6">
                {pageContent.planStarter.paragraphs.map((p, i) => <p key={i} className="text-lg text-theme-secondary leading-relaxed">{p}</p>)}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Comparativa Section */}
        <section className="py-20 bg-theme-secondary/20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-4">{pageContent.comparativa.h2}</h2>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-theme-card rounded-2xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-emerald-500/10">
                      {pageContent.comparativa.headers.map((header, i) => (
                        <th key={i} className="px-6 py-4 text-left font-semibold text-theme-primary">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageContent.comparativa.rows.map((row, i) => (
                      <tr key={i} className="border-t border-theme/20">
                        <td className="px-6 py-4 font-medium text-theme-primary">{row[0]}</td>
                        <td className="px-6 py-4 text-theme-secondary">{row[1]}</td>
                        <td className="px-6 py-4 text-emerald-600 font-medium">{row[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Testimonio Section */}
        <section className="py-20 bg-gradient-to-br from-emerald-500/5 to-theme-secondary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-theme-primary mb-12">{pageContent.testimonio.h2}</h2>
              
              <div className="relative bg-theme-card rounded-2xl p-8 md:p-12 shadow-xl">
                <Quote className="absolute top-6 left-6 w-12 h-12 text-emerald-500/20" />
                
                <blockquote className="text-xl md:text-2xl text-theme-primary leading-relaxed mb-8 italic">
                  "{pageContent.testimonio.quote}"
                </blockquote>
                
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                  <div className="text-center md:text-left">
                    <p className="font-semibold text-theme-primary">{pageContent.testimonio.autor}</p>
                    <p className="text-theme-secondary">{pageContent.testimonio.role} — {pageContent.testimonio.location}</p>
                  </div>
                  <div className="hidden md:block w-px h-10 bg-theme" />
                  
                  <p className="text-emerald-500 font-semibold">{pageContent.testimonio.metric}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-emerald-500/10 via-theme-secondary to-theme-primary">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-theme-primary mb-6">{pageContent.cta.h2}</h2>
              <p className="text-xl text-theme-secondary mb-8 max-w-2xl mx-auto">{pageContent.cta.text}</p>
              <motion.a href={pageContent.cta.button.url} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white font-semibold text-lg rounded-xl hover:bg-emerald-600 transition-colors shadow-lg">
                {pageContent.cta.button.text}<ArrowRight className="w-5 h-5" />
              </motion.a>
              <p className="mt-6 text-sm text-theme-tertiary">{pageContent.cta.subtext}</p>
            </motion.div>
          </div>
        </section>
        
        <LandingFooter />
      </div>
    </>
  );
}
