import { useDispatch } from 'react-redux';
import { logoutUser } from '../store/authSlice';

const LogoutModal = ({ isOpen, onClose }) => {
    const dispatch = useDispatch();

    if (!isOpen) return null;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
            <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '320px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', textAlign: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                <h2 style={{ marginTop: 0, fontSize: '20px', color: '#0f172a' }}>Confirm Logout</h2>
                <p style={{ marginBottom: '28px', color: '#64748b', fontSize: '15px' }}>Are you sure you want to securely log out of your account?</p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '10px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', background: 'white', fontWeight: '600', color: '#475569' }}>Cancel</button>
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