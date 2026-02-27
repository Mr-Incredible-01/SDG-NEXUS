import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProjects, useContributions } from '../hooks/useData';
import NGODashboard from '../components/NGODashboard';
import BusinessDashboard from '../components/BusinessDashboard';
import GovernmentDashboard from '../components/GovernmentDashboard';
import { motion } from 'motion/react';

const Dashboard = () => {
  const { profile } = useAuth();

  const renderDashboard = () => {
    switch (profile?.role) {
      case 'NGO':
        return <NGODashboard />;
      case 'Business':
        return <BusinessDashboard />;
      case 'Government':
        return <GovernmentDashboard />;
      default:
        return <div>Invalid role</div>;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-slate-900">
          Welcome back, <span className="text-emerald-600">{profile?.name}</span>
        </h1>
        <p className="text-slate-500">
          Here's what's happening in your SDG impact ecosystem today.
        </p>
      </header>

      {renderDashboard()}
    </motion.div>
  );
};

export default Dashboard;
