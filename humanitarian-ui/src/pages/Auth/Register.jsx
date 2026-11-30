import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../api/axios';

export default function Register() {
    const [formData, setFormData] = useState({ username: '', password: '', fullName: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {
            await api.post('/auth/register', formData);
            setSuccess('Регистрация прошла успешно! Перенаправление...');
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Ошибка регистрации. Возможно, логин уже занят.');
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
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', color: 'var(--text-main)', fontWeight: '800' }}>Создание аккаунта</h1>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Присоединяйтесь к платформе волонтеров</p>
                </div>

                {error && (
                    <div style={{ backgroundColor: 'var(--error-bg)', color: 'var(--error-text)', padding: '12px 16px', borderRadius: '12px', marginBottom: '24px', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-hover)', padding: '12px 16px', borderRadius: '12px', marginBottom: '24px', fontSize: '14px', fontWeight: '700', textAlign: 'center' }}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>ФИО (Полное имя)</label>
                        <input
                            type="text" name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="Иванов Иван"
                            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none', fontSize: '15px' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Желаемый логин</label>
                        <input
                            type="text" name="username" value={formData.username} onChange={handleChange} required placeholder="ivan_logist"
                            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none', fontSize: '15px' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Пароль</label>
                        <input
                            type="password" name="password" value={formData.password} onChange={handleChange} required minLength="6" placeholder="Минимум 6 символов"
                            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none', fontSize: '15px' }}
                        />
                    </div>
                    <button
                        type="submit" disabled={isLoading || success}
                        style={{ width: '100%', padding: '16px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '15px', marginTop: '8px', transition: 'background-color 0.2s' }}
                    >
                        {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </button>
                </form>

                <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    Уже есть аккаунт? <Link to="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '800' }}>Вернуться к авторизации</Link>
                </div>
            </div>
        </div>
    );
}