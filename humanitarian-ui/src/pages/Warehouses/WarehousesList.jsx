import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function WarehousesList() {
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const role = useAuthStore((state) => state.role);
    const canManage = role === 'ADMIN' || role === 'COORDINATOR';

    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        region: '',
        address: '',
        capacityM3: ''
    });

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const fetchWarehouses = async () => {
        try {
            const response = await api.get('/warehouses');
            setWarehouses(response.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            showToast('Не удалось загрузить список складов.', 'error');
            setLoading(false);
        }
    };

    const filteredWarehouses = useMemo(() => {
        if (!searchQuery) return warehouses;
        const q = searchQuery.toLowerCase();
        return warehouses.filter(w =>
            (w.name && w.name.toLowerCase().includes(q)) ||
            (w.region && w.region.toLowerCase().includes(q))
        );
    }, [warehouses, searchQuery]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/warehouses', {
                name: formData.name.trim(),
                region: formData.region.trim(),
                address: formData.address.trim(),
                capacityM3: parseFloat(formData.capacityM3)
            });
            setIsModalOpen(false);
            setFormData({ name: '', region: '', address: '', capacityM3: '' });
            showToast('Новый склад успешно зарегистрирован');
            fetchWarehouses();
        } catch (err) {
            console.error(err);
            showToast('Ошибка при создании склада.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteWarehouse = (e, id) => {
        e.stopPropagation();
        setConfirmModal({
            isOpen: true,
            title: 'Удаление склада',
            message: 'Вы уверены, что хотите безвозвратно удалить этот логистический хаб?',
            onConfirm: async () => {
                setConfirmModal({ isOpen: false });
                try {
                    await api.delete(`/warehouses/${id}`);
                    showToast('Склад успешно удален');
                    fetchWarehouses();
                } catch (err) { showToast('Ошибка при удалении.', 'error'); }
            }
        });
    };

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка складов...</div>;

    return (
        <div style={{ position: 'relative', height: '100%', maxWidth: '1200px'}}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '26px', fontWeight: '800' }}>Инфраструктура хабов</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Логистические узлы и распределительные центры.</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <input
                        type="text"
                        placeholder="Поиск хаба..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ padding: '12px 20px', borderRadius: '100px', border: 'none', outline: 'none', fontSize: '14px', width: '250px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                    />
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 24px', borderRadius: '100px', fontSize: '15px', fontWeight: '800', color: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                        {filteredWarehouses.length} объектов
                    </div>
                    {canManage && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            style={{
                                backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', padding: '12px 24px',
                                borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px',
                                boxShadow: '0 4px 12px rgba(74, 107, 48, 0.2)', transition: 'background-color 0.2s'
                            }}
                            onMouseOver={(e) => e.target.style.backgroundColor = 'var(--primary-hover)'}
                            onMouseOut={(e) => e.target.style.backgroundColor = 'var(--primary-color)'}
                        >
                            + РЕГИСТРАЦИЯ СКЛАДА
                        </button>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
                {filteredWarehouses.map((wh) => (
                    <div
                        key={wh.id}
                        onClick={() => navigate(`/warehouses/${wh.id}`)}
                        style={{
                            backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', padding: '28px',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.03)', border: '2px solid transparent',
                            cursor: 'pointer', display: 'flex', flexDirection: 'column', position: 'relative', transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
                    >
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800', paddingRight: '40px' }}>{wh.name}</h3>
                        <p style={{ margin: '0 0 20px 0', color: 'var(--text-secondary)', fontSize: '14px', flexGrow: 1, lineHeight: '1.6' }}>
                            📍 {wh.region}, {wh.address}
                        </p>

                        <div style={{ alignSelf: 'flex-start', backgroundColor: 'var(--bg-color)', padding: '10px 16px', borderRadius: '100px', color: 'var(--text-main)', fontWeight: '700', fontSize: '13px', border: '1px solid var(--border-color)' }}>
                            Объем: <span style={{ color: 'var(--primary-color)', fontWeight: '800' }}>{wh.capacityM3} м³</span>
                        </div>
                    </div>
                ))}

                {filteredWarehouses.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-secondary)', fontSize: '16px', fontWeight: '600' }}>
                        В системе пока нет зарегистрированных складов, соответствующих поиску.
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)'
                }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '480px', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}>
                        <h2 style={{ margin: '0 0 24px 0', color: 'var(--text-main)', fontSize: '24px', fontWeight: '800' }}>Регистрация хаба</h2>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Название склада</label>
                                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Регион</label>
                                <input type="text" name="region" value={formData.region} onChange={handleInputChange} required style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Точный адрес</label>
                                <input type="text" name="address" value={formData.address} onChange={handleInputChange} required style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Вместимость (м³)</label>
                                <input type="number" name="capacityM3" value={formData.capacityM3} onChange={handleInputChange} required min="1" step="0.1" style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '14px 24px', backgroundColor: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
                                <button type="submit" disabled={isSubmitting} style={{ padding: '14px 24px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>{isSubmitting ? 'Сохранение...' : 'Зарегистрировать'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {confirmModal.isOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '400px', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}>
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>{confirmModal.title}</h3>
                        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.5' }}>{confirmModal.message}</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setConfirmModal({ isOpen: false })} style={{ padding: '10px 20px', background: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
                            <button onClick={confirmModal.onConfirm} style={{ padding: '10px 20px', background: 'var(--error-bg)', color: 'var(--error-text)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Удалить</button>
                        </div>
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