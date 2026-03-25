import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { loginUser, registerUser } from '../store/authSlice';

const AuthModal = ({ onClose }) => {
    const dispatch = useDispatch();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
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
                onClose(); // Close modal on successful login
            } else {
                // Registration successful, show message and switch to login tab
                setSuccessMsg(resultAction.payload);
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setIsLogin(true);
            }
        } else {
            setError(resultAction.payload || 'Authentication failed');
        }
        setLoading(false);
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', width: '320px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                <h2 style={{ marginTop: 0 }}>{isLogin ? 'Login' : 'Register'}</h2>
                {error && <p style={{ color: 'red', fontSize: '14px', marginBottom: '10px' }}>{error}</p>}
                {successMsg && <p style={{ color: 'green', fontSize: '14px', marginBottom: '10px' }}>{successMsg}</p>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                        <input type={showPassword ? "text" : "password"} placeholder="Password (min 6 characters)" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', width: '100%', boxSizing: 'border-box' }} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', color: '#666', padding: 0 }}>
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    {!isLogin && (
                        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                            <input type={showPassword ? "text" : "password"} placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={6} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', width: '100%', boxSizing: 'border-box' }} />
                        </div>
                    )}
                    <button type="submit" disabled={loading} style={{ padding: '12px', backgroundColor: '#0066cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                        {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
                    </button>
                </form>

                <button onClick={() => setIsLogin(!isLogin)} style={{ marginTop: '16px', background: 'none', border: 'none', color: '#0066cc', cursor: 'pointer', textDecoration: 'underline', width: '100%' }}>
                    {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
                </button>
                <button onClick={onClose} style={{ marginTop: '8px', background: 'none', border: 'none', color: '#666', cursor: 'pointer', width: '100%' }}>Cancel</button>
            </div>
        </div>
    );
};

export default AuthModal;