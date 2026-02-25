const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

import { authService } from './authService';

// Tipos de fecha
export interface DateRange {
  start: Date;
  end: Date;
}

// KPIs de Abogado
export interface LawyerKPIs {
  lawyerId: string;
  lawyerName: string;
  period: DateRange;
  
  // Métricas de ingresos
  totalBilled: number;
  totalCollected: number;
  averageInvoiceValue: number;
  
  // Métricas de tiempo
  totalHoursWorked: number;
  hourlyRate: number;
  effectiveHourlyRate: number;
  
  // Métricas de eficiencia
  casesHandled: number;
  casesClosed: number;
  averageCaseDuration: number;
  
  // Rendimiento
  collectionRate: number;
  profitabilityIndex: number;
}

// KPIs de Caso
export interface CaseKPIs {
  caseId: string;
  caseTitle: string;
  clientName: string;
  lawyerName: string;
  
  // Financieras
  totalBilled: number;
  totalCosts: number;
  estimatedCost: number;
  deviation: number;
  
  // Tiempo
  totalHours: number;
  estimatedHours: number;
  timeDeviation: number;
  
  // Estado
  status: string;
  startedAt: Date;
  closedAt?: Date;
  duration: number;
  
  // Rentabilidad
  profitMargin: number;
  profitabilityScore: 'excellent' | 'good' | 'fair' | 'poor';
}

// Reporte personalizado
export interface CustomReport {
  id: string;
  name: string;
  description: string;
  type: 'lawyer' | 'case' | 'financial' | 'operational';
  filters: Record<string, unknown>;
  columns: string[];
  groupBy?: string;
  createdAt: Date;
  lastRunAt?: Date;
}

// Benchmark
export interface Benchmark {
  id: string;
  name: string;
  target: number;
  actual: number;
  unit: 'percentage' | 'currency' | 'hours';
  status: 'above' | 'below' | 'on_track';
}

// KPIs financieros
export interface FinancialKPIs {
  period: string;
  revenue: {
    current: number;
    previous: number;
    change: number;
  };
  expenses: {
    current: number;
    previous: number;
    change: number;
  };
  profit: {
    current: number;
    previous: number;
    change: number;
    margin: number;
  };
  collection: {
    rate: number;
    overdue: number;
    totalPending: number;
  };
  cashFlow: {
    operating: number;
    investing: number;
    financing: number;
    net: number;
  };
}

// Métricas operativas
export interface OperationalMetrics {
  period: string;
  cases: {
    active: number;
    new: number;
    closed: number;
    averageResolutionTime: number;
  };
  clients: {
    total: number;
    new: number;
    retentionRate: number;
    satisfaction: number;
  };
  productivity: {
    averageCasesPerLawyer: number;
    averageHoursPerCase: number;
    billableHoursRatio: number;
  };
  efficiency: {
    casesPerMonth: number;
    avgTimeToFirstHearing: number;
    winRate: number;
  };
}

// Análisis predictivo
export interface PredictiveAnalysis {
  caseId: string;
  caseTitle: string;
  predictions: {
    successProbability: number;
    estimatedDuration: number;
    estimatedCost: number;
    recommendedStrategy: string;
    riskFactors: string[];
  };
  similarCases: Array<{
    caseId: string;
    outcome: string;
    duration: number;
    settlementAmount?: number;
  }>;
  trends: {
    category: string;
    trend: 'up' | 'down' | 'stable';
    percentage: number;
  }[];
}

// Dashboard de informes
export interface ReportsDashboard {
  summary: {
    totalReports: number;
    totalKPIs: number;
    lastUpdate: string;
  };
  financial: FinancialKPIs;
  operational: OperationalMetrics;
  topLawyers: Array<{
    id: string;
    name: string;
    billed: number;
    cases: number;
    rating: number;
  }>;
  alerts: Array<{
    id: string;
    type: 'warning' | 'danger' | 'info';
    message: string;
    metric: string;
    value: number;
    threshold: number;
  }>;
}

// Respuesta paginada
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Función auxiliar para llamadas API
async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authService.getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...((options.headers as Record<string, string>) || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    authService.logout();
    window.location.href = '/login';
    throw new Error('Sesión expirada');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `HTTP ${response.status}`);
  }

  return data;
}

class ReportsService {
  // ========== KPIs ==========
  
  async getLawyerKPIs(lawyerId: string, dateRange: DateRange): Promise<LawyerKPIs> {
    const params = new URLSearchParams({
      start: dateRange.start.toISOString(),
      end: dateRange.end.toISOString(),
    });
    return apiCall<LawyerKPIs>(`/reports/lawyers/${lawyerId}/kpis?${params}`);
  }

  async getCaseKPIs(caseId: string): Promise<CaseKPIs> {
    return apiCall<CaseKPIs>(`/reports/cases/${caseId}/kpis`);
  }

  async getLawyerBenchmarks(lawyerId: string): Promise<Benchmark[]> {
    return apiCall<Benchmark[]>(`/reports/lawyers/${lawyerId}/benchmarks`);
  }

  async getAllLawyersPerformance(dateRange: DateRange): Promise<LawyerKPIs[]> {
    const params = new URLSearchParams({
      start: dateRange.start.toISOString(),
      end: dateRange.end.toISOString(),
    });
    return apiCall<LawyerKPIs[]>(`/reports/lawyers/performance?${params}`);
  }

  // ========== Reportes Financieros ==========
  
  async getFinancialKPIs(period?: string): Promise<FinancialKPIs> {
    const params = period ? `?period=${period}` : '';
    return apiCall<FinancialKPIs>(`/reports/financial${params}`);
  }

  async getFinancialReport(params: {
    fechaDesde?: string;
    fechaHasta?: string;
    tipo?: 'ingresos' | 'gastos' | 'balance' | 'flujo';
  }): Promise<{
    data: Array<Record<string, number | string>>;
    summary: Record<string, number>;
  }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryParams.append(key, String(value));
    });
    return apiCall(`/reports/financial/detailed?${queryParams}`);
  }

  // ========== Reportes Operativos ==========
  
  async getOperationalMetrics(period?: string): Promise<OperationalMetrics> {
    const params = period ? `?period=${period}` : '';
    return apiCall<OperationalMetrics>(`/reports/operational${params}`);
  }

  async getOperationalReport(params: {
    fechaDesde?: string;
    fechaHasta?: string;
    tipo?: 'casos' | 'clientes' | 'productividad';
  }): Promise<{
    data: Array<Record<string, number | string>>;
    summary: Record<string, number>;
  }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryParams.append(key, String(value));
    });
    return apiCall(`/reports/operational/detailed?${queryParams}`);
  }

  // ========== Análisis Predictivo ==========
  
  async getPredictiveAnalysis(caseId: string): Promise<PredictiveAnalysis> {
    return apiCall<PredictiveAnalysis>(`/reports/predictive/cases/${caseId}`);
  }

  async getBatchPredictions(caseIds: string[]): Promise<PredictiveAnalysis[]> {
    return apiCall<PredictiveAnalysis[]>('/reports/predictive/batch', {
      method: 'POST',
      body: JSON.stringify({ caseIds }),
    });
  }

  async getTrendsAnalysis(category?: string): Promise<{
    trends: Array<{
      category: string;
      period: string;
      value: number;
      change: number;
    }>;
    forecast: Array<{
      period: string;
      predicted: number;
      confidence: number;
    }>;
  }> {
    const params = category ? `?category=${category}` : '';
    return apiCall(`/reports/predictive/trends${params}`);
  }

  // ========== Dashboard ==========
  
  async getDashboardSummary(): Promise<ReportsDashboard> {
    return apiCall<ReportsDashboard>('/reports/dashboard');
  }

  // ========== Reportes Personalizados ==========
  
  async getCustomReports(): Promise<CustomReport[]> {
    return apiCall<CustomReport[]>('/reports/custom');
  }

  async createCustomReport(report: Omit<CustomReport, 'id' | 'createdAt'>): Promise<CustomReport> {
    return apiCall<CustomReport>('/reports/custom', {
      method: 'POST',
      body: JSON.stringify(report),
    });
  }

  async updateCustomReport(reportId: string, report: Partial<CustomReport>): Promise<CustomReport> {
    return apiCall<CustomReport>(`/reports/custom/${reportId}`, {
      method: 'PUT',
      body: JSON.stringify(report),
    });
  }

  async deleteCustomReport(reportId: string): Promise<void> {
    return apiCall<void>(`/reports/custom/${reportId}`, {
      method: 'DELETE',
    });
  }

  async executeCustomReport(reportId: string): Promise<{
    columns: string[];
    rows: Record<string, unknown>[];
    summary: Record<string, number>;
  }> {
    return apiCall(`/reports/custom/${reportId}/execute`, {
      method: 'POST',
    });
  }

  // ========== Exportación ==========
  
  async exportReport(
    reportType: string,
    format: 'csv' | 'xlsx' | 'pdf',
    params?: Record<string, string>
  ): Promise<Blob> {
    const queryParams = new URLSearchParams({ format, ...params });
    const token = authService.getToken();
    
    const response = await fetch(`${API_URL}/reports/export/${reportType}?${queryParams}`, {
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      throw new Error('Error al exportar reporte');
    }

    return response.blob();
  }

  // ========== Alertas ==========
  
  async getAlerts(): Promise<ReportsDashboard['alerts']> {
    return apiCall<ReportsDashboard['alerts']>('/reports/alerts');
  }

  async acknowledgeAlert(alertId: string): Promise<void> {
    return apiCall<void>(`/reports/alerts/${alertId}/acknowledge`, {
      method: 'POST',
    });
  }
}

export const reportsService = new ReportsService();
export default reportsService;
