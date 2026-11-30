import { useState, useEffect } from 'react';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function Dictionaries() {
    const [resources, setResources] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [loading, setLoading] = useState(true);

    const role = useAuthStore((state) => state.role);
    const canManage = role === 'ADMIN' || role === 'COORDINATOR';

    const [formData, setFormData] = useState({ systemCode: '', name: '', weightKg: '', volumeM3: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => { fetchDictionaries(); }, []);

    const fetchDictionaries = async () => {
        try {
            const [resourcesRes, statusesRes] = await Promise.all([api.get('/dictionaries/resources'), api.get('/dictionaries/statuses')]);
            setResources(resourcesRes.data);
            setStatuses(statusesRes.data);
            setLoading(false);
        } catch (err) {
            showToast('Не удалось загрузить справочники', 'error');
            setLoading(false);
        }
    };

    const handleInputChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/dictionaries/resources', {
                systemCode: formData.systemCode.trim().toUpperCase(), name: formData.name.trim(),
                weightKg: parseFloat(formData.weightKg), volumeM3: parseFloat(formData.volumeM3)
            });
            setFormData({ systemCode: '', name: '', weightKg: '', volumeM3: '' });
            showToast('Ресурс успешно добавлен в базу');
            fetchDictionaries();
        } catch (err) {
            showToast('Ошибка при добавлении ресурса.', 'error');
        } finally { setIsSubmitting(false); }
    };

    const confirmDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Списание номенклатуры',
            message: 'Вы уверены, что хотите навсегда удалить этот ресурс из системного справочника? Это также уберет его со всех складов.',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
                try {
                    await api.delete(`/dictionaries/resources/${id}`);
                    showToast('Ресурс успешно списан');
                    fetchDictionaries();
                } catch (err) {
                    const serverMsg = err.response?.data?.message || 'Ошибка при удалении ресурса';
                    showToast(serverMsg, 'error');
                }
            }
        });
    };

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка справочников...</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px'}}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '26px', fontWeight: '800' }}>Системные справочники</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Управление базовой номенклатурой грузов и статусами.</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                <div style={{ flex: '2 1 600px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                        <div style={{ padding: '24px 32px 0 32px' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>Номенклатура (Грузы)</h3>
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead style={{ backgroundColor: '#fcfcfc' }}>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    <th style={{ padding: '16px 32px' }}>Системный код</th>
                                    <th style={{ padding: '16px 32px' }}>Наименование</th>
                                    <th style={{ padding: '16px 32px' }}>Габариты (за ед.)</th>
                                    {canManage && <th style={{ padding: '16px 32px', textAlign: 'right' }}>Управление</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {resources.map(res => (
                                    <tr key={res.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '16px 32px', color: 'var(--text-secondary)', fontSize: '14px', fontFamily: 'monospace' }}>{res.systemCode}</td>
                                        <td style={{ padding: '16px 32px', fontWeight: '800', color: 'var(--text-main)', fontSize: '15px' }}>{res.name}</td>
                                        <td style={{ padding: '16px 32px', fontSize: '14px', color: 'var(--text-secondary)' }}>{res.weightKg} кг / {res.volumeM3} м³</td>
                                        {canManage && (
                                            <td style={{ padding: '16px 32px', textAlign: 'right' }}>
                                                <button onClick={() => confirmDelete(res.id)} style={{ background: 'var(--error-bg)', border: 'none', color: 'var(--error-text)', cursor: 'pointer', padding: '8px 16px', borderRadius: '100px', fontSize: '13px', fontWeight: '800' }}>Списать</button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {resources.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Номенклатура пуста.</div>}
                    </div>

                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>Рабочие статусы</h3>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            {statuses.map(status => (
                                <span key={status.id} style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-main)', padding: '10px 20px', borderRadius: '100px', fontSize: '14px', fontWeight: '800', border: '1px solid var(--border-color)' }}>
                                    {status.name}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {canManage && (
                    <div style={{ flex: '1 1 350px', backgroundColor: 'var(--surface-color)', padding: '40px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                        <h3 style={{ margin: '0 0 24px 0', fontSize: '22px', color: 'var(--text-main)', fontWeight: '800' }}>Добавить ресурс</h3>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Системный код</label>
                                <input type="text" name="systemCode" placeholder="Напр. TENT_04" value={formData.systemCode} onChange={handleInputChange} required style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Наименование</label>
                                <input type="text" name="name" placeholder="Напр. Палатка утепленная" value={formData.name} onChange={handleInputChange} required style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Вес (кг)</label>
                                    <input type="number" name="weightKg" placeholder="15.5" value={formData.weightKg} onChange={handleInputChange} required min="0.01" step="0.01" style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase' }}>Объем (м³)</label>
                                    <input type="number" name="volumeM3" placeholder="0.05" value={formData.volumeM3} onChange={handleInputChange} required min="0.0001" step="0.0001" style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }} />
                                </div>
                            </div>
                            <button type="submit" disabled={isSubmitting} style={{ padding: '14px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', marginTop: '12px', transition: '0.2s' }}>
                                {isSubmitting ? 'Внесение...' : '+ Добавить в БД'}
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
                            <button onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} style={{ padding: '10px 20px', background: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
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