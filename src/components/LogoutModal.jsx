import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../store/authSlice';

const LogoutModal = ({ isOpen, onClose, darkMode }) => {
    const dispatch = useDispatch();
    const modalRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }
            if (e.key === 'Tab' && modalRef.current) {
                const focusable = modalRef.current.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        // Focus the cancel button on mount
        const firstBtn = modalRef.current?.querySelector('button');
        if (firstBtn) firstBtn.focus();
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: darkMode ? 'rgba(0, 0, 0, 0.7)' : 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="logout-modal-title" className="modal-content" style={{ backgroundColor: darkMode ? '#1e293b' : 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '320px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', textAlign: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                <h2 id="logout-modal-title" style={{ marginTop: 0, fontSize: '20px', color: darkMode ? '#f8fafc' : '#0f172a' }}>Confirm Logout</h2>
                <p style={{ marginBottom: '28px', color: darkMode ? '#cbd5e1' : '#64748b', fontSize: '15px' }}>Are you sure you want to securely log out of your account?</p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '10px 16px', border: darkMode ? '1px solid #334155' : '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', background: darkMode ? '#0f172a' : 'white', fontWeight: '600', color: darkMode ? '#cbd5e1' : '#475569' }}>Cancel</button>
                    <button onClick={() => {
                        dispatch(logoutUser());
                        onClose();
                    }} style={{ flex: 1, padding: '10px 16px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Logout</button>
                </div>
            </div>
        </div>
    );
};

export default LogoutModal;
