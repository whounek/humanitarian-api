import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function WarehouseDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const role = useAuthStore((state) => state.role);
    const canManage = role === 'ADMIN' || role === 'COORDINATOR';

    const [warehouse, setWarehouse] = useState(null);
    const [inventory, setInventory] = useState([]);
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);

    const [resourceId, setResourceId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [expirationDate, setExpirationDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => { fetchData(); }, [id]);

    const fetchData = async () => {
        try {
            const [whRes, invRes, resRes] = await Promise.all([
                api.get(`/warehouses/${id}`),
                api.get(`/warehouses/${id}/inventory`),
                canManage ? api.get('/dictionaries/resources') : Promise.resolve({ data: [] })
            ]);
            setWarehouse(whRes.data);
            setInventory(invRes.data);
            if (canManage) setResources(resRes.data);
            setLoading(false);
        } catch (err) {
            showToast('Ошибка при загрузке данных склада.', 'error');
            setLoading(false);
        }
    };

    const handleAddInventory = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post(`/warehouses/${id}/inventory/${resourceId}`, {
                quantity: parseFloat(quantity),
                expirationDate: expirationDate || null
            });
            const invRes = await api.get(`/warehouses/${id}/inventory`);
            setInventory(invRes.data);
            setResourceId(''); setQuantity(''); setExpirationDate('');
            showToast('Ресурс успешно оприходован');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Не удалось оприходовать ресурс.';
            showToast(errorMsg, 'error');
        } finally { setIsSubmitting(false); }
    };

    const handleDeleteItem = (inventoryId) => {
        setConfirmModal({
            isOpen: true, title: 'Списание позиции', message: 'Вы уверены, что хотите полностью списать этот ресурс со склада?',
            onConfirm: async () => {
                setConfirmModal({ isOpen: false });
                try {
                    await api.delete(`/warehouses/inventory/${inventoryId}`);
                    setInventory(inventory.filter(item => item.id !== inventoryId));
                    showToast('Позиция списана');
                } catch (err) {
                    const errorMsg = err.response?.data?.message || 'Ошибка при списании ресурса.';
                    showToast(errorMsg, 'error');
                }
            }
        });
    };

    if (loading || !warehouse) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка деталей хаба...</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px' }}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <button onClick={() => navigate('/warehouses')} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: 'var(--primary-hover)', cursor: 'pointer', padding: 0, fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center' }}>
                    <span style={{ marginRight: '8px', fontSize: '18px' }}>←</span> Вернуться к складам
                </button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                    <div>
                        <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '28px', fontWeight: '800', lineHeight: '1.2' }}>{warehouse.name}</h2>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>📍 {warehouse.region}, {warehouse.address}</p>
                    </div>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 24px', borderRadius: '100px', fontSize: '15px', fontWeight: '800', color: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                        Общая вместимость: {warehouse.capacityM3} м³
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                        <div style={{ padding: '32px 32px 16px 32px' }}>
                            <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '20px', fontWeight: '800' }}>Остатки на складе (Инвентаризация)</h3>
                        </div>
                        {inventory.length > 0 ? (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead style={{ backgroundColor: '#fcfcfc' }}>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        <th style={{ padding: '16px 32px' }}>Ресурс</th>
                                        <th style={{ padding: '16px 32px' }}>Количество</th>
                                        <th style={{ padding: '16px 32px' }}>Годен до</th>
                                        {canManage && <th style={{ padding: '16px 32px', textAlign: 'right' }}>Действия</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {inventory.map(item => (
                                        <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '20px 32px', color: 'var(--text-main)', fontWeight: '800', fontSize: '15px' }}>{item.resource?.name}</td>
                                            <td style={{ padding: '20px 32px', color: 'var(--primary-color)', fontWeight: '800', fontSize: '16px' }}>{item.quantity} ед.</td>
                                            <td style={{ padding: '20px 32px', color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '600' }}>
                                                {item.expirationDate ? new Date(item.expirationDate).toLocaleDateString() : '—'}
                                            </td>
                                            {canManage && (
                                                <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                                                    <button onClick={() => handleDeleteItem(item.id)} style={{ background: 'var(--error-bg)', color: 'var(--error-text)', border: 'none', padding: '8px 16px', borderRadius: '100px', cursor: 'pointer', fontSize: '13px', fontWeight: '800' }}>Списать</button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '15px', fontWeight: '600' }}>Склад в данный момент пуст.</div>
                        )}
                    </div>
                </div>

                {canManage && (
                    <div style={{ flex: '1 1 300px', backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', position: 'sticky', top: '24px' }}>
                        <h3 style={{ margin: '0 0 24px 0', color: 'var(--text-main)', fontSize: '18px', fontWeight: '800' }}>Оприходовать ресурс</h3>
                        <form onSubmit={handleAddInventory} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Выберите ресурс</label>
                                <select value={resourceId} onChange={(e) => setResourceId(e.target.value)} required style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }}>
                                    <option value="" disabled>-- Справочник ресурсов --</option>
                                    {resources.map(res => <option key={res.id} value={res.id}>{res.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Количество (ед.)</label>
                                <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} required min="0.1" step="0.1" style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Срок годности (опционально)</label>
                                <input type="date" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} style={{ width: '100%', outline: 'none' }} />
                            </div>
                            <button type="submit" disabled={isSubmitting || !resourceId || !quantity} style={{ padding: '16px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginTop: '12px' }}>
                                {isSubmitting ? 'Добавление...' : 'Оприходовать партию'}
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {confirmModal.isOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>{confirmModal.title}</h3>
                        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.5' }}>{confirmModal.message}</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setConfirmModal({ isOpen: false })} style={{ padding: '10px 20px', background: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
                            <button onClick={confirmModal.onConfirm} style={{ padding: '10px 20px', background: 'var(--error-bg)', color: 'var(--error-text)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Списать</button>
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