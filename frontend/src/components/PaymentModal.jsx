import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Lock, ShieldCheck, X, Loader2, CheckCircle2 } from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, onPaymentSuccess, amount, reservationId }) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/26',
    cvc: '123',
    name: 'John Doe'
  });

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      await onPaymentSuccess({
        reservationId,
        amount,
        ...formData
      });
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 2000);
    } catch (err) {
      console.error(err);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary-600 p-8 text-white relative">
              <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-3 mb-2">
                <div className="bg-white/20 p-2 rounded-lg">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-display font-bold">Secure Payment</h3>
              </div>
              <p className="text-primary-100 text-sm font-medium">Complete your reservation booking fee</p>
            </div>

            <div className="p-8">
              {success ? (
                <div className="text-center py-10 space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto"
                  >
                    <CheckCircle2 className="w-10 h-10" />
                  </motion.div>
                  <h4 className="text-2xl font-display font-bold text-slate-900">Payment Successful!</h4>
                  <p className="text-slate-500 font-medium">Your table is now being confirmed.</p>
                </div>
              ) : (
                <form onSubmit={handlePay} className="space-y-6">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">Amount to Pay</span>
                    <span className="text-3xl font-display font-bold text-slate-900">${amount.toFixed(2)}</span>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Card Holder</label>
                      <input 
                        type="text" 
                        required
                        className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-primary-500 focus:bg-white transition-all outline-none font-medium"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Card Number</label>
                      <div className="relative">
                        <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input 
                          type="text" 
                          required
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-primary-500 focus:bg-white transition-all outline-none font-medium"
                          value={formData.cardNumber}
                          onChange={e => setFormData({...formData, cardNumber: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Expiry</label>
                        <input 
                          type="text" 
                          placeholder="MM/YY"
                          required
                          className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-primary-500 focus:bg-white transition-all outline-none font-medium text-center"
                          value={formData.expiry}
                          onChange={e => setFormData({...formData, expiry: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">CVC</label>
                        <input 
                          type="text" 
                          placeholder="123"
                          required
                          className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-primary-500 focus:bg-white transition-all outline-none font-medium text-center"
                          value={formData.cvc}
                          onChange={e => setFormData({...formData, cvc: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest justify-center">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>256-bit SSL Encrypted Payment</span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all shadow-xl shadow-slate-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Pay ${amount.toFixed(2)} Now</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PaymentModal;
