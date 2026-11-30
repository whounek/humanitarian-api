import { useState, useEffect } from 'react';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function UserProfile() {
    const username = useAuthStore((state) => state.username);
    const role = useAuthStore((state) => state.role);

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const [infoData, setInfoData] = useState({ fullName: '' });
    const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '' });

    const [isInfoSubmitting, setIsInfoSubmitting] = useState(false);
    const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => {
        fetchProfile();
    }, [username]);

    const fetchProfile = async () => {
        try {
            const response = await api.get(`/profiles/${username}`);
            setProfile(response.data);
            setInfoData({ fullName: response.data.fullName || '' });
            setLoading(false);
        } catch (err) {
            showToast('Ошибка загрузки профиля', 'error');
            setLoading(false);
        }
    };

    const handleInfoSubmit = async (e) => {
        e.preventDefault();
        setIsInfoSubmitting(true);
        try {
            await api.put('/profiles/me/info', infoData);
            showToast('Личные данные успешно обновлены');
            fetchProfile();
        } catch (err) {
            showToast('Не удалось обновить данные', 'error');
        } finally {
            setIsInfoSubmitting(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setIsPasswordSubmitting(true);
        try {
            await api.put('/profiles/me/password', passwordData);
            showToast('Пароль успешно изменен');
            setPasswordData({ oldPassword: '', newPassword: '' });
        } catch (err) {
            showToast('Ошибка изменения пароля', 'error');
        } finally {
            setIsPasswordSubmitting(false);
        }
    };

    if (loading || !profile) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка профиля...</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px' }}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '32px', boxShadow: '0 4px 12px rgba(74, 107, 48, 0.3)' }}>
                        {username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '28px', fontWeight: '800' }}>{profile.fullName || username}</h2>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: '600' }}>@{username}</span>
                            <span style={{ backgroundColor: 'var(--surface-color)', color: 'var(--primary-color)', padding: '4px 12px', borderRadius: '100px', fontSize: '12px', fontWeight: '800' }}>{role}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', textAlign: 'center' }}>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Очки</div>
                    <div style={{ fontSize: '40px', fontWeight: '800', color: '#fb8c00', marginBottom: '8px' }}>{profile.karmaPoints || profile.karmaScore || 0}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Репутация на платформе</div>
                </div>

                <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', textAlign: 'center' }}>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Доставки</div>
                    <div style={{ fontSize: '40px', fontWeight: '800', color: 'var(--primary-color)', marginBottom: '8px' }}>{profile.completedDeliveries || profile.successfulDeliveries || 0}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Успешных рейсов</div>
                </div>

                <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', textAlign: 'center' }}>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>Заявки</div>
                    <div style={{ fontSize: '40px', fontWeight: '800', color: '#1976d2', marginBottom: '8px' }}>{profile.createdRequests || 0}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Создано просьб о помощи</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
                <div style={{ backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                    <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>Учетные данные</h3>
                    <form onSubmit={handleInfoSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>ФИО (Полное имя)</label>
                            <input
                                type="text"
                                value={infoData.fullName}
                                onChange={(e) => setInfoData({ fullName: e.target.value })}
                                required
                                placeholder="Иванов Иван Иванович"
                                style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }}
                            />
                        </div>
                        <button type="submit" disabled={isInfoSubmitting} style={{ width: '100%', padding: '14px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginTop: '8px' }}>
                            {isInfoSubmitting ? 'Сохранение...' : 'Обновить профиль'}
                        </button>
                    </form>
                </div>

                <div style={{ backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                    <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>Безопасность</h3>
                    <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <input
                            type="password"
                            placeholder="Текущий пароль"
                            value={passwordData.oldPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                            required
                            style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }}
                        />
                        <input
                            type="password"
                            placeholder="Новый пароль"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                            required
                            minLength="6"
                            style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }}
                        />
                        <button type="submit" disabled={isPasswordSubmitting} style={{ width: '100%', padding: '14px', backgroundColor: 'var(--text-main)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginTop: '8px' }}>
                            {isPasswordSubmitting ? 'Изменение...' : 'Изменить пароль'}
                        </button>
                    </form>
                </div>
            </div>

            <div style={{ position: 'fixed', bottom: toast.show ? '32px' : '-100px', left: '50%', transform: 'translateX(-50%)', backgroundColor: toast.type === 'error' ? 'var(--error-bg)' : 'var(--text-main)', color: toast.type === 'error' ? 'var(--error-text)' : '#fff', padding: '12px 24px', borderRadius: '100px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', transition: 'bottom 0.4s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 2000, display: 'flex', alignItems: 'center', fontSize: '14px', fontWeight: '700' }}>
                <span style={{ marginRight: '10px', fontSize: '18px' }}>{toast.type === 'error' ? '⚠️' : '✅'}</span>
                {toast.message}
            </div>
        </div>
    );
}