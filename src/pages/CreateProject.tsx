import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { SDG_GOALS } from '../types';
import { motion } from 'motion/react';
import { PlusCircle, Target, MapPin, Users, Zap, Trash2, AlertCircle } from 'lucide-react';

const CreateProject = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    sdgGoal: 1,
    requiredFunds: 10000,
    beneficiaries: 100,
    sustainabilityIndex: 5,
    resourceWaste: 1,
    location: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    try {
      if (!isFirebaseConfigured || profile.id === 'demo-user-id') {
        // Local demo project creation
        const newProject = {
          id: `local-proj-${Date.now()}`,
          ...formData,
          raisedFunds: 0,
          createdBy: profile.id,
          creatorName: profile.organizationName,
          createdAt: { seconds: Date.now() / 1000 },
        };
        
        const saved = localStorage.getItem('sdg_nexus_projects');
        const projects = saved ? JSON.parse(saved) : [];
        projects.push(newProject);
        localStorage.setItem('sdg_nexus_projects', JSON.stringify(projects));
        
        window.dispatchEvent(new Event('storage'));
        navigate('/dashboard');
        return;
      }

      await addDoc(collection(db, 'projects'), {
        ...formData,
        raisedFunds: 0,
        createdBy: profile.id,
        creatorName: profile.organizationName,
        createdAt: serverTimestamp(),
      });
      navigate('/dashboard');
    } catch (error) {
      console.error("Error creating project:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl"
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Launch New Project</h1>
          <p className="text-slate-500">Define your SDG initiative and start tracking impact.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Basic Info */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Project Title</label>
                <input 
                  type="text" 
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 py-3 px-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="e.g. Clean Water for Rural Communities"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Description</label>
                <textarea 
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 py-3 px-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="Describe the problem, solution, and expected outcomes..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Target SDG Goal</label>
                <select 
                  value={formData.sdgGoal}
                  onChange={(e) => setFormData({ ...formData, sdgGoal: parseInt(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 py-3 px-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                >
                  {SDG_GOALS.map(sdg => (
                    <option key={sdg.id} value={sdg.id}>SDG {sdg.id}: {sdg.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    placeholder="e.g. Nairobi, Kenya"
                  />
                </div>
              </div>
            </div>

            {/* Impact Metrics */}
            <div className="space-y-6">
              <div className="rounded-2xl bg-slate-50 p-6 space-y-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wider">
                  <Target className="h-4 w-4 text-emerald-600" />
                  Impact Intelligence Metrics
                </h3>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Required Funding (USD)</label>
                  <input 
                    type="number" 
                    required
                    min="100"
                    value={formData.requiredFunds}
                    onChange={(e) => setFormData({ ...formData, requiredFunds: parseInt(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 py-3 px-4 outline-none focus:border-emerald-500 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Target Beneficiaries</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="number" 
                      required
                      min="1"
                      value={formData.beneficiaries}
                      onChange={(e) => setFormData({ ...formData, beneficiaries: parseInt(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase">Sustainability Index (1-10)</label>
                    <span className="text-sm font-bold text-emerald-600">{formData.sustainabilityIndex}/10</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="10"
                    value={formData.sustainabilityIndex}
                    onChange={(e) => setFormData({ ...formData, sustainabilityIndex: parseInt(e.target.value) })}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <p className="text-[10px] text-slate-400">Higher index indicates longer-term impact potential.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Estimated Resource Waste Factor</label>
                  <div className="relative">
                    <Trash2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="number" 
                      required
                      min="1"
                      value={formData.resourceWaste}
                      onChange={(e) => setFormData({ ...formData, resourceWaste: parseInt(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">Lower factor increases your overall Impact Score.</p>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50 p-4 border border-emerald-100 flex gap-3">
                <AlertCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Your project will be visible to Businesses and Governments immediately after creation. Ensure all metrics are as accurate as possible.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <button 
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex-1 rounded-xl border border-slate-200 py-4 font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-[2] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 font-bold text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-70"
            >
              {loading ? 'Launching...' : (
                <>
                  <PlusCircle className="h-5 w-5" />
                  Launch Project
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateProject;
