import React from 'react';
import { useProjects } from '../hooks/useData';
import { calculateImpactScore, formatCurrency, formatNumber } from '../utils/impact';
import { SDG_GOALS } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Globe2, Users, TrendingUp, ShieldCheck, Activity } from 'lucide-react';
import { cn } from '../utils/cn';
import { seedDatabase } from '../utils/seedData';
import { useAuth } from '../contexts/AuthContext';

const GovernmentDashboard = () => {
  const { profile, isDemo } = useAuth();
  const { projects, loading } = useProjects();
  const [seeding, setSeeding] = React.useState(false);

  const handleSeed = async () => {
    if (!profile) return;
    setSeeding(true);
    await seedDatabase(profile.id, isDemo);
    setSeeding(false);
  };

  if (loading) return <div>Loading...</div>;

  const totalActiveProjects = projects.length;
  const totalBeneficiaries = projects.reduce((acc, p) => acc + p.beneficiaries, 0);
  const totalFundsRaised = projects.reduce((acc, p) => acc + p.raisedFunds, 0);
  const ecosystemImpact = projects.reduce((acc, p) => acc + calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste), 0);

  // SDG progress data
  const sdgProgress = SDG_GOALS.map(sdg => {
    const sdgProjects = projects.filter(p => p.sdgGoal === sdg.id);
    const impact = sdgProjects.reduce((acc, p) => acc + calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste), 0);
    return {
      name: `SDG ${sdg.id}`,
      fullName: sdg.name,
      impact,
      count: sdgProjects.length,
      color: sdg.color
    };
  }).filter(item => item.count > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Stats Overview */}
      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { icon: <Globe2 className="h-6 w-6 text-blue-600" />, label: "Active Projects", value: totalActiveProjects },
          { icon: <Users className="h-6 w-6 text-emerald-600" />, label: "Total Beneficiaries", value: formatNumber(totalBeneficiaries) },
          { icon: <TrendingUp className="h-6 w-6 text-amber-600" />, label: "Ecosystem Impact", value: formatNumber(ecosystemImpact) },
          { icon: <ShieldCheck className="h-6 w-6 text-purple-600" />, label: "Compliance Rate", value: "98.2%" },
        ].map((stat, idx) => (
          <div key={idx} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-4 inline-block rounded-2xl bg-slate-50 p-3">{stat.icon}</div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-slate-500">{stat.label}</span>
              <span className="text-2xl font-bold text-slate-900">{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-2 space-y-8">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">National SDG Impact Distribution</h3>
            <div className="flex items-center gap-4">
              {projects.length === 0 && (
                <button 
                  onClick={handleSeed}
                  disabled={seeding}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 transition-all disabled:opacity-50"
                >
                  {seeding ? 'Seeding...' : 'Seed Demo Data'}
                </button>
              )}
              <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-xs font-bold text-slate-500">
                <Activity className="h-3 w-3" />
                Live Updates
              </div>
            </div>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sdgProgress} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={60} />
                <Tooltip 
                  formatter={(val: number) => formatNumber(val)}
                  labelFormatter={(label) => {
                    const item = sdgProgress.find(i => i.name === label);
                    return item?.fullName || label;
                  }}
                />
                <Bar dataKey="impact" radius={[0, 8, 8, 0]}>
                  {sdgProgress.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <h3 className="mb-6 text-xl font-bold text-slate-900">Top Performing Projects</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-4">Project</th>
                  <th className="pb-4">SDG</th>
                  <th className="pb-4">Impact Score</th>
                  <th className="pb-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {projects.sort((a, b) => {
                  const impactA = calculateImpactScore(a.raisedFunds, a.beneficiaries, a.sustainabilityIndex, a.resourceWaste);
                  const impactB = calculateImpactScore(b.raisedFunds, b.beneficiaries, b.sustainabilityIndex, b.resourceWaste);
                  return impactB - impactA;
                }).slice(0, 5).map((project, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                    <td className="py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900">{project.title}</span>
                        <span className="text-xs text-slate-400">{project.location}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                        SDG {project.sdgGoal}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className="text-sm font-bold text-emerald-600">
                        {formatNumber(calculateImpactScore(project.raisedFunds, project.beneficiaries, project.sustainabilityIndex, project.resourceWaste))}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sidebar Analytics */}
      <div className="space-y-8">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <h3 className="mb-6 text-xl font-bold text-slate-900">Ecosystem Health</h3>
          <div className="space-y-8">
            {[
              { label: "Public-Private Synergy", value: 84, color: "bg-emerald-500" },
              { label: "Resource Efficiency", value: 72, color: "bg-blue-500" },
              { label: "Sustainability Index", value: 91, color: "bg-purple-500" },
            ].map((metric, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">{metric.label}</span>
                  <span className="font-bold text-slate-900">{metric.value}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100">
                  <div 
                    className={cn("h-full rounded-full transition-all duration-1000", metric.color)}
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-emerald-900 p-8 text-white">
          <h3 className="mb-4 text-xl font-bold">Policy Recommendation</h3>
          <p className="text-emerald-200 leading-relaxed">
            Current data suggests a 15% funding gap in SDG 6 (Clean Water). Recommend incentivizing private sector investment through tax credits.
          </p>
          <button className="mt-6 font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
            View Policy Brief →
          </button>
        </div>
      </div>
    </div>
  );
};

export default GovernmentDashboard;
