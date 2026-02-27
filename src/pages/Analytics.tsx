import React from 'react';
import { useProjects } from '../hooks/useData';
import { calculateImpactScore, formatNumber, formatCurrency } from '../utils/impact';
import { SDG_GOALS } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { Activity, Globe2, TrendingUp, Users, DollarSign, Award } from 'lucide-react';

const Analytics = () => {
  const { projects, loading } = useProjects();

  if (loading) return <div>Loading...</div>;

  const totalImpact = projects.reduce((acc, p) => acc + calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste), 0);
  const totalFunds = projects.reduce((acc, p) => acc + p.raisedFunds, 0);
  const totalBeneficiaries = projects.reduce((acc, p) => acc + p.beneficiaries, 0);

  // SDG Impact Data
  const sdgImpactData = SDG_GOALS.map(sdg => {
    const sdgProjects = projects.filter(p => p.sdgGoal === sdg.id);
    const impact = sdgProjects.reduce((acc, p) => acc + calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste), 0);
    return {
      name: sdg.name,
      shortName: `SDG ${sdg.id}`,
      impact,
      color: sdg.color
    };
  }).filter(d => d.impact > 0).sort((a, b) => b.impact - a.impact);

  // Top Projects by Impact
  const topProjects = projects
    .map(p => ({
      name: p.title,
      impact: calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste)
    }))
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 5);

  return (
    <div className="space-y-8 pb-12">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Ecosystem Intelligence</h1>
        <p className="text-slate-500">Comprehensive analysis of global SDG 17 impact and resource distribution.</p>
      </header>

      {/* High Level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <TrendingUp className="h-6 w-6 text-emerald-600" />, label: "Total Ecosystem Impact", value: formatNumber(totalImpact), sub: "+12.5% from last month" },
          { icon: <DollarSign className="h-6 w-6 text-blue-600" />, label: "Capital Mobilized", value: formatCurrency(totalFunds), sub: "Across 142 partnerships" },
          { icon: <Users className="h-6 w-6 text-purple-600" />, label: "Lives Impacted", value: formatNumber(totalBeneficiaries), sub: "Verified beneficiaries" },
        ].map((stat, idx) => (
          <div key={idx} className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-2xl bg-slate-50 p-3">{stat.icon}</div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Live</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-500">{stat.label}</span>
              <span className="text-3xl font-bold text-slate-900">{stat.value}</span>
              <span className="text-xs text-slate-400 mt-2">{stat.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SDG Impact Chart */}
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <h3 className="mb-8 text-xl font-bold text-slate-900">Impact by SDG Goal</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sdgImpactData} margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="shortName" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => formatNumber(val)} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(val: number) => [formatNumber(val), 'Impact Score']}
                />
                <Bar dataKey="impact" radius={[8, 8, 0, 0]}>
                  {sdgImpactData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Projects Chart */}
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <h3 className="mb-8 text-xl font-bold text-slate-900">Top Impact Initiatives</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={topProjects} margin={{ left: 20 }}>
                <defs>
                  <linearGradient id="colorImpact" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" hide />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => formatNumber(val)} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="impact" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorImpact)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-4">
            {topProjects.map((p, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                    {i + 1}
                  </div>
                  <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">{p.name}</span>
                </div>
                <span className="text-sm font-bold text-emerald-600">{formatNumber(p.impact)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Global Distribution Map Placeholder */}
      <div className="rounded-3xl bg-slate-900 p-12 text-white relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-bold text-emerald-400">
            <Globe2 className="h-4 w-4" />
            Global Reach
          </div>
          <h2 className="text-4xl font-bold mb-4">Connecting 192 Nations</h2>
          <p className="text-slate-400 text-lg mb-8 leading-relaxed">
            SDG Nexus is expanding its footprint. Our goal is to provide every community with the digital infrastructure needed to solve the world's most pressing challenges through verified partnerships.
          </p>
          <div className="flex gap-8">
            <div>
              <div className="text-3xl font-bold text-white">42%</div>
              <div className="text-sm text-slate-500">Global Coverage</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">1.2M</div>
              <div className="text-sm text-slate-500">Monthly Active Partners</div>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-emerald-500/20 to-transparent pointer-events-none" />
      </div>
    </div>
  );
};

export default Analytics;
