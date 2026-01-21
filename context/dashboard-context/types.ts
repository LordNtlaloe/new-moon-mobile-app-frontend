

// Additional types for frontend
export type Timeframe = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type MetricType = 'users' | 'clients' | 'measurements' | 'nutrition';

export interface ApiResponse<T> {
    success: boolean;
    payload: T;
    error?: {
        message: string;
        status: number;
        code: number;
    };
}

// Widget types for modular dashboard
export interface DashboardWidget {
    id: string;
    type: 'overview' | 'kpis' | 'recent' | 'charts' | 'topPerformers';
    title: string;
    data: any;
}

// Filter types
export interface DashboardFilters {
    timeframe: Timeframe;
    startDate?: Date;
    endDate?: Date;
    departments?: string[];
    gender?: string[];
    ageGroups?: string[];
}

// Export format types
export type ExportFormat = 'csv' | 'json' | 'pdf';

// Chart config types
export interface ChartConfig {
    type: 'line' | 'bar' | 'pie' | 'doughnut';
    colors: string[];
    showGrid?: boolean;
    showLegend?: boolean;
}

// Quick stat item
export interface QuickStat {
    label: string;
    value: string;
    change: string;
    trend: 'up' | 'down' | 'stable';
    color: string;
}

// KPI summary item
export interface KPISummaryItem {
    title: string;
    value: number;
    target: number;
    unit: string;
    progress: number;
    status: 'exceeded' | 'good' | 'needs-work';
}

// Activity item for UI
export interface ActivityItem {
    id: string;
    title: string;
    subtitle: string;
    timestamp: Date;
    type: string;
}