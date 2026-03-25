import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { loginUser, registerUser, resendVerification } from '../store/authSlice';

const AuthModal = ({ onClose, darkMode }) => {
    const dispatch = useDispatch();
    const modalRef = useRef(null);
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const [resendEmail, setResendEmail] = useState('');

    // Focus trap and Escape key handler
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }
            if (e.key === 'Tab' && modalRef.current) {
                const focusable = modalRef.current.querySelectorAll('input, button, [tabindex]:not([tabindex="-1"])');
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
        // Focus first input on mount
        const firstInput = modalRef.current?.querySelector('input');
        if (firstInput) firstInput.focus();
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        setShowResend(false);
        setLoading(true);

        if (!isLogin && password !== confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        const action = isLogin ? loginUser : registerUser;
        const resultAction = await dispatch(action({ email, password }));

        if (action.fulfilled.match(resultAction)) {
            if (isLogin) {
                onClose();
            } else {
                setSuccessMsg(resultAction.payload);
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setIsLogin(true);
            }
        } else {
            const payload = resultAction.payload;
            const errorMsg = payload?.message || payload || 'Authentication failed';
            setError(errorMsg);
            if (payload?.code === 'EMAIL_NOT_VERIFIED' || payload?.code === 'EMAIL_NOT_VERIFIED_EXPIRED') {
                setShowResend(true);
                setResendEmail(email);
            }
        }
        setLoading(false);
    };

    const handleResend = async () => {
        setLoading(true);
        setError('');
        const resultAction = await dispatch(resendVerification({ email: resendEmail }));
        if (resendVerification.fulfilled.match(resultAction)) {
            setSuccessMsg(resultAction.payload);
            setShowResend(false);
        } else {
            setError(resultAction.payload || 'Failed to resend. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: darkMode ? 'rgba(0, 0, 0, 0.7)' : 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" className="modal-content" style={{ backgroundColor: darkMode ? '#1e293b' : 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '360px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                <h2 id="auth-modal-title" style={{ marginTop: 0, marginBottom: '24px', fontSize: '24px', color: darkMode ? '#f8fafc' : '#0f172a' }}>{isLogin ? 'Welcome back' : 'Create an account'}</h2>
                {error && <p role="alert" style={{ color: 'red', fontSize: '14px', marginBottom: '6px' }}>{error}</p>}
                {showResend && (
                    <button type="button" onClick={handleResend} disabled={loading} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '13px', fontWeight: '600', padding: 0, marginBottom: '10px', textDecoration: 'underline' }}>
                        Resend verification email
                    </button>
                )}
                {successMsg && <p role="status" style={{ color: 'green', fontSize: '14px', marginBottom: '10px' }}>{successMsg}</p>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <input type="email" placeholder="Email address" aria-label="Email address" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: '12px 16px', borderRadius: '8px', border: darkMode ? '1px solid #334155' : '1px solid #cbd5e1', backgroundColor: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#f8fafc' : 'inherit', fontSize: '15px', outline: 'none' }} />
                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                        <input type={showPassword ? "text" : "password"} placeholder="Password (min 6 characters)" aria-label="Password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} style={{ padding: '12px 16px', borderRadius: '8px', border: darkMode ? '1px solid #334155' : '1px solid #cbd5e1', backgroundColor: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#f8fafc' : 'inherit', fontSize: '15px', width: '100%', boxSizing: 'border-box', outline: 'none' }} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: darkMode ? '#94a3b8' : '#64748b', padding: 0 }}>
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    {!isLogin && (
                        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                            <input type={showPassword ? "text" : "password"} placeholder="Confirm Password" aria-label="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={6} style={{ padding: '12px 16px', borderRadius: '8px', border: darkMode ? '1px solid #334155' : '1px solid #cbd5e1', backgroundColor: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#f8fafc' : 'inherit', fontSize: '15px', width: '100%', boxSizing: 'border-box', outline: 'none' }} />
                        </div>
                    )}
                    <button type="submit" disabled={loading} style={{ padding: '14px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '16px', marginTop: '8px', transition: 'background-color 0.2s' }}>
                        {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
                    </button>
                </form>

                <button onClick={() => setIsLogin(!isLogin)} style={{ marginTop: '24px', background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontWeight: '500', width: '100%' }}>
                    {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
                </button>
                <button onClick={onClose} style={{ marginTop: '12px', background: 'none', border: 'none', color: darkMode ? '#94a3b8' : '#64748b', cursor: 'pointer', fontWeight: '500', width: '100%' }}>Cancel</button>
            </div>
        </div>
    );
};

export default AuthModal;
