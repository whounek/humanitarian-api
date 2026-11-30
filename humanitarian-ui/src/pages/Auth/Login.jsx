import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../api/axios';

export default function Login() {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const login = useAuthStore((state) => state.login);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await api.post('/auth/login', {
                username: credentials.username,
                password: credentials.password
            });

            const token = response.data.token || response.data;
            login(token);
            navigate('/analytics');
        } catch (err) {
            console.error("Login error:", err);
            const serverMessage = err.response?.data?.message || 'Неверный логин или пароль';
            setError(serverMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundColor: 'var(--bg-color)', padding: '20px' }}>

            <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'center' }}>
                <img src="/logo.png" alt="Логотип" style={{ height: '80px', objectFit: 'contain' }} />
            </div>

            <div style={{ backgroundColor: 'var(--surface-color)', padding: '48px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '440px', boxShadow: '0 8px 32px rgba(0,0,0,0.04)' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', color: 'var(--text-main)', fontWeight: '800' }}>Вход в систему</h1>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Единая платформа гражданской взаимопомощи</p>
                </div>

                {error && (
                    <div style={{ backgroundColor: 'var(--error-bg)', color: 'var(--error-text)', padding: '12px 16px', borderRadius: '12px', marginBottom: '24px', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Логин</label>
                        <input
                            type="text"
                            name="username"
                            value={credentials.username}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none', fontSize: '15px' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Пароль</label>
                        <input
                            type="password"
                            name="password"
                            value={credentials.password}
                            onChange={handleChange}
                            required
                            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none', fontSize: '15px' }}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        style={{ width: '100%', padding: '16px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '15px', marginTop: '8px', transition: 'background-color 0.2s' }}
                    >
                        {isLoading ? 'Загрузка...' : 'Войти в аккаунт'}
                    </button>
                </form>

                <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    Новый сотрудник? <Link to="/register" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '800' }}>Зарегистрироваться</Link>
                </div>
            </div>
        </div>
    );
}