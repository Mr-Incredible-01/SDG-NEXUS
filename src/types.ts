export type UserRole = 'NGO' | 'Government' | 'Business';

export interface UserProfile {
  id: string;
  name: string;
  organizationName: string;
  email: string;
  role: UserRole;
  preferredSDGs?: number[];
  fundingCapacity?: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  sdgGoal: number;
  requiredFunds: number;
  raisedFunds: number;
  beneficiaries: number;
  sustainabilityIndex: number; // 1-10
  resourceWaste: number;
  createdBy: string;
  creatorName: string;
  location: string;
  createdAt: any; // Firestore Timestamp
  impactScore?: number;
}

export interface Contribution {
  id: string;
  projectId: string;
  contributorId: string;
  contributorName: string;
  amount: number;
  timestamp: any; // Firestore Timestamp
}

export const SDG_GOALS = [
  { id: 1, name: "No Poverty", color: "#E5243B" },
  { id: 2, name: "Zero Hunger", color: "#DDA63A" },
  { id: 3, name: "Good Health and Well-being", color: "#4C9F38" },
  { id: 4, name: "Quality Education", color: "#C5192D" },
  { id: 5, name: "Gender Equality", color: "#FF3A21" },
  { id: 6, name: "Clean Water and Sanitation", color: "#26BDE2" },
  { id: 7, name: "Affordable and Clean Energy", color: "#FCC30B" },
  { id: 8, name: "Decent Work and Economic Growth", color: "#A21942" },
  { id: 9, name: "Industry, Innovation and Infrastructure", color: "#FD6925" },
  { id: 10, name: "Reduced Inequality", color: "#DD1367" },
  { id: 11, name: "Sustainable Cities and Communities", color: "#FD9D24" },
  { id: 12, name: "Responsible Consumption and Production", color: "#BF8B2E" },
  { id: 13, name: "Climate Action", color: "#3F7E44" },
  { id: 14, name: "Life Below Water", color: "#0A97D9" },
  { id: 15, name: "Life on Land", color: "#56C02B" },
  { id: 16, name: "Peace, Justice and Strong Institutions", color: "#00689D" },
  { id: 17, name: "Partnerships for the Goals", color: "#19486A" },
];
