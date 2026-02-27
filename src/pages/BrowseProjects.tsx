import React, { useState } from 'react';
import { useProjects } from '../hooks/useData';
import { useAuth } from '../contexts/AuthContext';
import { SDG_GOALS, Project } from '../types';
import ProjectCard from '../components/ProjectCard';
import { Search, Filter, DollarSign, MapPin, X, Heart, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, updateDoc, arrayUnion, addDoc, collection, serverTimestamp, increment } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { formatCurrency } from '../utils/impact';

const BrowseProjects = () => {
  const { profile } = useAuth();
  const { projects, loading } = useProjects();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSDG, setSelectedSDG] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [contributionAmount, setContributionAmount] = useState(1000);
  const [isContributing, setIsContributing] = useState(false);
  const [success, setSuccess] = useState(false);

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSDG = selectedSDG ? p.sdgGoal === selectedSDG : true;
    return matchesSearch && matchesSDG;
  });

  const handleContribute = async () => {
    if (!selectedProject || !profile) return;
    
    setIsContributing(true);
    try {
      if (!isFirebaseConfigured || profile.id === 'demo-user-id') {
        // Local demo contribution
        const contribution = {
          id: `local-contrib-${Date.now()}`,
          projectId: selectedProject.id,
          contributorId: profile.id,
          contributorName: profile.organizationName,
          amount: contributionAmount,
          timestamp: { seconds: Date.now() / 1000 },
        };
        
        const saved = localStorage.getItem('sdg_nexus_contributions');
        const contributions = saved ? JSON.parse(saved) : [];
        contributions.push(contribution);
        localStorage.setItem('sdg_nexus_contributions', JSON.stringify(contributions));

        // Update local project raised funds
        const projectsSaved = localStorage.getItem('sdg_nexus_projects');
        if (projectsSaved) {
          const projects = JSON.parse(projectsSaved);
          const projectIndex = projects.findIndex((p: any) => p.id === selectedProject.id);
          if (projectIndex !== -1) {
            projects[projectIndex].raisedFunds += contributionAmount;
            localStorage.setItem('sdg_nexus_projects', JSON.stringify(projects));
          }
        }

        window.dispatchEvent(new Event('storage'));
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setSelectedProject(null);
        }, 2000);
        return;
      }

      // 1. Create contribution record
      await addDoc(collection(db, 'contributions'), {
        projectId: selectedProject.id,
        contributorId: profile.id,
        contributorName: profile.organizationName,
        amount: contributionAmount,
        timestamp: serverTimestamp(),
      });

      // 2. Update project raised funds
      const projectRef = doc(db, 'projects', selectedProject.id);
      await updateDoc(projectRef, {
        raisedFunds: increment(contributionAmount)
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setSelectedProject(null);
      }, 2000);
    } catch (error) {
      console.error("Contribution error:", error);
    } finally {
      setIsContributing(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Explore Projects</h1>
          <p className="text-slate-500">Discover initiatives driving global sustainable development.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by title or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-80 rounded-full border border-slate-200 py-2 pl-10 pr-4 outline-none focus:border-emerald-500 transition-all"
            />
          </div>
          <button className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50">
            <Filter className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* SDG Filter Bar */}
      <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
        <button 
          onClick={() => setSelectedSDG(null)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-all ${
            selectedSDG === null ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          All Goals
        </button>
        {SDG_GOALS.map(sdg => (
          <button 
            key={sdg.id}
            onClick={() => setSelectedSDG(sdg.id)}
            className={`shrink-0 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all ${
              selectedSDG === sdg.id 
                ? 'text-white shadow-lg' 
                : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
            style={selectedSDG === sdg.id ? { backgroundColor: sdg.color } : {}}
          >
            <span className="h-2 w-2 rounded-full bg-white/40" />
            SDG {sdg.id}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredProjects.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onClick={() => profile?.role === 'Business' ? setSelectedProject(project) : null}
            />
          ))}
          {filteredProjects.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <p className="text-slate-500">No projects found matching your criteria.</p>
            </div>
          )}
        </div>
      )}

      {/* Contribution Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg rounded-[2.5rem] bg-white p-8 shadow-2xl"
            >
              <button 
                onClick={() => setSelectedProject(null)}
                className="absolute right-6 top-6 rounded-full p-2 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-6 w-6" />
              </button>

              {success ? (
                <div className="flex flex-col items-center justify-center py-12 text-center gap-4">
                  <div className="rounded-full bg-emerald-100 p-6 text-emerald-600">
                    <CheckCircle2 className="h-16 w-16" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900">Contribution Successful!</h2>
                  <p className="text-slate-500">Thank you for supporting sustainable development.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">Funding Initiative</span>
                    <h2 className="text-2xl font-bold text-slate-900">{selectedProject.title}</h2>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <MapPin className="h-4 w-4" /> {selectedProject.location}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-6 space-y-4">
                    <label className="text-sm font-bold text-slate-700">Contribution Amount (USD)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />
                      <input 
                        type="number" 
                        value={contributionAmount}
                        onChange={(e) => setContributionAmount(parseInt(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 py-4 pl-12 pr-4 text-2xl font-bold text-slate-900 outline-none focus:border-emerald-500 transition-all"
                      />
                    </div>
                    <div className="flex gap-2">
                      {[500, 1000, 5000, 10000].map(amt => (
                        <button 
                          key={amt}
                          onClick={() => setContributionAmount(amt)}
                          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                            contributionAmount === amt ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          ${amt/1000}k
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between text-sm font-medium">
                      <span className="text-slate-500">Total Impact Potential</span>
                      <span className="text-emerald-600 font-bold">High</span>
                    </div>
                    <button 
                      onClick={handleContribute}
                      disabled={isContributing}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4 font-bold text-white shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-70"
                    >
                      {isContributing ? 'Processing...' : (
                        <>
                          <Heart className="h-5 w-5" />
                          Confirm Contribution
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BrowseProjects;
