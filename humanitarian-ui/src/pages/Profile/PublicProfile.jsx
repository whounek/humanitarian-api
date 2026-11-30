import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';

export default function PublicProfile() {
    const { username } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get(`/profiles/${username}`);
                setProfile(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError('Профиль волонтера не найден.');
                setLoading(false);
            }
        };
        fetchProfile();
    }, [username]);

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка данных...</div>;
    if (error) return <div style={{ padding: '32px', color: 'var(--error-text)', fontSize: '16px', fontWeight: '700' }}>{error}</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px' }}>
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--primary-hover)', cursor: 'pointer', padding: 0, marginBottom: '24px', fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center' }}>
                <span style={{ marginRight: '8px', fontSize: '18px' }}>←</span> Вернуться назад
            </button>

            <div style={{ backgroundColor: 'var(--surface-color)', padding: '48px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 8px 32px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

                <div style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '40px', boxShadow: '0 4px 16px rgba(74, 107, 48, 0.3)', marginBottom: '24px' }}>
                    {profile.username.charAt(0).toUpperCase()}
                </div>

                <h2 style={{ margin: '0 0 12px 0', fontSize: '32px', color: 'var(--text-main)', fontWeight: '800' }}>@{profile.username}</h2>

                <div style={{ display: 'inline-block', backgroundColor: 'var(--primary-light)', color: 'var(--primary-hover)', padding: '8px 24px', borderRadius: '100px', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '40px', letterSpacing: '0.5px' }}>
                    {profile.role}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', width: '100%', maxWidth: '800px' }}>
                    <div style={{ backgroundColor: 'var(--bg-color)', padding: '24px', borderRadius: 'var(--border-radius-md)' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '8px' }}>Очки</div>
                        <div style={{ fontSize: '36px', fontWeight: '800', color: '#fb8c00' }}>{profile.karmaScore}</div>
                    </div>
                    <div style={{ backgroundColor: 'var(--bg-color)', padding: '24px', borderRadius: 'var(--border-radius-md)' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '8px' }}>Успешные доставки</div>
                        <div style={{ fontSize: '36px', fontWeight: '800', color: 'var(--primary-color)' }}>{profile.successfulDeliveries}</div>
                    </div>
                    <div style={{ backgroundColor: 'var(--bg-color)', padding: '24px', borderRadius: 'var(--border-radius-md)' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700', marginBottom: '8px' }}>Создано заявок</div>
                        <div style={{ fontSize: '36px', fontWeight: '800', color: '#1976d2' }}>{profile.createdRequests}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}