import React from 'react';
import { Project, SDG_GOALS } from '../types';
import { calculateImpactScore, formatCurrency, formatNumber } from '../utils/impact';
import { Target, Users, Zap, MapPin, TrendingUp } from 'lucide-react';
import { cn } from '../utils/cn';

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  showImpact?: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick, showImpact = true }) => {
  const sdg = SDG_GOALS.find(s => s.id === project.sdgGoal);
  const impactScore = calculateImpactScore(
    project.raisedFunds,
    project.beneficiaries,
    project.sustainabilityIndex,
    project.resourceWaste
  );
  
  const progress = Math.min(100, (project.raisedFunds / project.requiredFunds) * 100);

  return (
    <div 
      onClick={onClick}
      className={cn(
        "group relative flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1",
        onClick && "cursor-pointer"
      )}
    >
      {/* SDG Badge */}
      <div className="flex items-center justify-between">
        <div 
          className="flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold text-white shadow-sm"
          style={{ backgroundColor: sdg?.color }}
        >
          <span className="h-2 w-2 rounded-full bg-white/40" />
          SDG {project.sdgGoal}: {sdg?.name}
        </div>
        {showImpact && (
          <div className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <TrendingUp className="h-3 w-3" />
            Impact: {formatNumber(impactScore)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
          {project.title}
        </h3>
        <p className="line-clamp-2 text-sm text-slate-500 leading-relaxed">
          {project.description}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 py-2">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Users className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">Beneficiaries</span>
            <span className="text-sm font-bold text-slate-700">{formatNumber(project.beneficiaries)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">Location</span>
            <span className="text-sm font-bold text-slate-700">{project.location}</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-400">Funding Progress</span>
          <span className="text-emerald-600">{progress.toFixed(0)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div 
            className="h-full bg-emerald-500 transition-all duration-500" 
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="text-slate-900">{formatCurrency(project.raisedFunds)}</span>
          <span className="text-slate-400">of {formatCurrency(project.requiredFunds)}</span>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-2 flex items-center justify-between border-t border-slate-50 pt-4 text-xs text-slate-400">
        <span className="font-medium">By {project.creatorName}</span>
        <div className="flex items-center gap-1">
          <Zap className="h-3 w-3 text-amber-500" />
          Sustainability: {project.sustainabilityIndex}/10
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
