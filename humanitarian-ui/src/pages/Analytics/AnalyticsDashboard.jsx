import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function AnalyticsDashboard() {
    const [stats, setStats] = useState(null);
    const [deficits, setDeficits] = useState([]);
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
    const [donFormData, setDonFormData] = useState({ resourceId: '', quantity: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const navigate = useNavigate();
    const role = useAuthStore((state) => state.role);

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, deficitsRes, resRes] = await Promise.all([
                api.get('/analytics/general'),
                api.get('/analytics/deficit'),
                api.get('/dictionaries/resources')
            ]);

            setStats(statsRes.data);
            setDeficits(deficitsRes.data);
            setResources(resRes.data);
            setLoading(false);
        } catch (err) {
            console.error("Ошибка API Аналитики:", err);
            showToast('Ошибка загрузки данных. Проверьте консоль.', 'error');
            setLoading(false);
        }
    };

    const handleDonationSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post(`/donations?resourceId=${donFormData.resourceId}&quantity=${donFormData.quantity}`, {});
            setIsDonationModalOpen(false);
            setDonFormData({ resourceId: '', quantity: '' });
            showToast('Ваше предложение помощи отправлено координаторам!');
        } catch (err) {
            showToast('Ошибка при отправке предложения.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка сводки...</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px' }}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px' }}>
                <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '26px', fontWeight: '800' }}>Сводная статистика</h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Аналитика платформы и отслеживание дефицита в реальном времени.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '32px' }}>

                <div
                    onClick={() => navigate('/requests', { state: { filter: 'all' } })}
                    style={{ backgroundColor: 'var(--surface-color)', padding: '24px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s', position: 'relative' }}
                    onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                    onMouseOut={e => e.currentTarget.style.borderColor = 'transparent'}
                >
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Всего заявок</div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-main)' }}>{stats?.totalRequests || 0}</div>
                    <div style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--text-secondary)', fontSize: '20px' }}>→</div>
                </div>

                <div
                    onClick={() => navigate('/requests', { state: { filter: 'active' } })}
                    style={{ backgroundColor: 'var(--surface-color)', padding: '24px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s', position: 'relative' }}
                    onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                    onMouseOut={e => e.currentTarget.style.borderColor = 'transparent'}
                >
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Активные</div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: '#345b8b' }}>{stats?.activeRequests || 0}</div>
                    <div style={{ position: 'absolute', top: '24px', right: '24px', color: '#345b8b', fontSize: '20px' }}>→</div>
                </div>

                <div
                    onClick={() => navigate('/requests', { state: { filter: 'delivered' } })}
                    style={{ backgroundColor: 'var(--surface-color)', padding: '24px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s', position: 'relative' }}
                    onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                    onMouseOut={e => e.currentTarget.style.borderColor = 'transparent'}
                >
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Доставлено</div>
                    <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--primary-color)' }}>{stats?.completedRequests || 0}</div>
                    <div style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--primary-color)', fontSize: '20px' }}>→</div>
                </div>

                {(role === 'ADMIN' || role === 'COORDINATOR') && (
                    <div
                        onClick={role === 'ADMIN' ? () => navigate('/admin') : undefined}
                        style={{
                            backgroundColor: 'var(--surface-color)', padding: '24px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                            cursor: role === 'ADMIN' ? 'pointer' : 'default',
                            border: '2px solid transparent', transition: 'all 0.2s', position: 'relative'
                        }}
                        onMouseOver={e => { if (role === 'ADMIN') e.currentTarget.style.borderColor = 'var(--primary-light)' }}
                        onMouseOut={e => { if (role === 'ADMIN') e.currentTarget.style.borderColor = 'transparent' }}
                    >
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Водители</div>
                        <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-main)' }}>{stats?.registeredDrivers || 0}</div>

                        {role === 'ADMIN' && (
                            <div style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--text-main)', fontSize: '20px' }}>→</div>
                        )}
                    </div>
                )}
            </div>

            <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                <div style={{ padding: '24px 32px 16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '16px' }}>
                    <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>Ситуация с запасами (Дефицит)</h3>
                    <button
                        onClick={() => setIsDonationModalOpen(true)}
                        style={{ backgroundColor: '#345b8b', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '13px', boxShadow: '0 4px 12px rgba(52, 91, 139, 0.2)', transition: 'background-color 0.2s' }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#2c4d76'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#345b8b'}
                    >
                        + ПРЕДЛОЖИТЬ ПОМОЩЬ
                    </button>
                </div>

                {deficits.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ backgroundColor: '#fcfcfc' }}>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <th style={{ padding: '16px 32px' }}>Ресурс</th>
                                <th style={{ padding: '16px 32px', textAlign: 'center' }}>Требуется (по заявкам)</th>
                                <th style={{ padding: '16px 32px', textAlign: 'center' }}>В наличии (на складах)</th>
                                <th style={{ padding: '16px 32px', textAlign: 'right' }}>Нехватка</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deficits.map((item, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '20px 32px', color: 'var(--text-main)', fontWeight: '800', fontSize: '14px' }}>{item.resourceName}</td>
                                    <td style={{ padding: '20px 32px', textAlign: 'center', fontWeight: '700', color: 'var(--text-secondary)' }}>{item.requiredQuantity}</td>
                                    <td style={{ padding: '20px 32px', textAlign: 'center', fontWeight: '700', color: 'var(--text-secondary)' }}>{item.availableQuantity}</td>
                                    <td style={{ padding: '20px 32px', textAlign: 'right', color: 'var(--error-text)', fontWeight: '800', fontSize: '16px' }}>-{item.deficitQuantity} ед.</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--primary-hover)', fontSize: '15px', fontWeight: '700' }}>
                        Дефицита нет. Запасов на складах достаточно для всех открытых заявок!
                    </div>
                )}
            </div>

            {isDonationModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '400px', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}>
                        <h2 style={{ margin: '0 0 16px 0', color: 'var(--text-main)', fontSize: '24px', fontWeight: '800' }}>Предложить помощь</h2>
                        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)', fontSize: '15px' }}>Координатор свяжется с вами, чтобы принять ресурсы на склад платформы.</p>
                        <form onSubmit={handleDonationSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <select value={donFormData.resourceId} onChange={e => setDonFormData({...donFormData, resourceId: e.target.value})} required style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }}>
                                <option value="" disabled>Что вы хотите пожертвовать?</option>
                                {resources.map(res => <option key={res.id} value={res.id}>{res.name}</option>)}
                            </select>
                            <input type="number" value={donFormData.quantity} onChange={e => setDonFormData({...donFormData, quantity: e.target.value})} required min="0.1" step="0.1" placeholder="Количество (ед.)" style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                                <button type="button" onClick={() => setIsDonationModalOpen(false)} style={{ padding: '14px 24px', backgroundColor: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
                                <button type="submit" disabled={isSubmitting} style={{ padding: '14px 24px', backgroundColor: '#345b8b', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отправить</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div style={{ position: 'fixed', bottom: toast.show ? '32px' : '-100px', left: '50%', transform: 'translateX(-50%)', backgroundColor: toast.type === 'error' ? 'var(--error-bg)' : 'var(--text-main)', color: toast.type === 'error' ? 'var(--error-text)' : '#fff', padding: '12px 24px', borderRadius: '100px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', transition: 'bottom 0.4s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 2000, display: 'flex', alignItems: 'center', fontSize: '14px', fontWeight: '700' }}>
                <span style={{ marginRight: '10px', fontSize: '18px' }}>{toast.type === 'error' ? '⚠️' : '✅'}</span>
                {toast.message}
            </div>

        </div>
    );
}