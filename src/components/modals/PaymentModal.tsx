import React, { useState } from 'react';
import { Challan, Payment } from '../../types';
import { Modal } from '../common/Modal';
import { useRoadWise } from '../../context/RoadWiseContext';
import confetti from 'canvas-confetti';
import { QrCode, CreditCard, Building2, Wallet, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface PaymentModalProps {
  challan: Challan | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (payment: Payment) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  challan,
  isOpen,
  onClose,
  onSuccess
}) => {
  const { processPayment } = useRoadWise();

  const [activeTab, setActiveTab] = useState<'upi' | 'card' | 'netbanking' | 'wallet'>('upi');
  const [payerName, setPayerName] = useState(challan?.ownerName || '');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 9821');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('•••');
  const [upiId, setUpiId] = useState('driver@okaxis');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedPayment, setCompletedPayment] = useState<Payment | null>(null);

  React.useEffect(() => {
    if (challan) {
      setPayerName(challan.ownerName || '');
      setErrorMsg(null);
      setCompletedPayment(null);
    }
  }, [challan?.challanId]);

  if (!challan) return null;

  const handlePay = async () => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const methodMap: Record<string, Payment['paymentMethod']> = {
        upi: 'UPI',
        card: 'Debit/Credit Card',
        netbanking: 'Net Banking',
        wallet: 'RoadWise Digital Wallet'
      };

      const res = await processPayment(
        challan.challanId,
        challan.totalAmount,
        methodMap[activeTab],
        payerName || challan.ownerName
      );

      setCompletedPayment(res.payment);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore confetti error
      }

      if (onSuccess) onSuccess(res.payment);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setCompletedPayment(null);
    setErrorMsg(null);
    setIsProcessing(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={completedPayment ? 'Settlement Confirmed' : 'Challan Penalty Settlement'}
      subtitle={`Notice Ref: ${challan.challanNumber}`}
      maxWidth="md"
    >
      {completedPayment ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-[#252642]">Payment Completed Successfully!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Challan <span className="font-mono font-semibold text-slate-800">{challan.challanNumber}</span> has been marked as <span className="text-emerald-600 font-bold">PAID</span>.
            </p>
          </div>

          <div className="bg-[#F8F7FC] border border-slate-200 rounded-xl p-4 text-xs space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-slate-500">Transaction Reference</span>
              <span className="font-mono font-semibold text-slate-800">{completedPayment.transactionReference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Official Receipt ID</span>
              <span className="font-mono font-semibold text-slate-800">{completedPayment.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Amount Paid</span>
              <span className="font-bold text-emerald-600 text-sm">₹{completedPayment.amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Channel</span>
              <span className="font-medium text-slate-800">{completedPayment.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Timestamp</span>
              <span className="text-slate-600">{completedPayment.paymentDate}</span>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              <strong>Demonstration Settlement:</strong> Real records have been updated in your local database session. No actual bank charge was debited.
            </span>
          </div>

          <button
            onClick={handleClose}
            className="w-full py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl transition-colors"
          >
            Done & Return to Dashboard
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Amount Overview Banner */}
          <div className="bg-[#252642] text-white rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-300">Vehicle: {challan.vehicleRegistration}</span>
              <h4 className="font-bold text-sm text-[#A99AE8]">{challan.violationType}</h4>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Total Due</span>
              <div className="text-2xl font-black font-mono">₹{challan.totalAmount.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Select Settlement Channel
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'upi', label: 'UPI / QR', icon: QrCode },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'netbanking', label: 'NetBank', icon: Building2 },
                { id: 'wallet', label: 'Wallet', icon: Wallet }
              ].map(tab => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    type="button"
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                      active
                        ? 'border-[#252642] bg-[#252642] text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Channel Views */}
          <div className="bg-[#F8F7FC] border border-slate-200/80 rounded-xl p-4 text-xs space-y-3">
            {activeTab === 'upi' && (
              <div className="space-y-3 text-center">
                <div className="w-32 h-32 mx-auto bg-white p-2 rounded-xl border border-slate-300 shadow-2xs flex flex-col items-center justify-center">
                  <div className="grid grid-cols-6 gap-1 w-full h-full p-1 opacity-85">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-xs ${
                          (i * 7 + 3) % 4 === 0 ? 'bg-[#252642]' : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">Scan using any UPI App (GPay, PhonePe, Paytm)</p>
                <div className="text-left">
                  <label className="text-[11px] text-slate-600 font-medium">Or enter Virtual Payment Address (VPA)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={e => setUpiId(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                    placeholder="user@upi"
                  />
                </div>
              </div>
            )}

            {activeTab === 'card' && (
              <div className="space-y-3 text-left">
                <div>
                  <label className="text-[11px] text-slate-600 font-medium">Cardholder Name</label>
                  <input
                    type="text"
                    value={payerName}
                    onChange={e => setPayerName(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                    placeholder="Full name as on card"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 font-medium">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                    placeholder="16-digit card number"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium">Expiry</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-600 font-medium">CVV</label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={e => setCardCvv(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                      maxLength={4}
                      placeholder="123"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'netbanking' && (
              <div className="space-y-2 text-left">
                <label className="text-[11px] text-slate-600 font-medium">Select Banking Institution</label>
                <select
                  value={selectedBank}
                  onChange={e => setSelectedBank(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Punjab National Bank">Punjab National Bank</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">You will be routed to a simulated secure banking portal.</p>
              </div>
            )}

            {activeTab === 'wallet' && (
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-2 text-left">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-700">RoadWise Digital Vehicle Wallet</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded">Active</span>
                </div>
                <div className="text-xl font-bold font-mono text-[#252642]">
                  Balance: ₹15,400.00
                </div>
                <p className="text-[11px] text-slate-500">Auto-debit penalty with zero transaction surcharge.</p>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-400 italic text-center">
            * Demonstration transaction: Safe sandbox simulation for DBMS Capstone presentation.
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              onClick={handleClose}
              disabled={isProcessing}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="px-6 py-2.5 text-xs font-bold text-white bg-[#252642] hover:bg-[#1a1b30] rounded-xl shadow-xs transition-colors flex items-center gap-2"
            >
              {isProcessing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isProcessing ? 'Processing Transaction...' : `Confirm Pay ₹${challan.totalAmount.toLocaleString('en-IN')}`}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
