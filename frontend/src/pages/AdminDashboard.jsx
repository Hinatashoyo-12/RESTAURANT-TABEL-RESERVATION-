import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2, Edit, CheckCircle, XCircle, Search, MapPin, Users, Calendar, Clock, Database, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [activeTab, setActiveTab] = useState('restaurants'); // 'restaurants', 'reservations'

  // Form states
  const [restaurantForm, setRestaurantForm] = useState({ name: '', location: '', description: '' });
  const [editingRestaurant, setEditingRestaurant] = useState(null);

  const [tableForm, setTableForm] = useState({ tableNumber: '', capacity: '' });
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
  const [tables, setTables] = useState([]);

  useEffect(() => {
    fetchRestaurants();
    fetchReservations();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await api.get('/restaurants');
      setRestaurants(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReservations = async () => {
    try {
      const res = await api.get('/reservations/admin');
      setReservations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // --- Restaurant Management ---
  const handleRestaurantSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRestaurant) {
        await api.put(`/restaurants/${editingRestaurant.id}`, restaurantForm);
      } else {
        await api.post('/restaurants', restaurantForm);
      }
      setRestaurantForm({ name: '', location: '', description: '' });
      setEditingRestaurant(null);
      fetchRestaurants();
    } catch (err) {
      console.error(err);
    }
  };

  const editRestaurant = (r) => {
    setEditingRestaurant(r);
    setRestaurantForm({ name: r.name, location: r.location, description: r.description });
  };

  const deleteRestaurant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this restaurant? This will affect all associated tables and reservations.')) return;
    try {
      await api.delete(`/restaurants/${id}`);
      fetchRestaurants();
      if (selectedRestaurantId === id) setSelectedRestaurantId(null);
    } catch (err) {
      console.error(err);
    }
  };

  // --- Table Management ---
  const fetchTables = async (id) => {
    setSelectedRestaurantId(id);
    try {
      const res = await api.get(`/tables/${id}`);
      setTables(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTableSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRestaurantId) return;
    try {
      await api.post(`/tables/${selectedRestaurantId}`, tableForm);
      setTableForm({ tableNumber: '', capacity: '' });
      fetchTables(selectedRestaurantId);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTable = async (id) => {
    try {
      await api.delete(`/tables/${id}`);
      fetchTables(selectedRestaurantId);
    } catch (err) {
      console.error(err);
    }
  };

  // --- Reservation Management ---
  const changeReservationStatus = async (id, status) => {
    try {
      await api.put(`/reservations/${id}/status`, { status });
      fetchReservations();
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="mb-10">
        <div className="flex items-center space-x-3 text-sm font-bold text-primary-600 mb-2">
          <Shield className="w-4 h-4" />
          <span className="uppercase tracking-widest">Admin Control Center</span>
        </div>
        <h1 className="text-4xl font-display font-bold text-slate-900">System Management</h1>
      </header>

      <div className="flex border-b border-slate-200 mb-10 overflow-x-auto no-scrollbar">
        <button
          className={`py-4 px-8 font-display font-bold text-lg whitespace-nowrap border-b-2 transition-all ${activeTab === 'restaurants' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          onClick={() => setActiveTab('restaurants')}
        >
          Restaurants & Tables
        </button>
        <button
          className={`py-4 px-8 font-display font-bold text-lg whitespace-nowrap border-b-2 transition-all ${activeTab === 'reservations' ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          onClick={() => setActiveTab('reservations')}
        >
          Global Reservations
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'restaurants' && (
          <motion.div 
            key="restaurants"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12"
          >
            {/* Restaurant Form & List */}
            <div className="space-y-10">
              <div className="card-premium p-8">
                <h3 className="text-xl font-display font-bold text-slate-900 mb-6">{editingRestaurant ? 'Update Restaurant' : 'Create New Restaurant'}</h3>
                <form onSubmit={handleRestaurantSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700 ml-1">Restaurant Name</label>
                    <input required type="text" className="input-field" placeholder="L'Elegance" value={restaurantForm.name} onChange={e => setRestaurantForm({...restaurantForm, name: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700 ml-1">Location</label>
                    <input required type="text" className="input-field" placeholder="Paris, France" value={restaurantForm.location} onChange={e => setRestaurantForm({...restaurantForm, location: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700 ml-1">Description</label>
                    <textarea placeholder="Tell us about this spot..." className="input-field" rows="3" value={restaurantForm.description} onChange={e => setRestaurantForm({...restaurantForm, description: e.target.value})} />
                  </div>
                   <div className="flex space-x-3 pt-2">
                     <button type="submit" className="flex-1 btn-primary">{editingRestaurant ? 'Save Changes' : 'Launch Restaurant'}</button>
                     {editingRestaurant && (
                       <button type="button" onClick={() => {setEditingRestaurant(null); setRestaurantForm({name:'', location:'', description:''})}} className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                     )}
                   </div>
                </form>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                   <h3 className="text-xl font-display font-bold text-slate-900">Current Directory</h3>
                   <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">{restaurants.length} Registered</span>
                </div>
                {restaurants.map(r => (
                  <div key={r.id} className={`group bg-white p-6 rounded-2xl border-2 transition-all ${selectedRestaurantId === r.id ? 'border-primary-500 shadow-lg' : 'border-slate-50 shadow-sm hover:border-slate-200'}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="flex items-start space-x-4">
                        <div className="bg-slate-100 p-3 rounded-xl text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                          <Database className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg text-slate-900">{r.name}</h4>
                          <p className="text-sm text-slate-500 flex items-center mt-0.5"><MapPin className="w-3 h-3 mr-1" />{r.location}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button onClick={() => fetchTables(r.id)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedRestaurantId === r.id ? 'bg-primary-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Manage Tables</button>
                        <button onClick={() => editRestaurant(r)} className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-yellow-50 hover:text-yellow-600 transition-colors"><Edit className="w-4 h-4"/></button>
                        <button onClick={() => deleteRestaurant(r.id)} className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Table Management */}
            <div className="space-y-10">
              {selectedRestaurantId ? (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div>
                       <h3 className="text-2xl font-display font-bold text-slate-900">Table Layout</h3>
                       <p className="text-sm text-slate-500 mt-1">Configuring {restaurants.find(r=>r.id === selectedRestaurantId)?.name}</p>
                    </div>
                    <div className="p-3 bg-primary-100 text-primary-600 rounded-2xl">
                      <Users className="w-6 h-6" />
                    </div>
                  </div>

                  <form onSubmit={handleTableSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 p-5 bg-slate-50 rounded-2xl">
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Number</label>
                       <input required type="number" placeholder="Table #1" className="input-field" value={tableForm.tableNumber} onChange={e => setTableForm({...tableForm, tableNumber: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Max Guests</label>
                       <input required type="number" placeholder="4 Seats" className="input-field" value={tableForm.capacity} onChange={e => setTableForm({...tableForm, capacity: e.target.value})} />
                    </div>
                    <button type="submit" className="sm:col-span-2 btn-primary !py-3"><Plus className="w-5 h-5 inline mr-1.5"/> Add to Floor</button>
                  </form>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                     {tables.map(t => (
                       <div key={t.id} className="bg-white p-5 rounded-2xl flex justify-between items-center border border-slate-100 shadow-sm hover:border-primary-200 transition-all">
                         <div>
                           <div className="font-display font-bold text-slate-900">Table {t.tableNumber}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{t.capacity} Guests</div>
                         </div>
                         <button onClick={() => deleteTable(t.id)} className="text-slate-300 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4"/></button>
                       </div>
                     ))}
                     {tables.length === 0 && <p className="text-slate-400 col-span-full py-20 text-center italic text-sm">Design your floor план by adding tables above.</p>}
                  </div>
                </motion.div>
              ) : (
                 <div className="h-full min-h-[500px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 text-slate-400 p-12 text-center">
                   <div className="p-5 bg-white rounded-3xl shadow-sm mb-6">
                     <ArrowRight className="w-10 h-10 text-slate-200" />
                   </div>
                   <h4 className="text-lg font-bold text-slate-600 mb-2">Configure Floor Plan</h4>
                   <p className="max-w-xs text-sm">Select "Manage Tables" from a restaurant in the left directory to define its dining capacity.</p>
                 </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'reservations' && (
          <motion.div 
            key="reservations"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card-premium overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Client</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Venue & Table</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Schedule</th>
                    <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Current Status</th>
                    <th className="px-8 py-5 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Review</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {reservations.map(res => (
                    <tr key={res.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="text-sm font-bold text-slate-900">{res.user?.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{res.user?.email}</div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="text-sm font-bold text-slate-900">{res.table?.restaurant?.name || '---'}</div>
                        <div className="text-xs text-slate-500 mt-0.5 font-medium italic">Floor Plan: Table {res.table?.tableNumber}</div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center text-xs font-bold text-slate-700">
                            <Calendar className="w-3.5 h-3.5 mr-1.5 text-primary-500" /> {res.date}
                          </div>
                          <div className="flex items-center text-xs font-bold text-slate-400">
                            <Clock className="w-3.5 h-3.5 mr-1.5" /> {res.time}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                         <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider
                            ${res.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                              res.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 
                              res.status === 'CANCELLED' ? 'bg-slate-100 text-slate-500' : 
                              res.status === 'PAYMENT_PENDING' ? 'bg-orange-100 text-orange-700' :
                              'bg-red-100 text-red-700'}`}>
                           {res.status.replace('_', ' ')}
                         </span>
                         {res.payment && (
                           <div className="text-[9px] font-bold text-slate-400 mt-2 flex items-center">
                             <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>
                             Paid: ${res.payment.amount.toFixed(2)}
                           </div>
                         )}
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-right">
                        {res.status === 'PENDING' ? (
                          <div className="flex justify-end space-x-2">
                            <button onClick={() => changeReservationStatus(res.id, 'APPROVED')} className="p-2 text-green-600 hover:bg-green-100 rounded-xl transition-all" title="Approve Request">
                              <CheckCircle className="w-5 h-5"/>
                            </button>
                            <button onClick={() => changeReservationStatus(res.id, 'REJECTED')} className="p-2 text-red-600 hover:bg-red-100 rounded-xl transition-all" title="Reject Request">
                              <XCircle className="w-5 h-5"/>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-300 uppercase italic">Logged</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr>
                       <td colSpan="5" className="px-8 py-20 text-center text-slate-400 font-medium">No system-wide reservations found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
