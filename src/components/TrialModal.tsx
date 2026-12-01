import { X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { TrialForm } from './TrialForm';

export function TrialModal() {
  const { trialModalOpen, closeTrialModal, trialPrefill } = useSite();

  if (!trialModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Book Your Free Trial Class"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0d0d12] border border-white/15 p-6 sm:p-8 shadow-2xl shadow-purple-950/40">
        <button
          onClick={closeTrialModal}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 pr-10">
          <span className="inline-block font-mono-label text-[11px] uppercase tracking-[0.2em] text-purple-400 mb-2">
            Admission & Free Trial
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Book Your Free Trial Class
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Experience a full studio session with our choreographers before you enroll.
          </p>
        </div>

        <TrialForm
          defaultStyle={trialPrefill.style}
          defaultBatch={trialPrefill.batch}
          source={trialPrefill.batch ? 'Batch Enquiry' : trialPrefill.style ? 'Class Enquiry' : 'Trial Modal'}
        />
      </div>
    </div>
  );
}
