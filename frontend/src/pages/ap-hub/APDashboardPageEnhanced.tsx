import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/api.client';

interface DashboardData {
  kpis: {
    totalInvoices: {
      count: number;
      nonPO: number;
      po: number;
      period: string;
    };
    totalSpend: {
      amount: number;
      formatted: string;
      categories: number;
      branches: number;
    };
    openInFlight: {
      count: number;
      liability: number;
      formatted: string;
    };
    posted: {
      count: number;
      straightThroughPercent: number;
    };
  };
  pipeline: {
    received: number;
    completenessCheck: number;
    validation: number;
    pendingApproval: number;
    approved: number;
    posted: number;
    exception: number;
    rejected: number;
  };
  insights: Array<{
    id: string;
    icon: string;
    severity: string;
    title: string;
    description: string;
    count?: number;
    amount?: number;
    percentage?: number;
    vendors?: string;
    actionable: boolean;
  }>;
  spendByCategory: Array<{
    category: string;
    amount: number;
  }>;
  generatedAt: string;
  recordCount: number;
}

export const APDashboardPageEnhanced: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await apiClient.get('/dashboard/stats');
      console.log('Dashboard response:', response.data);
      setData(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    const crores = amount / 10000000;
    if (crores >= 1) {
      return `₹${crores.toFixed(2)} Cr`;
    }
    const lakhs = amount / 100000;
    return `₹${lakhs.toFixed(2)} L`;
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      HIGH: 'bg-rose-50 border-rose-200 text-gray-900',
      MED: 'bg-amber-50 border-amber-200 text-gray-900',
      INFO: 'bg-emerald-50 border-emerald-200 text-gray-900',
    };
    return colors[severity] || 'bg-slate-50 border-slate-200 text-gray-900';
  };

  const getSeverityBadge = (severity: string) => {
    const colors: Record<string, string> = {
      HIGH: 'bg-rose-100 text-rose-700',
      MED: 'bg-amber-100 text-amber-700',
      INFO: 'bg-emerald-100 text-emerald-700',
    };
    return colors[severity] || 'bg-slate-100 text-slate-600';
  };

  const getIconEmoji = (icon: string) => {
    const icons: Record<string, string> = {
      warning: '⚠️',
      rupee: '₹',
      document: '📄',
      users: '👥',
      bank: '🏦',
    };
    return icons[icon] || '📊';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!data || !data.kpis) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          <p className="font-bold mb-2">Failed to load dashboard data</p>
          <p className="text-sm">Data structure: {JSON.stringify(data, null, 2)}</p>
        </div>
      </div>
    );
  }

  const maxCategoryAmount = data.spendByCategory && data.spendByCategory.length > 0
    ? Math.max(...data.spendByCategory.map(c => c.amount))
    : 1;

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Executive overview & AI insights</p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Invoices */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Total Invoices ({data.kpis.totalInvoices.period})
            </p>
            <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{data.kpis.totalInvoices?.count?.toLocaleString() || 0}</p>
          <p className="text-sm text-gray-500">
            {data.kpis.totalInvoices?.nonPO || 0} Non-PO · {data.kpis.totalInvoices?.po || 0} PO
          </p>
        </div>

        {/* Total Spend Value */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Total Spend Value</p>
            <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{data.kpis.totalSpend?.formatted || '₹0.00 Cr'}</p>
          <p className="text-sm text-gray-500">
            Across {data.kpis.totalSpend?.categories || 0} categories · {data.kpis.totalSpend?.branches || 0} branches
          </p>
        </div>

        {/* Open / In-Flight */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Open / In-Flight</p>
            <div className="bg-amber-50 text-amber-600 rounded-lg p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{data.kpis.openInFlight?.count || 0}</p>
          <p className="text-sm text-gray-500">{data.kpis.openInFlight?.formatted || '₹0.00 Cr'} pipeline liability</p>
        </div>

        {/* Posted to ERP */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Posted to ERP</p>
            <div className="bg-emerald-50 text-emerald-600 rounded-lg p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{data.kpis.posted?.count || 0}</p>
          <p className="text-sm text-gray-500">{data.kpis.posted?.straightThroughPercent || 0}% straight-through</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Insights - Left Column (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="text-2xl">✨</span>
                AI Insights
                <span className="ml-2 px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded">LIVE</span>
              </h2>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              Generated from {data.recordCount.toLocaleString()} tracker records · GST, DOA & cash signals · refreshed on load
            </p>

            <div className="space-y-4">
              {data.insights && data.insights.length > 0 ? data.insights.map((insight) => (
                <div
                  key={insight.id}
                  className={`${getSeverityColor(insight.severity)} border rounded-lg p-4`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-3xl flex-shrink-0">{getIconEmoji(insight.icon)}</div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-gray-900">{insight.title}</h3>
                        <span className={`${getSeverityBadge(insight.severity)} px-2 py-1 text-xs font-bold rounded flex-shrink-0`}>
                          {insight.severity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{insight.description}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="text-gray-500 text-sm">No insights available</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Status Pipeline & Spend by Category */}
        <div className="space-y-6">
          {/* Status Pipeline */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="text-xl">📊</span>
              Status Pipeline
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Received</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-slate-400 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.received || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Completeness Check</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-indigo-400 rounded-full" style={{ width: '70%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.completenessCheck || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Validation</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-indigo-400 rounded-full" style={{ width: '80%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.validation || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Pending Approval</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-amber-500 rounded-full" style={{ width: '90%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.pendingApproval || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Approved</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.approved || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Posted</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-emerald-500 rounded-full" style={{ width: '100%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.posted || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Exception</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-rose-500 rounded-full" style={{ width: '40%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.exception || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Rejected</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full">
                    <div className="h-2 bg-rose-600 rounded-full" style={{ width: '30%' }}></div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 w-12 text-right">{data.pipeline?.rejected || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Spend by Category */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="text-xl">📈</span>
              Spend by Category
            </h2>
            <div className="space-y-4">
              {data.spendByCategory && data.spendByCategory.length > 0 ? (
                data.spendByCategory.slice(0, 5).map((cat) => {
                  const widthPercent = (cat.amount / maxCategoryAmount) * 100;
                  return (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                        <span className="text-sm font-bold text-gray-900">{formatCurrency(cat.amount)}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full">
                        <div
                          className="h-2 bg-indigo-500 rounded-full transition-all"
                          style={{ width: `${widthPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 text-sm">No category data available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
