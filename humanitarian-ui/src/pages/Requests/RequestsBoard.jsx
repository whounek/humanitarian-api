import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function RequestsBoard() {
    const [requests, setRequests] = useState([]);
    const [donations, setDonations] = useState([]);
    const [resources, setResources] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();

    const role = useAuthStore((state) => state.role);
    const isAdmin = role === 'ADMIN' || role === 'COORDINATOR';

    const [activeTab, setActiveTab] = useState('requests');
    const [statusFilter, setStatusFilter] = useState(location.state?.filter || 'active');
    const [donationFilter, setDonationFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [reqFormData, setReqFormData] = useState({ region: '', description: '', affectedPeople: '', durationDays: '' });

    const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
    const [donFormData, setDonFormData] = useState({ resourceId: '', quantity: '' });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            const [reqRes, donRes, resRes] = await Promise.all([
                api.get('/requests'),
                api.get('/donations'),
                api.get('/dictionaries/resources')
            ]);
            setRequests(reqRes.data);
            setDonations(donRes.data);
            setResources(resRes.data);

            if (isAdmin) {
                const whRes = await api.get('/warehouses');
                setWarehouses(whRes.data);
            }
            setLoading(false);
        } catch (err) {
            showToast('Ошибка загрузки данных', 'error');
            setLoading(false);
        }
    };

    const filteredRequests = useMemo(() => {
        let result = [...requests];
        if (statusFilter === 'active') result = result.filter(r => !r.status?.name?.toLowerCase().includes('доставлен'));
        else if (statusFilter === 'delivered') result = result.filter(r => r.status?.name?.toLowerCase().includes('доставлен'));

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(r => (r.region && r.region.toLowerCase().includes(q)) || (r.description && r.description.toLowerCase().includes(q)));
        }
        return result.sort((a, b) => a.id - b.id);
    }, [requests, searchQuery, statusFilter]);

    const filteredDonations = useMemo(() => {
        let result = [...donations];

        if (donationFilter === 'pending') result = result.filter(d => d.status?.id !== 5 && !d.status?.name?.toLowerCase().includes('доставлен'));
        else if (donationFilter === 'accepted') result = result.filter(d => d.status?.id === 5 || d.status?.name?.toLowerCase().includes('доставлен'));

        return result.sort((a, b) => {
            const aIsAccepted = (a.status?.id === 5 || a.status?.name?.toLowerCase().includes('доставлен')) ? 1 : 0;
            const bIsAccepted = (b.status?.id === 5 || b.status?.name?.toLowerCase().includes('доставлен')) ? 1 : 0;

            if (aIsAccepted !== bIsAccepted) {
                return aIsAccepted - bIsAccepted;
            }
            return b.id - a.id;
        });
    }, [donations, donationFilter]);

    const handleRequestSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/requests', {
                region: reqFormData.region.trim(), description: reqFormData.description.trim(),
                affectedPeople: parseInt(reqFormData.affectedPeople, 10), durationDays: parseInt(reqFormData.durationDays, 10)
            });
            setIsRequestModalOpen(false);
            setReqFormData({ region: '', description: '', affectedPeople: '', durationDays: '' });
            showToast('Заявка успешно опубликована!');
            fetchAllData();
        } catch (err) { showToast('Ошибка при создании заявки.', 'error'); }
        finally { setIsSubmitting(false); }
    };

    const handleDonationSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post(`/donations?resourceId=${donFormData.resourceId}&quantity=${donFormData.quantity}`);
            setIsDonationModalOpen(false);
            setDonFormData({ resourceId: '', quantity: '' });
            showToast('Ваше предложение помощи отправлено координаторам!');
            fetchAllData();
        } catch (err) { showToast('Ошибка при отправке предложения.', 'error'); }
        finally { setIsSubmitting(false); }
    };

    const handleAcceptDonation = async (donationId, warehouseId) => {
        if (!warehouseId) { showToast('Укажите склад для приемки', 'error'); return; }
        setIsSubmitting(true);
        try {
            await api.post(`/donations/${donationId}/accept?warehouseId=${warehouseId}`);
            showToast('Груз успешно принят на склад и добавлен к остаткам!');
            fetchAllData();
        } catch (err) { showToast('Ошибка при приемке на склад', 'error'); }
        finally { setIsSubmitting(false); }
    };

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка доски...</div>;

    return (
        <div style={{ position: 'relative', height: '100%', maxWidth: '1200px'}}>

            {isAdmin && (
                <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                    <button
                        onClick={() => setActiveTab('requests')}
                        style={{ padding: '14px 28px', borderRadius: '100px', fontWeight: '800', border: 'none', cursor: 'pointer', fontSize: '15px', transition: '0.2s', backgroundColor: activeTab === 'requests' ? 'var(--primary-color)' : 'var(--surface-color)', color: activeTab === 'requests' ? 'white' : 'var(--text-secondary)', boxShadow: activeTab === 'requests' ? '0 4px 12px rgba(74, 107, 48, 0.2)' : '0 2px 8px rgba(0,0,0,0.02)' }}
                    >
                        Нужды платформы
                    </button>
                    <button
                        onClick={() => setActiveTab('donations')}
                        style={{ padding: '14px 28px', borderRadius: '100px', fontWeight: '800', border: 'none', cursor: 'pointer', fontSize: '15px', transition: '0.2s', backgroundColor: activeTab === 'donations' ? '#345b8b' : 'var(--surface-color)', color: activeTab === 'donations' ? 'white' : 'var(--text-secondary)', boxShadow: activeTab === 'donations' ? '0 4px 12px rgba(52, 91, 139, 0.2)' : '0 2px 8px rgba(0,0,0,0.02)' }}
                    >
                        Предложения помощи
                    </button>
                </div>
            )}

            <div style={{ backgroundColor: activeTab === 'requests' ? 'var(--primary-light)' : '#f0f4f8', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h2 style={{ margin: '0 0 8px 0', color: activeTab === 'requests' ? 'var(--text-main)' : '#345b8b', fontSize: '26px', fontWeight: '800' }}>
                        {activeTab === 'requests' ? 'Доска нужд' : 'Предложения от волонтеров'}
                    </h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>
                        {activeTab === 'requests' ? 'Актуальные инциденты и списки необходимых ресурсов.' : 'Готовые к передаче ресурсы, ожидающие приемки на склад.'}
                    </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>

                    {activeTab === 'requests' && (
                        <>
                            <div style={{ display: 'flex', gap: '4px', backgroundColor: '#fff', padding: '6px', borderRadius: '100px' }}>
                                <button onClick={() => setStatusFilter('all')} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '13px', backgroundColor: statusFilter === 'all' ? 'var(--primary-color)' : 'transparent', color: statusFilter === 'all' ? 'white' : 'var(--text-secondary)'}}>Все</button>
                                <button onClick={() => setStatusFilter('active')} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '13px', backgroundColor: statusFilter === 'active' ? 'var(--primary-color)' : 'transparent', color: statusFilter === 'active' ? 'white' : 'var(--text-secondary)'}}>Активные</button>
                                <button onClick={() => setStatusFilter('delivered')} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '13px', backgroundColor: statusFilter === 'delivered' ? 'var(--primary-color)' : 'transparent', color: statusFilter === 'delivered' ? 'white' : 'var(--text-secondary)'}}>Доставлено</button>
                            </div>
                            <input type="text" placeholder="Поиск нужд..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ padding: '14px 20px', borderRadius: '100px', border: 'none', outline: 'none', fontSize: '14px', width: '200px' }} />
                        </>
                    )}

                    {activeTab === 'donations' && isAdmin && (
                        <div style={{ display: 'flex', gap: '4px', backgroundColor: '#fff', padding: '6px', borderRadius: '100px' }}>
                            <button onClick={() => setDonationFilter('all')} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '13px', backgroundColor: donationFilter === 'all' ? '#345b8b' : 'transparent', color: donationFilter === 'all' ? 'white' : 'var(--text-secondary)'}}>Все</button>
                            <button onClick={() => setDonationFilter('pending')} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '13px', backgroundColor: donationFilter === 'pending' ? '#345b8b' : 'transparent', color: donationFilter === 'pending' ? 'white' : 'var(--text-secondary)'}}>Ожидают</button>
                            <button onClick={() => setDonationFilter('accepted')} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: '800', fontSize: '13px', backgroundColor: donationFilter === 'accepted' ? '#345b8b' : 'transparent', color: donationFilter === 'accepted' ? 'white' : 'var(--text-secondary)'}}>Принято</button>
                        </div>
                    )}

                    <button
                        onClick={() => activeTab === 'requests' ? setIsRequestModalOpen(true) : setIsDonationModalOpen(true)}
                        style={{ backgroundColor: activeTab === 'requests' ? '#4a6b30' : '#345b8b', color: 'white', border: 'none', padding: '14px 24px', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', boxShadow: '0 4px 12px rgba(0,0,0, 0.15)' }}
                    >
                        {activeTab === 'requests' ? '+ СОЗДАТЬ ЗАЯВКУ' : '+ ПРЕДЛОЖИТЬ РЕСУРС'}
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>

                {activeTab === 'requests' && filteredRequests.map((req) => (
                    <div key={req.id} onClick={() => navigate(`/requests/${req.id}`)} style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', border: '2px solid transparent', display: 'flex', flexDirection: 'column', cursor: 'pointer', transition: 'all 0.2s ease', opacity: req.status?.name?.toLowerCase().includes('доставлен') ? 0.7 : 1 }} onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary-light)'} onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700' }}>Заявка #{req.id}</span>
                            <span style={{ fontSize: '12px', backgroundColor: req.status?.name?.toLowerCase().includes('доставлен') ? '#e8f5e9' : 'var(--primary-light)', color: req.status?.name?.toLowerCase().includes('доставлен') ? '#2e7d32' : 'var(--primary-hover)', padding: '6px 12px', borderRadius: '100px', fontWeight: '800' }}>{req.status?.name || 'Открыта'}</span>
                        </div>
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>{req.region}</h3>
                        <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6', flexGrow: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{req.description}</p>
                        <div style={{ backgroundColor: 'var(--bg-color)', borderRadius: '12px', padding: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-main)' }}>
                            <div style={{ textAlign: 'center' }}><span style={{ display: 'block', fontWeight: '800', fontSize: '16px' }}>{req.affectedPeople}</span><span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700' }}>Людей</span></div>
                            <div style={{ textAlign: 'center' }}><span style={{ display: 'block', fontWeight: '800', fontSize: '16px' }}>{req.durationDays} дн.</span><span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700' }}>Срок</span></div>
                            <div style={{ textAlign: 'center' }}><span style={{ display: 'block', fontWeight: '800', fontSize: '16px' }}>{req.items?.length || 0}</span><span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700' }}>Позиций</span></div>
                        </div>
                    </div>
                ))}

                {activeTab === 'donations' && isAdmin && filteredDonations.map((don) => (
                    <div key={don.id} style={{ backgroundColor: 'var(--surface-color)', padding: '24px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)', opacity: don.status?.id === 5 ? 0.7 : 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <span style={{ fontWeight: '700', color: 'var(--text-secondary)', fontSize: '13px' }}>Предложение #{don.id}</span>
                            <span style={{ fontSize: '12px', backgroundColor: '#e3ecf5', color: '#345b8b', padding: '6px 12px', borderRadius: '100px', fontWeight: '800' }}>
                                {don.status?.name}
                            </span>
                        </div>
                        <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '20px', fontWeight: '800' }}>{don.resource?.name}</h3>
                        <p style={{ margin: '0 0 16px 0', color: '#345b8b', fontWeight: '800', fontSize: '22px' }}>{don.quantity} ед.</p>

                        <div style={{ backgroundColor: 'var(--bg-color)', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>От кого:</div>
                            <div
                                onClick={() => navigate(`/user/${don.author?.username}`)}
                                style={{ fontWeight: '800', color: 'var(--text-main)', fontSize: '14px', cursor: 'pointer', display: 'inline-block', borderBottom: '1px dashed var(--text-secondary)' }}
                                title="Перейти в профиль"
                            >
                                {don.author?.fullName || don.author?.username}
                            </div>
                        </div>

                        {don.status?.id !== 5 && (
                            <div style={{ borderTop: '2px solid var(--border-color)', paddingTop: '16px' }}>
                                <select id={`wh-${don.id}`} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #8ba8c9', marginBottom: '8px', backgroundColor: '#fff', outline: 'none' }}>
                                    <option value="" disabled selected>Выберите склад приемки...</option>
                                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                </select>
                                <button onClick={() => handleAcceptDonation(don.id, document.getElementById(`wh-${don.id}`).value)} disabled={isSubmitting} style={{ width: '100%', padding: '12px', backgroundColor: '#345b8b', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer' }}>
                                    Принять на баланс склада
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {isRequestModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '560px', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}>
                        <h2 style={{ margin: '0 0 24px 0', color: 'var(--text-main)', fontSize: '24px', fontWeight: '800' }}>Новая заявка на помощь</h2>
                        <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <input type="text" value={reqFormData.region} onChange={e => setReqFormData({...reqFormData, region: e.target.value})} required placeholder="Регион / Точный адрес" style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                            <textarea value={reqFormData.description} onChange={e => setReqFormData({...reqFormData, description: e.target.value})} required rows="4" placeholder="Опишите ситуацию..." style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', resize: 'vertical' }} />
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <input type="number" value={reqFormData.affectedPeople} onChange={e => setReqFormData({...reqFormData, affectedPeople: e.target.value})} required min="1" placeholder="Пострадавших (чел)" style={{ flex: 1, padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                                <input type="number" value={reqFormData.durationDays} onChange={e => setReqFormData({...reqFormData, durationDays: e.target.value})} required min="1" placeholder="Срок поддержки (дней)" style={{ flex: 1, padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                                <button type="button" onClick={() => setIsRequestModalOpen(false)} style={{ padding: '14px 24px', backgroundColor: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
                                <button type="submit" disabled={isSubmitting} style={{ padding: '14px 24px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Опубликовать</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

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