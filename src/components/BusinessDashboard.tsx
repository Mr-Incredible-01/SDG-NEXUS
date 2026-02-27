import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProjects, useContributions } from '../hooks/useData';
import { calculateImpactScore, formatCurrency, formatNumber } from '../utils/impact';
import { SDG_GOALS } from '../types';
import ProjectCard from './ProjectCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Wallet, TrendingUp, Heart, Search, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { seedDatabase } from '../utils/seedData';

const BusinessDashboard = () => {
  const { profile, isDemo } = useAuth();
  const { projects: allProjects, loading: projectsLoading } = useProjects();
  const { contributions, loading: contributionsLoading } = useContributions(profile?.id);
  const [seeding, setSeeding] = React.useState(false);

  const handleSeed = async () => {
    if (!profile) return;
    setSeeding(true);
    // We seed with a fixed ID or the current user's ID for demo
    await seedDatabase(profile.id, isDemo);
    setSeeding(false);
  };

  if (projectsLoading || contributionsLoading) return <div>Loading...</div>;

  const totalContribution = contributions.reduce((acc, c) => acc + c.amount, 0);
  const fundedProjectIds = Array.from(new Set(contributions.map(c => c.projectId)));
  const fundedProjects = allProjects.filter(p => fundedProjectIds.includes(p.id));
  
  const totalImpactGenerated = fundedProjects.reduce((acc, p) => {
    const projectImpact = calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste);
    // Impact proportional to contribution
    const contributionShare = contributions.filter(c => c.projectId === p.id).reduce((sum, c) => sum + c.amount, 0) / p.raisedFunds;
    return acc + (projectImpact * contributionShare);
  }, 0);

  // Recommended logic: Match SDG or location
  const recommendedProjects = allProjects
    .filter(p => !fundedProjectIds.includes(p.id))
    .filter(p => p.sdgGoal === 17 || p.location.includes('Global')) // Simplified logic
    .slice(0, 2);

  // Contribution by SDG data
  const contributionBySDG = contributions.reduce((acc: any[], c) => {
    const project = allProjects.find(p => p.id === c.projectId);
    if (!project) return acc;
    const sdg = SDG_GOALS.find(s => s.id === project.sdgGoal);
    const existing = acc.find(item => item.name === sdg?.name);
    if (existing) {
      existing.amount += c.amount;
    } else {
      acc.push({ name: sdg?.name, amount: c.amount, color: sdg?.color });
    }
    return acc;
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Stats Overview */}
      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { icon: <Heart className="h-6 w-6 text-red-600" />, label: "Projects Funded", value: fundedProjectIds.length },
          { icon: <Wallet className="h-6 w-6 text-emerald-600" />, label: "Total Contributed", value: formatCurrency(totalContribution) },
          { icon: <TrendingUp className="h-6 w-6 text-blue-600" />, label: "Impact Generated", value: formatNumber(totalImpactGenerated) },
          { icon: <Target className="h-6 w-6 text-purple-600" />, label: "ESG Score", value: "8.4/10" },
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
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Recommended for You</h2>
          <div className="flex items-center gap-4">
            {allProjects.length === 0 && (
              <button 
                onClick={handleSeed}
                disabled={seeding}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 transition-all disabled:opacity-50"
              >
                {seeding ? 'Seeding...' : 'Seed Demo Data'}
              </button>
            )}
            <Link 
              to="/browse" 
              className="flex items-center gap-2 text-sm font-bold text-emerald-600 hover:underline"
            >
              Browse All <Search className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recommendedProjects.length > 0 ? (
            recommendedProjects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <div className="col-span-2 rounded-3xl bg-slate-100 p-12 text-center">
              <p className="text-slate-500">No new recommendations at this time.</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Your Impact Portfolio</h2>
          <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contributionBySDG}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" hide />
                  <YAxis tickFormatter={(val) => `$${val/1000}k`} />
                  <Tooltip formatter={(val: number) => formatCurrency(val)} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {contributionBySDG.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 justify-center">
              {contributionBySDG.map((entry: any, index: number) => (
                <div key={index} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Analytics */}
      <div className="space-y-8">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <h3 className="mb-6 text-xl font-bold text-slate-900">Recent Contributions</h3>
          <div className="space-y-6">
            {contributions.slice(0, 5).map((contribution, idx) => {
              const project = allProjects.find(p => p.id === contribution.projectId);
              return (
                <div key={idx} className="flex items-center justify-between border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900 truncate max-w-[150px]">{project?.title || 'Unknown Project'}</span>
                    <span className="text-xs text-slate-400">{new Date(contribution.timestamp?.seconds * 1000).toLocaleDateString()}</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">+{formatCurrency(contribution.amount)}</span>
                </div>
              );
            })}
            {contributions.length === 0 && (
              <p className="text-center text-sm text-slate-500 py-4">No contributions yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-blue-600 p-8 text-white shadow-xl shadow-blue-200">
          <h3 className="mb-4 text-xl font-bold">ESG Reporting</h3>
          <p className="text-blue-100 leading-relaxed">
            Download your quarterly impact report formatted for Global Reporting Initiative (GRI) standards.
          </p>
          <button className="mt-6 w-full rounded-xl bg-white py-3 font-bold text-blue-600 hover:bg-blue-50 transition-all">
            Download Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default BusinessDashboard;
