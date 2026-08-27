import React, { useState } from 'react';
import type { VerificationRequest } from '../types';
import {
  X,
  CheckCircle2,
  XCircle,
  ZoomIn,
  ZoomOut,
  GraduationCap,
  Dumbbell,
  FileText,
} from 'lucide-react';

interface ReviewModalProps {
  request: VerificationRequest | null;
  onClose: () => void;
  onApprove: (requestId: string, note?: string) => Promise<void>;
  onReject: (requestId: string, note?: string) => Promise<void>;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  request,
  onClose,
  onApprove,
  onReject,
}) => {
  const [note, setNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [zoom, setZoom] = useState(false);

  if (!request) return null;

  const handleAction = async (isApproved: boolean) => {
    setIsProcessing(true);
    try {
      if (isApproved) {
        await onApprove(request.id, note || 'Approved by Administrator');
      } else {
        await onReject(request.id, note || 'Rejected by Administrator');
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const setPresetNote = (preset: string) => {
    setNote(preset);
  };

  return (
    <div className="modal-backdrop-blur" onClick={onClose}>
      <div className="modal-window-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800 }}>Review Verification Request</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>
              Inspect submitted credentials and make approval decision for complimentary transformation access.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-light)',
              color: 'var(--text-muted)',
              width: 36,
              height: 36,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Applicant Meta */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.025)',
            border: '1px solid var(--border-light)',
            borderRadius: 16,
            padding: '16px 20px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              APPLICANT DETAILS
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>{request.userName || 'Best-U User'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{request.userEmail || request.userId}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              CLAIMED CATEGORY
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <span className={`status-badge ${request.type}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {request.type === 'student' ? (
                  <>
                    <GraduationCap size={12} /> Student
                  </>
                ) : (
                  <>
                    <Dumbbell size={12} /> Gym Partner
                  </>
                )}
              </span>
              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)' }}>
                ID: {request.idNumber}
              </span>
            </div>
          </div>
        </div>

        {/* ID Document Preview */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              DOCUMENT PHOTO ATTACHMENT
            </span>
            {request.idPhotoUrl && (
              <button
                type="button"
                onClick={() => setZoom(!zoom)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {zoom ? (
                  <>
                    <ZoomOut size={14} /> Fit to Container
                  </>
                ) : (
                  <>
                    <ZoomIn size={14} /> Expand View
                  </>
                )}
              </button>
            )}
          </div>

          {request.idPhotoUrl ? (
            <div
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                background: '#07080a',
                border: '1px solid var(--border-medium)',
                textAlign: 'center',
                marginBottom: 16,
              }}
            >
              <img
                src={request.idPhotoUrl}
                alt="Uploaded ID Document"
                style={{
                  width: '100%',
                  maxHeight: zoom ? '550px' : '300px',
                  objectFit: 'contain',
                  display: 'block',
                  transition: 'max-height 0.3s ease',
                }}
              />
            </div>
          ) : (
            <div
              style={{
                padding: '36px 20px',
                background: 'rgba(255,255,255,0.02)',
                borderRadius: 14,
                border: '1px dashed var(--border-medium)',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: 13,
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <FileText size={16} /> No physical ID card photo was uploaded with this application.
            </div>
          )}
        </div>

        {/* Preset Reason Pills */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
            QUICK DECISION PRESETS
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              'Valid student ID card verified',
              'Partner gym roster matched',
              'Photo is blurry / unreadable',
              'Expired card date',
              'ID number does not match registered name',
            ].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPresetNote(p)}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--border-light)',
                  color: 'var(--text-secondary)',
                  padding: '5px 10px',
                  borderRadius: 8,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Review Note Input */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 8 }}>
            DECISION NOTE (RECORDED IN AUDIT LOG)
          </label>
          <input
            type="text"
            className="form-input-styled"
            placeholder="Add specific comments or decision rationale for the member..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button
            className="btn-outline-danger"
            disabled={isProcessing}
            onClick={() => handleAction(false)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <XCircle size={15} />
            {isProcessing ? 'Saving...' : 'Reject Application'}
          </button>
          <button
            className="btn-solid-success"
            disabled={isProcessing}
            onClick={() => handleAction(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <CheckCircle2 size={15} />
            {isProcessing ? 'Saving...' : 'Approve & Grant Pro Access'}
          </button>
        </div>
      </div>
    </div>
  );
};

