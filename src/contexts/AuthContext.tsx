import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | any | null;
  profile: UserProfile | null;
  loading: boolean;
  isDemo: boolean;
  refreshProfile: () => Promise<void>;
  loginAsDemo: (role?: string) => void;
  signupManually: (data: any) => void;
  loginManually: (email: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const fetchProfile = async (uid: string) => {
    if (!isFirebaseConfigured) return;
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile({ id: uid, ...docSnap.data() } as UserProfile);
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const signupManually = (data: any) => {
    const uid = `user-${Date.now()}`;
    const newUser = { uid, email: data.email, displayName: data.name };
    const newProfile: UserProfile = {
      id: uid,
      name: data.name,
      organizationName: data.organizationName,
      email: data.email,
      role: data.role,
    };
    
    // Save to local storage "database"
    const users = JSON.parse(localStorage.getItem('sdg_nexus_mock_users') || '[]');
    users.push({ ...newUser, profile: newProfile, password: data.password });
    localStorage.setItem('sdg_nexus_mock_users', JSON.stringify(users));

    setUser(newUser);
    setProfile(newProfile);
    setIsDemo(true);
    localStorage.setItem('sdg_nexus_demo', JSON.stringify({ user: newUser, profile: newProfile }));
  };

  const loginManually = (email: string): boolean => {
    const users = JSON.parse(localStorage.getItem('sdg_nexus_mock_users') || '[]');
    const found = users.find((u: any) => u.email === email);
    if (found) {
      setUser({ uid: found.uid, email: found.email, displayName: found.displayName });
      setProfile(found.profile);
      setIsDemo(true);
      localStorage.setItem('sdg_nexus_demo', JSON.stringify({ user: found, profile: found.profile }));
      return true;
    }
    return false;
  };

  const loginAsDemo = (role: string = 'NGO') => {
    const demoUser = {
      uid: 'demo-user-id',
      email: 'demo@sdgnexus.com',
      displayName: 'Demo User',
    };
    const demoProfile: UserProfile = {
      id: 'demo-user-id',
      name: 'Demo User',
      organizationName: 'SDG Impact Global',
      email: 'demo@sdgnexus.com',
      role: role as any,
    };
    setUser(demoUser);
    setProfile(demoProfile);
    setIsDemo(true);
    setLoading(false);
    localStorage.setItem('sdg_nexus_demo', JSON.stringify({ user: demoUser, profile: demoProfile }));
  };

  const refreshProfile = async () => {
    if (user && !isDemo) {
      await fetchProfile(user.uid);
    }
  };

  useEffect(() => {
    // Check for existing demo session
    const savedDemo = localStorage.getItem('sdg_nexus_demo');
    if (savedDemo) {
      const { user, profile } = JSON.parse(savedDemo);
      setUser(user);
      setProfile(profile);
      setIsDemo(true);
      setLoading(false);
      return;
    }

    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchProfile(firebaseUser.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isDemo, refreshProfile, loginAsDemo, signupManually, loginManually }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
