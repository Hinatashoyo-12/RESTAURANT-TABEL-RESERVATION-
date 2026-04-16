import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';

const Dashboard = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  
  // Booking Form State
  const [selectedTable, setSelectedTable] = useState(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchRestaurants();
    fetchMyReservations();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await api.get('/restaurants');
      setRestaurants(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyReservations = async () => {
    try {
      const res = await api.get('/reservations/user');
      setReservations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectRestaurant = async (restaurant) => {
    setSelectedRestaurant(restaurant);
    setSelectedTable(null);
    try {
      const res = await api.get(`/tables/${restaurant.id}`);
      setTables(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedTable || !date || !time) return;
    try {
      setMessage(null);
      await api.post('/reservations', {
        tableId: selectedTable.id,
        date: date,
        time: time + ':00' // append seconds
      });
      setMessage({ type: 'success', text: 'Reservation requested successfully!' });
      fetchMyReservations();
      setSelectedTable(null);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to book.' });
    }
  };

  const cancelReservation = async (id) => {
    try {
      await api.delete(`/reservations/${id}`);
      fetchMyReservations();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top section: Restaurant List & Booking Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Restaurant List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-green-400">Available Restaurants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {restaurants.map(r => (
              <div 
                key={r.id} 
                onClick={() => handleSelectRestaurant(r)}
                className={`p-6 rounded-xl border transition-all cursor-pointer shadow-sm hover:shadow-md ${selectedRestaurant?.id === r.id ? 'border-primary-500 ring-1 ring-primary-500 bg-primary-50' : 'border-gray-200 bg-white'}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg text-gray-900">{r.name}</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="w-4 h-4 mr-1 text-primary-500" />
                    {r.location}
                  </div>
                </div>
                <p className="text-gray-600 text-sm line-clamp-2">{r.description}</p>
              </div>
            ))}
            {restaurants.length === 0 && <p className="text-gray-500">No restaurants available currently.</p>}
          </div>

          {/* Tables for selected restaurant */}
          {selectedRestaurant && (
            <div className="mt-8 animate-in fade-in slide-in-from-bottom-4">
              <h3 className="text-xl font-bold mb-4">Select a Table at {selectedRestaurant.name}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {tables.map(t => (
                  <div 
                    key={t.id}
                    onClick={() => setSelectedTable(t)}
                    className={`p-4 rounded-lg border text-center cursor-pointer transition-colors ${selectedTable?.id === t.id ? 'bg-primary-600 text-white border-primary-600 shadow-md' : 'bg-white border-gray-200 hover:border-primary-300 text-gray-700'}`}
                  >
                    <div className="font-bold text-lg mb-1">Table {t.tableNumber}</div>
                    <div className={`text-sm flex items-center justify-center ${selectedTable?.id === t.id ? 'text-primary-100' : 'text-gray-500'}`}>
                      <Users className="w-4 h-4 mr-1" />
                      {t.capacity} Seats
                    </div>
                  </div>
                ))}
                {tables.length === 0 && <p className="text-gray-500 col-span-full">No tables found.</p>}
              </div>
            </div>
          )}
        </div>

        {/* Booking Form Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm sticky top-8">
            <h3 className="text-xl font-bold mb-6">Book your Table</h3>
            {!selectedTable ? (
                <div className="text-center p-8 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-gray-500">
                  Select a restaurant and a table to start booking.
                </div>
            ) : (
                <form onSubmit={handleBooking} className="space-y-5">
                  {message && (
                    <div className={`p-3 text-sm rounded-md ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                      {message.text}
                    </div>
                  )}
                  <div className="p-4 bg-primary-50 rounded-lg text-primary-900 border border-primary-100">
                    <p className="font-medium text-lg text-primary-800">{selectedRestaurant?.name}</p>
                    <p className="text-sm opacity-80 mt-1">Table {selectedTable?.tableNumber} ({selectedTable?.capacity} Guests)</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="h-5 w-5 text-gray-400" />
                      </div>
                      <input 
                        type="date" 
                        required 
                        min={new Date().toISOString().split('T')[0]}
                        className="input-field pl-10" 
                        value={date}
                        onChange={e => setDate(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Clock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input 
                        type="time" 
                        required 
                        className="input-field pl-10" 
                        value={time}
                        onChange={e => setTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full btn-primary">Submit Request</button>
                </form>
            )}
          </div>
        </div>
      </div>

      <hr className="border-gray-200" />

      {/* History Section */}
      <div>
         <h2 className="text-2xl font-bold mb-6">My Reservations</h2>
         <div className="overflow-hidden bg-white shadow-sm border border-gray-200 rounded-lg">
           <table className="min-w-full divide-y divide-gray-200">
             <thead className="bg-gray-50">
               <tr>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Restaurant</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Table Info</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                 <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
               </tr>
             </thead>
             <tbody className="bg-white divide-y divide-gray-200">
               {reservations.map(res => (
                 <tr key={res.id}>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <div className="text-sm font-medium text-gray-900">{res.table.restaurant?.name || 'N/A'}</div>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     Table {res.table.tableNumber} (For {res.table.capacity})
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                     <div className="flex items-center">
                       <Calendar className="w-4 h-4 mr-1 text-gray-400"/> {res.date} 
                       <Clock className="w-4 h-4 ml-3 mr-1 text-gray-400"/> {res.time}
                     </div>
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
                   <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                     {res.status !== 'CANCELLED' && res.status !== 'REJECTED' && (
                        <button onClick={() => cancelReservation(res.id)} className="text-red-600 hover:text-red-900 font-medium">Cancel</button>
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
      </div>
    </div>
  );
};

export default Dashboard;
