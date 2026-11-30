import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function RequestDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const role = useAuthStore((state) => state.role);
    const currentUsername = useAuthStore((state) => state.username);

    const isAdmin = role === 'ADMIN' || role === 'COORDINATOR';
    const isUser = role === 'USER';

    const [request, setRequest] = useState(null);
    const [resources, setResources] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);

    const [resourceId, setResourceId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
    const [logistics, setLogistics] = useState(null);
    const [isActionLoading, setIsActionLoading] = useState(false);

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null, confirmText: 'Списать' });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => { fetchData(); }, [id]);

    const fetchData = async () => {
        try {
            const [reqRes, dictRes, whRes] = await Promise.all([
                api.get(`/requests/${id}`),
                api.get('/dictionaries/resources'),
                isAdmin ? api.get('/warehouses') : Promise.resolve({ data: [] })
            ]);
            setRequest(reqRes.data);
            setResources(dictRes.data);
            setWarehouses(whRes.data);
            setLoading(false);
        } catch (err) {
            showToast('Ошибка при загрузке данных заявки.', 'error');
            setLoading(false);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        setIsActionLoading(true);
        try {
            await api.post(`/requests/${id}/items`, { resourceId: parseInt(resourceId, 10), quantity: parseFloat(quantity) });
            await fetchData();
            setResourceId(''); setQuantity('');
            showToast('Позиция добавлена в корзину');
        } catch (err) {
            showToast(err.response?.data?.message || 'Не удалось добавить позицию.', 'error');
        } finally { setIsActionLoading(false); }
    };

    const handleRemoveItem = (itemId) => {
        setConfirmModal({
            isOpen: true,
            title: 'Удаление из корзины',
            message: 'Вы уверены, что хотите убрать этот ресурс из заявки?',
            confirmText: 'Удалить',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
                setIsActionLoading(true);
                try {
                    await api.delete(`/requests/${id}/items/${itemId}`);
                    await fetchData();
                    showToast('Позиция удалена из заявки');
                } catch (err) {
                    showToast(err.response?.data?.message || 'Ошибка удаления позиции', 'error');
                } finally {
                    setIsActionLoading(false);
                }
            }
        });
    };

    const handleCalculateLogistics = async () => {
        setIsActionLoading(true);
        try {
            const res = await api.get(`/logistics/calculate/${id}`);
            setLogistics(res.data);
            showToast('Габариты успешно рассчитаны');
        } catch (err) {
            showToast(err.response?.data?.message || 'Ошибка расчета логистики.', 'error');
        } finally { setIsActionLoading(false); }
    };

    const handleWorkflowAction = async (actionPath, params = '') => {
        setIsActionLoading(true);
        try {
            await api.post(`/workflow/${id}/${actionPath}${params}`);
            await fetchData();
            setLogistics(null);
            showToast('Статус заявки успешно изменен');
        } catch (err) {
            showToast(err.response?.data?.message || 'Отказ сервера: проверьте остатки на складе.', 'error');
        } finally { setIsActionLoading(false); }
    };

    const handleDeliveryAction = async (actionPath) => {
        setIsActionLoading(true);
        try {
            await api.post(`/delivery/${id}/${actionPath}`);
            await fetchData();
            showToast(actionPath === 'complete' ? 'Доставка успешно подтверждена' : 'Вы взяли заявку в работу');
        } catch (err) {
            showToast(err.response?.data?.message || 'Ошибка сервера при смене статуса доставки.', 'error');
        } finally { setIsActionLoading(false); }
    };

    const handleDownloadPDF = async () => {
        setIsActionLoading(true);
        try {
            const response = await api.get(`/reports/${id}/waybill`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `waybill_${id}.pdf`);
            document.body.appendChild(link); link.click(); link.parentNode.removeChild(link);
            showToast('Маршрутный лист скачивается');
        } catch (err) {
            let errorMsg = 'Ошибка генерации PDF. Возможно, логистика еще не рассчитана или нет водителя.';
            if (err.response && err.response.data instanceof Blob) {
                const text = await err.response.data.text();
                try {
                    const json = JSON.parse(text);
                    if (json.message) errorMsg = json.message;
                } catch (e) { }
            } else if (err.response?.data?.message) {
                errorMsg = err.response.data.message;
            }
            showToast(errorMsg, 'error');
        } finally { setIsActionLoading(false); }
    };

    const handleDeleteRequest = () => {
        setConfirmModal({
            isOpen: true,
            title: 'Удаление заявки',
            message: 'Вы уверены, что хотите навсегда удалить эту заявку?',
            confirmText: 'Списать',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
                try {
                    await api.delete(`/requests/${id}`);
                    navigate('/requests');
                } catch (err) {
                    showToast(err.response?.data?.message || 'Ошибка при удалении.', 'error');
                }
            }
        });
    };

    if (loading || !request) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка деталей...</div>;

    const isDelivered = request.status?.name?.toLowerCase().includes('доставлен') || request.status?.name?.toLowerCase().includes('закрыт');
    const isDriverAssigned = !!request.driver;
    const isMyDelivery = isDriverAssigned && request.driver.username === currentUsername;

    const isAuthor = request.author?.username === currentUsername;
    const canEditItems = isAdmin || isAuthor;

    const showRightColumn = (!isDelivered && canEditItems) || !isUser;

    return (
        <div style={{ width: '100%', maxWidth: '1200px' }}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <button onClick={() => navigate('/requests')} style={{ background: 'none', border: 'none', color: 'var(--primary-hover)', cursor: 'pointer', padding: 0, marginBottom: '12px', fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center' }}>
                        <span style={{ marginRight: '8px', fontSize: '18px' }}>←</span> Вернуться на доску
                    </button>
                    <h2 style={{ margin: '0 0 12px 0', color: 'var(--text-main)', fontSize: '28px', fontWeight: '800', lineHeight: '1.2' }}>{request.region}</h2>
                    <span style={{ backgroundColor: 'var(--surface-color)', color: 'var(--primary-color)', padding: '8px 16px', borderRadius: '100px', fontSize: '14px', fontWeight: '800', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                        {request.status?.name || 'Открыта'}
                    </span>
                </div>
                {isAdmin && (
                    <button onClick={handleDeleteRequest} style={{ background: 'var(--surface-color)', color: 'var(--error-text)', border: 'none', padding: '12px 24px', borderRadius: '100px', cursor: 'pointer', fontSize: '14px', fontWeight: '800', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                        Списать заявку
                    </button>
                )}
            </div>

            <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

                <div style={{ flex: showRightColumn ? '2 1 500px' : '1 1 100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: '1.6', margin: '0 0 32px 0' }}>{request.description}</p>

                        <div style={{ display: 'flex', gap: '32px', backgroundColor: 'var(--bg-color)', padding: '24px', borderRadius: 'var(--border-radius-md)' }}>
                            <div><div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Пострадавшие</div><div style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-main)' }}>{request.affectedPeople} чел.</div></div>
                            <div><div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Длительность</div><div style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-main)' }}>{request.durationDays} дней</div></div>
                            <div><div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>Водитель</div><div style={{ fontSize: '18px', fontWeight: '800', color: isDriverAssigned ? 'var(--primary-color)' : 'var(--text-secondary)' }}>{isDriverAssigned ? request.driver.fullName || request.driver.username : 'Ожидает'}</div></div>
                        </div>
                    </div>

                    <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                        <div style={{ padding: '32px 32px 16px 32px' }}>
                            <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '20px', fontWeight: '800' }}>Состав корзины</h3>
                        </div>
                        {request.items && request.items.length > 0 ? (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead style={{ backgroundColor: '#fcfcfc' }}>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        <th style={{ padding: '16px 32px' }}>Ресурс</th>
                                        <th style={{ padding: '16px 32px' }}>Количество</th>
                                        {(!isDelivered && canEditItems) && <th style={{ padding: '16px 32px', textAlign: 'right' }}>Управление</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {request.items.map(item => (
                                        <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '20px 32px', color: 'var(--text-main)', fontWeight: '800', fontSize: '15px' }}>{item.resource?.name}</td>
                                            <td style={{ padding: '20px 32px', color: 'var(--primary-color)', fontWeight: '800', fontSize: '16px' }}>
                                                {item.quantity} ед.
                                                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', marginLeft: '6px' }}>
                                                    ({(item.quantity * (item.resource?.weightKg || 0)).toFixed(2).replace(/\.?0+$/, '')} кг общ.)
                                                </span>
                                            </td>
                                            {(!isDelivered && canEditItems) && (
                                                <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                                                    <button onClick={() => handleRemoveItem(item.id)} disabled={isActionLoading} style={{ background: 'var(--error-bg)', color: 'var(--error-text)', border: 'none', padding: '6px 14px', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '12px' }}>Удалить</button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : ( <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '15px', fontWeight: '600' }}>Корзина пуста. Добавьте ресурсы справа.</div> )}
                    </div>
                </div>

                {showRightColumn && (
                    <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

                        {!isDelivered && canEditItems && (
                            <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                                <h3 style={{ margin: '0 0 20px 0', color: 'var(--text-main)', fontSize: '18px', fontWeight: '800' }}>
                                    {isUser ? 'Указать потребность' : 'Добавить ресурс'}
                               </h3>
                                <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <select value={resourceId} onChange={(e) => setResourceId(e.target.value)} required style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }}>
                                        <option value="" disabled>Номенклатура...</option>
                                        {resources.map(res => <option key={res.id} value={res.id}>{res.name}</option>)}
                                    </select>
                                    <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} required min="0.1" step="0.1" placeholder="Количество (ед.)" style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', outline: 'none' }} />
                                    <button type="submit" disabled={isActionLoading || !resourceId || !quantity} style={{ padding: '14px', backgroundColor: 'var(--text-main)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginTop: '8px' }}>
                                        Добавить в корзину
                                    </button>
                                </form>
                            </div>
                        )}

                        {!isUser && (
                            <>
                                <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)' }}>
                                    <h3 style={{ margin: '0 0 20px 0', color: 'var(--text-main)', fontSize: '18px', fontWeight: '800' }}>Логистика</h3>
                                    <button onClick={handleCalculateLogistics} disabled={isActionLoading || request.items.length === 0} style={{ width: '100%', padding: '14px', backgroundColor: 'transparent', color: 'var(--primary-color)', border: '2px solid var(--primary-color)', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginBottom: logistics ? '20px' : '0', transition: 'all 0.2s' }} onMouseOver={e=>e.target.style.backgroundColor='var(--primary-light)'} onMouseOut={e=>e.target.style.backgroundColor='transparent'}>Рассчитать маршрут</button>
                                    {logistics && (
                                        <div style={{ backgroundColor: 'var(--primary-light)', padding: '20px', borderRadius: 'var(--border-radius-md)' }}>
                                            <div style={{ marginBottom: '12px', fontSize: '14px', color: 'var(--text-main)', fontWeight: '600' }}>Вес: <strong style={{fontSize:'18px'}}>{logistics.totalWeightKg} кг</strong></div>
                                            <div style={{ marginBottom: '16px', fontSize: '14px', color: 'var(--text-main)', fontWeight: '600' }}>Объем: <strong style={{fontSize:'18px'}}>{logistics.totalVolumeM3} м³</strong></div>
                                            <div style={{ fontSize: '14px', color: 'var(--primary-hover)', fontWeight: '800', backgroundColor: 'var(--surface-color)', padding: '12px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>{logistics.recommendedVehicle}</div>
                                        </div>
                                    )}
                                </div>

                                {isAdmin && !isDelivered && (
                                    <div style={{ backgroundColor: '#f0f4f8', padding: '32px', borderRadius: 'var(--border-radius-lg)', border: '2px solid #8ba8c9' }}>
                                        <h3 style={{ margin: '0 0 20px 0', color: '#345b8b', fontSize: '18px', fontWeight: '800' }}>Панель Координатора</h3>

                                        <button onClick={() => handleWorkflowAction('1-send-to-processing')} disabled={isActionLoading} style={{ width: '100%', padding: '14px', backgroundColor: '#507eb5', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginBottom: '20px' }}>Взять в сборку</button>

                                        <div style={{ borderTop: '2px solid #8ba8c9', paddingTop: '20px' }}>
                                            <select value={selectedWarehouseId} onChange={(e) => setSelectedWarehouseId(e.target.value)} style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '1px solid #8ba8c9', marginBottom: '16px', backgroundColor: '#fff', outline: 'none' }}>
                                                <option value="" disabled>Укажите склад отгрузки...</option>
                                                {warehouses.map(wh => <option key={wh.id} value={wh.id}>{wh.name}</option>)}
                                            </select>

                                            <button onClick={() => handleWorkflowAction('2-approve-shipping', `?warehouseId=${selectedWarehouseId}`)} disabled={isActionLoading || !selectedWarehouseId} style={{ width: '100%', padding: '14px', backgroundColor: '#345b8b', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Оформить отгрузку</button>
                                        </div>
                                    </div>
                                )}

                                {(role === 'DRIVER' || role === 'ADMIN') && (
                                    <div style={{ backgroundColor: 'var(--bg-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', border: '2px solid var(--border-color)' }}>
                                        <h3 style={{ margin: '0 0 20px 0', color: 'var(--text-main)', fontSize: '18px', fontWeight: '800' }}>Пульт Водителя</h3>

                                        {isDelivered ? (
                                            <div style={{ textAlign: 'center', color: 'var(--primary-color)', fontWeight: '800', fontSize: '15px', padding: '16px', backgroundColor: 'var(--primary-light)', borderRadius: '100px' }}>
                                                Груз успешно доставлен
                                            </div>
                                        ) : !isDriverAssigned ? (
                                            <button onClick={() => handleDeliveryAction('take')} disabled={isActionLoading} style={{ width: '100%', padding: '14px', backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Взять в рейс</button>
                                        ) : isMyDelivery ? (
                                            <button onClick={() => handleDeliveryAction('complete')} disabled={isActionLoading} style={{ width: '100%', padding: '14px', backgroundColor: 'var(--text-main)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Подтвердить доставку</button>
                                        ) : (
                                            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontWeight: '800', fontSize: '14px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: '100px' }}>Выполняется другим водителем</div>
                                        )}

                                        <button onClick={handleDownloadPDF} disabled={isActionLoading} style={{ width: '100%', padding: '14px', backgroundColor: 'var(--surface-color)', color: 'var(--primary-hover)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px', marginTop: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                                            Скачать PDF-накладную
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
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
                            <button onClick={confirmModal.onConfirm} style={{ padding: '10px 20px', background: 'var(--error-bg)', color: 'var(--error-text)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>
                                {confirmModal.confirmText}
                            </button>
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