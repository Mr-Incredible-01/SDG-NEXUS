import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { Project, Contribution } from '../types';
import { useAuth } from '../contexts/AuthContext';

// Local storage keys
const PROJECTS_KEY = 'sdg_nexus_projects';
const CONTRIBUTIONS_KEY = 'sdg_nexus_contributions';

export const useProjects = (filters?: { role?: string; userId?: string; sdg?: number }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { isDemo } = useAuth();

  useEffect(() => {
    const loadData = () => {
      if (!isFirebaseConfigured || isDemo) {
        const saved = localStorage.getItem(PROJECTS_KEY);
        let data = saved ? JSON.parse(saved) : [];
        
        if (filters?.userId) {
          data = data.filter((p: any) => p.createdBy === filters.userId);
        }
        if (filters?.sdg) {
          data = data.filter((p: any) => p.sdgGoal === filters.sdg);
        }
        
        setProjects(data);
        setLoading(false);
      }
    };

    if (!isFirebaseConfigured || isDemo) {
      loadData();
      window.addEventListener('storage', loadData);
      return () => window.removeEventListener('storage', loadData);
    }

    let q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));

    if (filters?.userId) {
      q = query(collection(db, 'projects'), where('createdBy', '==', filters.userId), orderBy('createdAt', 'desc'));
    }

    if (filters?.sdg) {
      q = query(collection(db, 'projects'), where('sdgGoal', '==', filters.sdg), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Project[];
      setProjects(projectsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [filters?.userId, filters?.sdg, isDemo]);

  return { projects, loading };
};

export const useContributions = (userId?: string) => {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const { isDemo } = useAuth();

  useEffect(() => {
    const loadData = () => {
      if (!isFirebaseConfigured || isDemo) {
        const saved = localStorage.getItem(CONTRIBUTIONS_KEY);
        let data = saved ? JSON.parse(saved) : [];
        
        if (userId) {
          data = data.filter((c: any) => c.contributorId === userId);
        }
        
        setContributions(data);
        setLoading(false);
      }
    };

    if (!isFirebaseConfigured || isDemo) {
      loadData();
      window.addEventListener('storage', loadData);
      return () => window.removeEventListener('storage', loadData);
    }

    let q = query(collection(db, 'contributions'), orderBy('timestamp', 'desc'));

    if (userId) {
      q = query(collection(db, 'contributions'), where('contributorId', '==', userId), orderBy('timestamp', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const contributionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Contribution[];
      setContributions(contributionsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId, isDemo]);

  return { contributions, loading };
};
