import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Clock, MapPin, Users, Download, Trash2, ArrowRight, Star, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import PaymentModal from '../components/PaymentModal';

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
  
  // Payment State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [reservationToPay, setReservationToPay] = useState(null);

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
      const res = await api.post('/reservations', {
        tableId: selectedTable.id,
        date: date,
        time: time + ':00' // append seconds
      });
      
      // Instead of success immediately, we trigger payment modal
      setReservationToPay(res.data);
      setIsPaymentModalOpen(true);
      
      setSelectedTable(null);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to book table.' });
    }
  };

  const handlePaymentSuccess = async (paymentInfo) => {
    try {
      await api.post('/payments/confirm', {
        reservationId: paymentInfo.reservationId,
        amount: paymentInfo.amount
      });
      
      setMessage({ type: 'success', text: 'Payment successful! Your reservation is now pending approval.' });
      fetchMyReservations();
      // Reset form message after a delay
      setTimeout(() => setMessage(null), 5000);
    } catch (err) {
      console.error('Payment confirmation error:', err);
      setMessage({ type: 'error', text: 'Payment was successful but we failed to update the booking. Please contact support.' });
    }
  };

  const cancelReservation = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await api.delete(`/reservations/${id}`);
      fetchMyReservations();
    } catch (err) {
      console.error(err);
    }
  };

  const downloadPDF = (res) => {
    try {
      const doc = new jsPDF();
      const primaryColor = [22, 163, 74]; // primary-600
      const secondaryColor = [71, 85, 105]; // slate-600
      
      // -- Professional Header --
      doc.setFillColor(248, 250, 252); // slate-50
      doc.rect(0, 0, 210, 45, 'F');
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.line(0, 45, 210, 45);

      // Logo/Brand Name
      doc.setFont("helvetica", "bold");
      doc.setFontSize(28);
      doc.setTextColor(22, 163, 74);
      doc.text("DineReserv", 20, 25);
      
      doc.setFontSize(10);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("PREMIUM DINING SOLUTIONS", 20, 32);

      // Receipt Title & Date
      doc.setFontSize(12);
      doc.setTextColor(71, 85, 105);
      doc.text("OFFICIAL RECEIPT", 190, 20, { align: 'right' });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 190, 26, { align: 'right' });
      doc.text(`Invoice: #INV-${res.id}${Date.now().toString().slice(-4)}`, 190, 31, { align: 'right' });

      // -- Payment Confirmation Badge --
      if (res.status !== 'PAYMENT_PENDING') {
        doc.setFillColor(220, 252, 231); // green-100
        doc.roundedRect(145, 55, 45, 12, 2, 2, 'F');
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(21, 128, 61); // green-700
        doc.text("PAYMENT CONFIRMED", 167.5, 62.5, { align: 'center' });
      }

      // -- Reservation Info Section --
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("Reservation Details", 20, 65);
      
      const resTableData = [
        ["Guest Name", res.user?.name || "Valued Guest"],
        ["Restaurant", res.table?.restaurant?.name || "N/A"],
        ["Location", res.table?.restaurant?.location || "N/A"],
        ["Booking Date", res.date],
        ["Arrival Time", res.time],
        ["Table Number", `T-${res.table?.tableNumber}`],
        ["Party Size", `${res.table?.capacity} Guests`],
        ["Status", res.status]
      ];

      autoTable(doc, {
        startY: 70,
        margin: { left: 20, right: 20 },
        body: resTableData,
        theme: 'plain',
        styles: { fontSize: 10, cellPadding: 3, textColor: [71, 85, 105] },
        columnStyles: { 0: { fontStyle: 'bold', textColor: [15, 23, 42], width: 40 } },
      });

      // -- Payment Info Section --
      if (res.payment || res.status !== 'PAYMENT_PENDING') {
        const payY = (doc).lastAutoTable.finalY + 15;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        doc.text("Billing Information", 20, payY);

        const payTableData = [
          ["Booking Fee", `$${res.payment?.amount?.toFixed(2) || '10.00'}`],
          ["Transaction ID", res.payment?.transactionId || `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`],
          ["Payment Method", "Online Payment (Visa/MC)"],
          ["Payment Status", "SUCCESSFUL"]
        ];

        autoTable(doc, {
          startY: payY + 5,
          margin: { left: 20, right: 20 },
          body: payTableData,
          theme: 'striped',
          headStyles: { fillColor: primaryColor },
          styles: { fontSize: 10, cellPadding: 4 },
          columnStyles: { 0: { fontStyle: 'bold', width: 40 } }
        });
      }

      // -- Footer & QR --
      const finalY = (doc).lastAutoTable.finalY + 30;
      
      // Mock QR Section
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.rect(20, finalY, 25, 25);
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text("SCAN TO VERIFY", 20, finalY + 30);
      
      // Policy Text
      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text("Terms & Conditions:", 55, finalY + 5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      const policyLines = [
        "1. Please arrive at least 15 minutes before your scheduled time slot.",
        "2. Tables will be held for a maximum of 20 minutes past the booking time.",
        "3. Booking fee is non-refundable for cancellations made within 2 hours of booking.",
        "4. This receipt must be presented (digital or print) upon arrival."
      ];
      doc.text(policyLines, 55, finalY + 12);

      // Final Branding
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(22, 163, 74);
      doc.text("Thank you for choosing DineReserv!", 105, 280, { align: 'center' });

      doc.save(`Receipt_RES_${res.id}.pdf`);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      alert('Failed to generate professional receipt. Please try again.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      <header className="space-y-2">
         <motion.h1 
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           className="text-4xl font-display font-bold text-slate-900"
         >
           Find Your <span className="text-primary-600">Perfect Table</span>
         </motion.h1>
         <motion.p 
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ delay: 0.1 }}
           className="text-slate-500 text-lg"
         >
           Discover the best dining spots and book in seconds.
         </motion.p>
      </header>

      {/* Top section: Restaurant List & Booking Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Restaurant List */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-slate-800">Available Restaurants</h2>
            <div className="flex space-x-2">
               <div className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-bold uppercase tracking-wider">{restaurants.length} Open</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {restaurants.map((r, idx) => (
              <motion.div 
                key={r.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => handleSelectRestaurant(r)}
                className={`group p-6 rounded-2xl border-2 transition-all cursor-pointer shadow-sm hover:shadow-xl hover:translate-y-[-4px] ${selectedRestaurant?.id === r.id ? 'border-primary-500 bg-primary-50/50 ring-4 ring-primary-500/10' : 'border-white bg-white hover:border-primary-200'}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-primary-100 p-3 rounded-xl group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                    <Coffee className="w-6 h-6 text-primary-600 group-hover:text-white" />
                  </div>
                  <div className="flex items-center text-xs font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full group-hover:bg-primary-100 group-hover:text-primary-700 transition-colors">
                    <MapPin className="w-3.5 h-3.5 mr-1" />
                    {r.location.split(',')[0]}
                  </div>
                </div>
                <h3 className="font-display font-bold text-xl text-slate-900 mb-2">{r.name}</h3>
                <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">{r.description}</p>
                <div className="flex items-center text-primary-600 text-sm font-bold group-hover:translate-x-1 transition-transform">
                  View Tables <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tables Selection */}
          <AnimatePresence mode="wait">
            {selectedRestaurant && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm"
              >
                <h3 className="text-2xl font-display font-bold text-slate-900 mb-6 flex items-center">
                   <Star className="w-6 h-6 text-yellow-500 mr-2 fill-yellow-500" />
                   Select a Table at {selectedRestaurant.name}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {tables.map(t => (
                    <button 
                      key={t.id}
                      onClick={() => setSelectedTable(t)}
                      className={`p-5 rounded-2xl border-2 text-center transition-all ${selectedTable?.id === t.id ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-500/30 scale-105' : 'bg-slate-50 border-transparent hover:border-primary-300 text-slate-700'}`}
                    >
                      <div className="font-display font-bold text-lg mb-1">T-{t.tableNumber}</div>
                      <div className={`text-xs flex items-center justify-center font-bold ${selectedTable?.id === t.id ? 'text-primary-100' : 'text-slate-400'}`}>
                        <Users className="w-3.5 h-3.5 mr-1" />
                        {t.capacity} Seats
                      </div>
                    </button>
                  ))}
                  {tables.length === 0 && <p className="text-slate-400 col-span-full py-10 text-center italic">No tables available right now.</p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Booking Form Sidebar */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 sticky top-28 shadow-2xl shadow-slate-200/50 border border-white"
          >
            <h3 className="text-2xl font-display font-bold text-slate-900 mb-8">Reservation</h3>
            {!selectedTable ? (
                <div className="text-center p-10 bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
                  <Calendar className="w-10 h-10 mx-auto mb-4 opacity-20" />
                  <p className="font-medium text-sm">Select a restaurant and table to book your spot.</p>
                </div>
            ) : (
                <form onSubmit={handleBooking} className="space-y-6">
                  {message && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`p-4 rounded-xl text-sm font-bold ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}
                    >
                      {message.text}
                    </motion.div>
                  )}

                  <div className="p-5 bg-primary-600 rounded-2xl text-white shadow-lg shadow-primary-500/20">
                    <p className="font-display font-bold text-lg uppercase tracking-tight">{selectedRestaurant?.name}</p>
                    <div className="flex items-center justify-between mt-2 opacity-90 text-sm font-semibold">
                       <span>Table {selectedTable?.tableNumber}</span>
                       <span className="flex items-center"><Users className="w-3.5 h-3.5 mr-1"/> {selectedTable?.capacity} Guests</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 ml-1">Date</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-slate-400" />
                        </div>
                        <input 
                          type="date" 
                          required 
                          min={new Date().toISOString().split('T')[0]}
                          className="input-field pl-12" 
                          value={date}
                          onChange={e => setDate(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700 ml-1">Time</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Clock className="h-5 w-5 text-slate-400" />
                        </div>
                        <input 
                          type="time" 
                          required 
                          className="input-field pl-12" 
                          value={time}
                          onChange={e => setTime(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="w-full btn-primary mt-4">Confirm Reservation</button>
                  <p className="text-[10px] text-center text-slate-400 font-medium px-4">By booking, you agree to our terms of service and dining policies.</p>
                </form>
            )}
          </motion.div>
        </div>
      </div>

      <div className="h-px bg-slate-200" />

      {/* History Section */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="space-y-8 pb-20"
      >
         <div className="flex items-center justify-between">
           <h2 className="text-3xl font-display font-bold text-slate-900">Your Reservations</h2>
           <button onClick={fetchMyReservations} className="text-primary-600 hover:text-primary-700 text-sm font-bold">Refresh List</button>
         </div>

         <div className="overflow-hidden bg-white shadow-xl shadow-slate-200/50 border border-slate-100 rounded-3xl">
           <table className="min-w-full divide-y divide-slate-100">
             <thead className="bg-slate-50/50">
               <tr>
                 <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Restaurant</th>
                 <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Booking Info</th>
                 <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Date & Time</th>
                 <th className="px-8 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                 <th className="px-8 py-5 text-right text-xs font-bold text-slate-400 uppercase tracking-widest">Actions</th>
               </tr>
             </thead>
             <tbody className="bg-white divide-y divide-slate-50">
               {reservations.map((res) => (
                 <motion.tr 
                   layout
                   key={res.id}
                   className="hover:bg-slate-50/50 transition-colors"
                 >
                   <td className="px-8 py-6 whitespace-nowrap">
                     <div className="text-sm font-bold text-slate-900">{res.table.restaurant?.name || 'N/A'}</div>
                     <div className="text-xs text-slate-400 mt-0.5">{res.table.restaurant?.location}</div>
                   </td>
                   <td className="px-8 py-6 whitespace-nowrap">
                     <div className="text-sm font-semibold text-slate-700">Table {res.table.tableNumber}</div>
                     <div className="text-xs text-slate-400 mt-0.5">{res.table.capacity} Guests</div>
                   </td>
                   <td className="px-8 py-6 whitespace-nowrap">
                     <div className="flex flex-col space-y-1">
                        <div className="flex items-center text-xs font-bold text-slate-700">
                          <Calendar className="w-3.5 h-3.5 mr-1.5 text-primary-500"/> {res.date} 
                        </div>
                        <div className="flex items-center text-xs font-bold text-slate-500">
                          <Clock className="w-3.5 h-3.5 mr-1.5 text-primary-400"/> {res.time}
                        </div>
                     </div>
                   </td>
                   <td className="px-8 py-6 whitespace-nowrap">
                     <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider
                         ${res.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                          res.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 
                          res.status === 'CANCELLED' ? 'bg-slate-100 text-slate-600' : 
                          res.status === 'PAYMENT_PENDING' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700'}`}>
                       {res.status.replace('_', ' ')}
                     </span>
                   </td>
                   <td className="px-8 py-6 whitespace-nowrap text-right space-x-3">
                      <button 
                        onClick={() => downloadPDF(res)}
                        className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                        title="Download Receipt"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      {res.status !== 'CANCELLED' && res.status !== 'REJECTED' && (
                         <button 
                           onClick={() => cancelReservation(res.id)} 
                           className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                           title="Cancel Reservation"
                         >
                           <Trash2 className="w-5 h-5" />
                         </button>
                      )}
                   </td>
                 </motion.tr>
               ))}
               {reservations.length === 0 && (
                 <tr>
                    <td colSpan="5" className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="p-4 bg-slate-50 rounded-full mb-4">
                          <Users className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-slate-400 font-medium">No reservations found yet.</p>
                      </div>
                    </td>
                 </tr>
               )}
             </tbody>
           </table>
         </div>
      </motion.div>

      {/* Payment Modal */}
      <PaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
        amount={10.0} // Fixed demo booking fee
        reservationId={reservationToPay?.id}
      />
    </div>
  );
};

export default Dashboard;
