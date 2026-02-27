import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

const DUMMY_PROJECTS = [
  {
    title: "Solar Power for Rural Schools",
    description: "Providing sustainable energy solutions to 50 schools in remote areas, enabling digital education and reliable lighting.",
    sdgGoal: 7,
    requiredFunds: 50000,
    raisedFunds: 35000,
    beneficiaries: 15000,
    sustainabilityIndex: 9,
    resourceWaste: 2,
    location: "Sub-Saharan Africa",
    creatorName: "Green Energy NGO",
  },
  {
    title: "Clean Water Initiative",
    description: "Installing advanced filtration systems and building wells to provide safe drinking water to urban slums.",
    sdgGoal: 6,
    requiredFunds: 100000,
    raisedFunds: 82000,
    beneficiaries: 50000,
    sustainabilityIndex: 8,
    resourceWaste: 3,
    location: "Southeast Asia",
    creatorName: "Global Water Relief",
  },
  {
    title: "Ocean Plastic Recovery",
    description: "Large-scale cleanup operations using autonomous drones to remove plastic waste from coastal ecosystems.",
    sdgGoal: 14,
    requiredFunds: 250000,
    raisedFunds: 120000,
    beneficiaries: 1000000,
    sustainabilityIndex: 7,
    resourceWaste: 5,
    location: "Pacific Islands",
    creatorName: "Ocean Guardians",
  },
  {
    title: "Reforestation & Carbon Sink",
    description: "Planting 1 million indigenous trees to restore biodiversity and create natural carbon sequestration zones.",
    sdgGoal: 15,
    requiredFunds: 75000,
    raisedFunds: 45000,
    beneficiaries: 200000,
    sustainabilityIndex: 10,
    resourceWaste: 1,
    location: "Amazon Rainforest",
    creatorName: "Earth First",
  },
  {
    title: "Women's Tech Empowerment",
    description: "Coding bootcamps and entrepreneurship training for women in underserved communities to bridge the digital divide.",
    sdgGoal: 5,
    requiredFunds: 30000,
    raisedFunds: 28000,
    beneficiaries: 5000,
    sustainabilityIndex: 8,
    resourceWaste: 2,
    location: "Global",
    creatorName: "TechWomen Global",
  }
];

export const seedDatabase = async (userId: string, isDemo: boolean = false) => {
  if (!isFirebaseConfigured || isDemo) {
    const projects = DUMMY_PROJECTS.map((p, i) => ({
      id: `local-${i}`,
      ...p,
      createdBy: userId,
      createdAt: { seconds: Date.now() / 1000 },
    }));
    localStorage.setItem('sdg_nexus_projects', JSON.stringify(projects));
    // Trigger storage event for other components
    window.dispatchEvent(new Event('storage'));
    return true;
  }

  try {
    for (const project of DUMMY_PROJECTS) {
      await addDoc(collection(db, 'projects'), {
        ...project,
        createdBy: userId,
        createdAt: serverTimestamp(),
      });
    }
    console.log("Database seeded successfully!");
    return true;
  } catch (error) {
    console.error("Error seeding database:", error);
    return false;
  }
};
