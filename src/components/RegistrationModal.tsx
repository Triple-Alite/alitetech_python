import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { EventSettings } from '../types.ts';

interface RegistrationModalProps {
  open: boolean;
  settings: EventSettings;
  onClose: () => void;
  onGoToAdmin: () => void;
}

export function RegistrationModal({ open, settings, onClose, onGoToAdmin }: RegistrationModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171622]/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[6px] bg-white border border-[#dfe3ec] p-6 sm:p-7 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="registration-modal-title" className="text-[20px] font-bold text-[#171622]">
            {settings.registrationOpen
              ? 'Registration Link Pending'
              : 'Registration Currently Closed'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-9 w-9 inline-flex items-center justify-center rounded-[4px] text-[#515866] hover:bg-[#f4f5f8] hover:text-[#171622] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-[15px] leading-[1.6] text-[#515866]">
          {settings.registrationOpen ? (
            <>
              The official external Google Forms registration URL for{' '}
              <span className="font-medium text-[#171622]">{settings.eventName}</span> has not been
              published yet. No placeholder registration link is used.
            </>
          ) : (
            <>
              Registration for <span className="font-medium text-[#171622]">{settings.eventName}</span>{' '}
              is currently paused or full ({settings.expectedParticipants} expected spaces).
            </>
          )}
        </p>

        <p className="mt-3 text-[14px] leading-[1.6] text-[#515866]">
          For enquiries or early notification, contact{' '}
          <a
            href={`mailto:${settings.contactEmail}`}
            className="font-medium text-[#3f80c1] hover:underline"
          >
            {settings.contactEmail}
          </a>
          .
        </p>

        <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToAdmin();
            }}
            className="rounded-[4px] border border-[#dfe3ec] bg-white px-4 py-2.5 text-[14px] font-medium text-[#171622] hover:bg-[#f4f5f8] cursor-pointer"
          >
            Configure in Admin
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] bg-[#3f80c1] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#326ea9] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
