import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProjects } from '../hooks/useData';
import { calculateImpactScore, formatCurrency, formatNumber } from '../utils/impact';
import { SDG_GOALS } from '../types';
import ProjectCard from './ProjectCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PlusCircle, TrendingUp, Users, DollarSign, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { seedDatabase } from '../utils/seedData';

const NGODashboard = () => {
  const { profile, isDemo } = useAuth();
  const { projects, loading } = useProjects({ userId: profile?.id });
  const [seeding, setSeeding] = React.useState(false);

  const handleSeed = async () => {
    if (!profile) return;
    setSeeding(true);
    await seedDatabase(profile.id, isDemo);
    setSeeding(false);
  };

  if (loading) return <div>Loading...</div>;

  const totalFunds = projects.reduce((acc, p) => acc + p.raisedFunds, 0);
  const totalImpact = projects.reduce((acc, p) => acc + calculateImpactScore(p.raisedFunds, p.beneficiaries, p.sustainabilityIndex, p.resourceWaste), 0);
  const totalBeneficiaries = projects.reduce((acc, p) => acc + p.beneficiaries, 0);

  // Prepare data for SDG distribution chart
  const sdgData = projects.reduce((acc: any[], p) => {
    const sdg = SDG_GOALS.find(s => s.id === p.sdgGoal);
    const existing = acc.find(item => item.name === sdg?.name);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: sdg?.name, value: 1, color: sdg?.color });
    }
    return acc;
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Stats Overview */}
      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { icon: <Target className="h-6 w-6 text-blue-600" />, label: "Total Projects", value: projects.length },
          { icon: <DollarSign className="h-6 w-6 text-emerald-600" />, label: "Funds Raised", value: formatCurrency(totalFunds) },
          { icon: <Users className="h-6 w-6 text-purple-600" />, label: "Beneficiaries", value: formatNumber(totalBeneficiaries) },
          { icon: <TrendingUp className="h-6 w-6 text-amber-600" />, label: "Impact Score", value: formatNumber(totalImpact) },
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
          <h2 className="text-2xl font-bold text-slate-900">Your Active Projects</h2>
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
            <Link 
              to="/create-project" 
              className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-all"
            >
              <PlusCircle className="h-4 w-4" />
              New Project
            </Link>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 p-12 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-4">
              <PlusCircle className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">No projects yet</h3>
            <p className="mb-6 text-slate-500">Launch your first SDG initiative to start making an impact.</p>
            <div className="flex gap-4">
              <Link 
                to="/create-project" 
                className="rounded-full bg-emerald-600 px-6 py-3 font-bold text-white shadow-lg hover:bg-emerald-700 transition-all"
              >
                Create Project
              </Link>
              <button 
                onClick={handleSeed}
                disabled={seeding}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-6 py-3 font-bold text-emerald-700 hover:bg-emerald-100 transition-all disabled:opacity-50"
              >
                {seeding ? 'Seeding...' : 'Seed Demo Data'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>

      {/* Sidebar Analytics */}
      <div className="space-y-8">
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
          <h3 className="mb-6 text-xl font-bold text-slate-900">SDG Distribution</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sdgData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sdgData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend 
                  verticalAlign="bottom" 
                  align="center"
                  wrapperStyle={{ paddingTop: '20px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900 p-8 text-white">
          <h3 className="mb-4 text-xl font-bold">Impact Tip</h3>
          <p className="text-slate-400 leading-relaxed">
            NGOs with a Sustainability Index above 8 receive 40% more funding on average. Consider updating your project sustainability metrics.
          </p>
          <button className="mt-6 font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
            Learn More →
          </button>
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;
