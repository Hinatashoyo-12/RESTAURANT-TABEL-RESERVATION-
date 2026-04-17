import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, CalendarCheck, Star, Users, ArrowRight, Utensils, Clock, ShieldCheck } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col w-full overflow-hidden bg-white">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 lg:pt-32 lg:pb-28 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[60%] bg-primary-50 rounded-full blur-3xl opacity-60 animate-pulse"></div>
          <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[50%] bg-slate-100 rounded-full blur-3xl opacity-80"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-primary-50 text-primary-700 text-sm font-bold border border-primary-100 mb-8"
            >
              <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
              <span>The #1 Table Booking Platform</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-5xl lg:text-7xl font-display font-light tracking-tight text-slate-900 leading-[1.1]"
            >
              Reserve your spot at the <br />
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-800 italic">World's Finest Tables.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-8 max-w-2xl mx-auto text-lg lg:text-xl text-slate-500 leading-relaxed"
            >
              Skip the queue and dine in style. From hidden gems to Michelin-starred icons, 
              find and book the perfect table in seconds.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4"
            >
              <Link to="/register" className="btn-primary px-10 py-4 text-lg flex items-center group">
                Reserve Now
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="px-10 py-4 text-lg font-bold text-slate-600 hover:text-slate-900 transition-colors">
                Explore Menus
              </Link>
            </motion.div>
          </div>

          {/* Social Proof */}
          <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ delay: 1, duration: 1 }}
             className="mt-20 flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-40 grayscale pointer-events-none"
          >
             <div className="font-display font-black text-2xl tracking-tighter italic">VOGUE</div>
             <div className="font-display font-black text-2xl tracking-tighter italic">Eater</div>
             <div className="font-display font-black text-2xl tracking-tighter italic">FORBES</div>
             <div className="font-display font-black text-2xl tracking-tighter italic">Bon Appétit</div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-sm font-bold text-primary-600 uppercase tracking-[0.2em] mb-4">Why DineReserv?</h2>
            <p className="text-3xl lg:text-4xl font-display font-bold text-slate-900 leading-tight">Dining redefined for the modern age.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<CalendarCheck className="w-8 h-8 text-white" />}
              title="Instant Confirmation"
              desc="Real-time availability directly synced with restaurant floor plans. No more waiting calls."
              delay={0.1}
            />
            <FeatureCard 
              icon={<ChefHat className="w-8 h-8 text-white" />}
              title="Curation of Excellence"
              desc="We only partner with venues that meet our strict standards for service and culinary art."
              delay={0.2}
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-8 h-8 text-white" />}
              title="Secure Reservations"
              desc="Your data is protected. Manage and cancel bookings with ease through your encrypted dashboard."
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="bg-slate-900 rounded-[3rem] p-12 lg:p-20 flex flex-col lg:flex-row items-center justify-between text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 blur-[100px] rounded-full"></div>
              
              <div className="lg:max-w-md mb-12 lg:mb-0 relative z-10">
                 <h3 className="text-3xl lg:text-4xl font-display font-bold mb-6 italic leading-snug">The world of fine dining, <br/> now at your fingertips.</h3>
                 <p className="text-slate-400 leading-relaxed mb-8 font-medium">Join over 500,000 food enthusiasts who trust us with their most important moments.</p>
                 <Link to="/register" className="btn-primary border-none">Get Started Free</Link>
              </div>

              <div className="grid grid-cols-2 gap-8 relative z-10">
                 <StatItem value="1,200+" label="Global Partners" />
                 <StatItem value="4.9/5" label="App Store Rating" />
                 <StatItem value="24/7" label="VIP Support" />
                 <StatItem value="15M+" label="Bookings Served" />
              </div>
           </div>
        </div>
      </section>

      {/* Footer Placeholder */}
      <footer className="py-12 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-slate-400 text-sm font-medium">
           <div className="flex items-center space-x-2">
             <Utensils className="w-5 h-5 text-primary-600" />
             <span className="font-bold text-slate-900">DineReserv</span>
           </div>
           <div>© 2026 DineReserv Global Inc. All rights reserved.</div>
           <div className="flex space-x-6">
             <a href="#" className="hover:text-primary-600">Privacy</a>
             <a href="#" className="hover:text-primary-600">Terms</a>
             <a href="#" className="hover:text-primary-600">Help</a>
           </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    className="bg-white p-10 rounded-3xl border border-slate-100 hover:border-primary-200 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all group"
  >
    <div className="bg-primary-600 w-16 h-16 rounded-2xl flex items-center justify-center p-3 mb-8 shadow-lg shadow-primary-500/20 group-hover:rotate-12 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-display font-bold text-slate-900 mb-4">{title}</h3>
    <p className="text-slate-500 leading-relaxed font-medium">{desc}</p>
  </motion.div>
);

const StatItem = ({ value, label }) => (
  <div className="text-center">
    <div className="text-4xl font-display font-bold text-white mb-1 leading-none">{value}</div>
    <div className="text-[10px] uppercase tracking-[0.2em] font-black text-primary-500">{label}</div>
  </div>
);

export default Home;
