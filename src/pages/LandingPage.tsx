import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Globe2, ShieldCheck, Users, TrendingUp, ArrowRight, Zap } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col gap-24 py-12">
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            Solving SDG 17: Partnerships for the Goals
          </div>
          <h1 className="max-w-4xl text-5xl font-extrabold tracking-tight text-slate-900 sm:text-7xl">
            Unified Infrastructure for <span className="text-emerald-600">Global Impact</span>
          </h1>
          <p className="max-w-2xl text-xl text-slate-600">
            SDG Nexus connects NGOs, Governments, and Businesses to accelerate sustainable development through structured collaboration and measurable impact intelligence.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link 
            to="/signup" 
            className="flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-8 py-4 text-lg font-bold text-white shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
          >
            Get Started <ArrowRight className="h-5 w-5" />
          </Link>
          <Link 
            to="/login" 
            className="flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 bg-white px-8 py-4 text-lg font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-95"
          >
            Sign In
          </Link>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            icon: <ShieldCheck className="h-8 w-8 text-blue-600" />,
            title: "Verified Impact",
            description: "Our proprietary Impact Intelligence Layer calculates real-world change using structured sustainability metrics."
          },
          {
            icon: <Users className="h-8 w-8 text-emerald-600" />,
            title: "Strategic Partnerships",
            description: "Intelligent matching logic connects projects with the right corporate and government partners based on SDG alignment."
          },
          {
            icon: <TrendingUp className="h-8 w-8 text-amber-600" />,
            title: "Real-time Tracking",
            description: "Monitor funding, beneficiaries, and sustainability indices across the entire global ecosystem in real-time."
          }
        ].map((feature, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="mb-4 inline-block rounded-2xl bg-slate-50 p-3">
              {feature.icon}
            </div>
            <h3 className="mb-2 text-xl font-bold text-slate-900">{feature.title}</h3>
            <p className="text-slate-600 leading-relaxed">{feature.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Roles Section */}
      <section className="rounded-[3rem] bg-slate-900 px-8 py-20 text-white sm:px-16">
        <div className="mx-auto max-w-4xl text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">A Role for Every Stakeholder</h2>
          <p className="text-slate-400 text-lg">Join the ecosystem that fits your organization's mission.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="flex flex-col gap-4">
            <h4 className="text-emerald-400 font-bold uppercase tracking-widest text-sm">NGOs</h4>
            <h3 className="text-2xl font-bold">Create & Execute</h3>
            <p className="text-slate-400">Launch projects aligned with SDGs, raise funds, and report measurable impact to your partners.</p>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="text-blue-400 font-bold uppercase tracking-widest text-sm">Businesses</h4>
            <h3 className="text-2xl font-bold">Fund & Scale</h3>
            <p className="text-slate-400">Discover projects that match your CSR goals and ESG mandates. Track the direct impact of your contributions.</p>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="text-amber-400 font-bold uppercase tracking-widest text-sm">Governments</h4>
            <h3 className="text-2xl font-bold">Monitor & Support</h3>
            <p className="text-slate-400">Oversee the national SDG progress, identify resource gaps, and facilitate large-scale public-private partnerships.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
