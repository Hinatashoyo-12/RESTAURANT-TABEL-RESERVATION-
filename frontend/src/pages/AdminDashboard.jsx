import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, Trash2, Edit, CheckCircle, XCircle } from 'lucide-react';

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
    if (!window.confirm('Are you sure?')) return;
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex border-b border-gray-200 mb-8">
        <button
          className={`py-4 px-6 font-medium text-lg border-b-2 transition-colors ${activeTab === 'restaurants' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('restaurants')}
        >
          Manage Restaurants
        </button>
        <button
          className={`py-4 px-6 font-medium text-lg border-b-2 transition-colors ${activeTab === 'reservations' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveTab('reservations')}
        >
          Manage Reservations
        </button>
      </div>

      {activeTab === 'restaurants' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Restaurant Form & List */}
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-xl font-bold mb-4">{editingRestaurant ? 'Edit Restaurant' : 'Add New Restaurant'}</h3>
              <form onSubmit={handleRestaurantSubmit} className="space-y-4">
                <input required type="text" placeholder="Name" className="input-field" value={restaurantForm.name} onChange={e => setRestaurantForm({...restaurantForm, name: e.target.value})} />
                <input required type="text" placeholder="Location" className="input-field" value={restaurantForm.location} onChange={e => setRestaurantForm({...restaurantForm, location: e.target.value})} />
                <textarea placeholder="Description" className="input-field" rows="3" value={restaurantForm.description} onChange={e => setRestaurantForm({...restaurantForm, description: e.target.value})} />
                 <div className="flex space-x-3">
                   <button type="submit" className="flex-1 btn-primary">{editingRestaurant ? 'Update' : 'Add'}</button>
                   {editingRestaurant && (
                     <button type="button" onClick={() => {setEditingRestaurant(null); setRestaurantForm({name:'', location:'', description:''})}} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Cancel</button>
                   )}
                 </div>
              </form>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold">Restaurant List</h3>
              {restaurants.map(r => (
                <div key={r.id} className="bg-white p-5 rounded-lg border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-lg">{r.name}</h4>
                    <p className="text-sm text-gray-500">{r.location}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button onClick={() => fetchTables(r.id)} className="px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 text-sm font-medium">Manage Tables</button>
                    <button onClick={() => editRestaurant(r)} className="px-3 py-1 bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100"><Edit className="w-4 h-4"/></button>
                    <button onClick={() => deleteRestaurant(r.id)} className="px-3 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100"><Trash2 className="w-4 h-4"/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Table Form & List (Shown only when a restaurant is selected) */}
          <div className="space-y-8">
            {selectedRestaurantId ? (
              <>
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-primary-500">
                  <h3 className="text-xl font-bold mb-4">Manage Tables for {restaurants.find(r=>r.id === selectedRestaurantId)?.name}</h3>
                  <form onSubmit={handleTableSubmit} className="flex gap-4 mb-6">
                    <input required type="number" placeholder="Table Number" className="input-field" value={tableForm.tableNumber} onChange={e => setTableForm({...tableForm, tableNumber: e.target.value})} />
                    <input required type="number" placeholder="Capacity" className="input-field" value={tableForm.capacity} onChange={e => setTableForm({...tableForm, capacity: e.target.value})} />
                    <button type="submit" className="btn-primary whitespace-nowrap"><Plus className="w-5 h-5 inline mr-1"/> Add Table</button>
                  </form>
                  
                  <div className="grid grid-cols-2 gap-4">
                     {tables.map(t => (
                       <div key={t.id} className="bg-gray-50 p-4 rounded-lg flex justify-between items-center border">
                         <div>
                           <div className="font-bold">Table {t.tableNumber}</div>
                           <div className="text-xs text-gray-500">{t.capacity} Seats</div>
                         </div>
                         <button onClick={() => deleteTable(t.id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                       </div>
                     ))}
                     {tables.length === 0 && <p className="text-gray-500 col-span-2 text-sm italic">No tables added yet.</p>}
                  </div>
                </div>
              </>
            ) : (
               <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 text-gray-500 p-8">
                 Select "Manage Tables" from a restaurant to view and add tables.
               </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'reservations' && (
         <div className="overflow-hidden bg-white shadow-sm border border-gray-200 rounded-lg">
           <table className="min-w-full divide-y divide-gray-200">
             <thead className="bg-gray-50">
               <tr>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Restaurant & Table</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                 <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
               </tr>
             </thead>
             <tbody className="bg-white divide-y divide-gray-200">
               {reservations.map(res => (
                 <tr key={res.id}>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <div className="text-sm font-medium text-gray-900">{res.user?.name}</div>
                     <div className="text-sm text-gray-500">{res.user?.email}</div>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <div className="text-sm font-medium text-gray-900">{res.table?.restaurant?.name || 'Unknown'}</div>
                     <div className="text-sm text-gray-500">Table {res.table?.tableNumber}</div>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     {res.date} at {res.time}
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${res.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
                          res.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 
                          res.status === 'CANCELLED' ? 'bg-gray-100 text-gray-800' : 
                          'bg-red-100 text-red-800'}`}>
                       {res.status}
                     </span>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                     {res.status === 'PENDING' && (
                       <>
                         <button onClick={() => changeReservationStatus(res.id, 'APPROVED')} className="text-green-600 hover:bg-green-50 p-1 inline-flex items-center rounded" title="Approve">
                           <CheckCircle className="w-5 h-5"/>
                         </button>
                         <button onClick={() => changeReservationStatus(res.id, 'REJECTED')} className="text-red-600 hover:bg-red-50 p-1 inline-flex items-center rounded" title="Reject">
                           <XCircle className="w-5 h-5"/>
                         </button>
                       </>
                     )}
                   </td>
                 </tr>
               ))}
               {reservations.length === 0 && (
                 <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No reservations found.</td>
                 </tr>
               )}
             </tbody>
           </table>
         </div>
      )}
    </div>
  );
};

export default AdminDashboard;
