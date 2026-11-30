import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

export default function AdminPanel() {
    const [users, setUsers] = useState([]);
    const [serverRoles, setServerRoles] = useState([]);
    const [loading, setLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });

    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const navigate = useNavigate();
    const currentUsername = useAuthStore((state) => state.username);

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
    };

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [usersRes, rolesRes] = await Promise.all([api.get('/admin/users'), api.get('/dictionaries/roles')]);
            setUsers(usersRes.data);
            setServerRoles(rolesRes.data.map(r => r.name));
            setLoading(false);
        } catch (err) {
            showToast('Ошибка загрузки данных.', 'error');
            setLoading(false);
        }
    };

    const filteredAndSortedUsers = useMemo(() => {
        let result = [...users];

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(u =>
                (u.fullName && u.fullName.toLowerCase().includes(query)) ||
                (u.username && u.username.toLowerCase().includes(query))
            );
        }

        result.sort((a, b) => {
            let aValue = a[sortConfig.key];
            let bValue = b[sortConfig.key];

            if (sortConfig.key === 'isActive') {
                aValue = a.isActive !== undefined ? a.isActive : (a.active !== undefined ? a.active : true);
                bValue = b.isActive !== undefined ? b.isActive : (b.active !== undefined ? b.active : true);
            }

            if (sortConfig.key === 'role') {
                aValue = a.roles && a.roles.length > 0 ? a.roles[0].name : 'USER';
                bValue = b.roles && b.roles.length > 0 ? b.roles[0].name : 'USER';
            }

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [users, searchQuery, sortConfig]);

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const handleRoleChange = async (userId, newRole) => {
        setConfirmModal({
            isOpen: true, title: 'Смена должности', message: `Назначить сотруднику новую роль: ${newRole}?`,
            onConfirm: async () => {
                setConfirmModal({ isOpen: false });
                try {
                    await api.put(`/admin/users/${userId}/role?newRole=${newRole}`);
                    showToast(`Роль успешно изменена на ${newRole}`);
                    fetchData();
                } catch (e) { showToast('Не удалось изменить роль', 'error'); }
            }
        });
    };

    const handleToggleBlock = async (userId, isBlocked) => {
        const action = isBlocked ? 'unblock' : 'block';
        const actionText = isBlocked ? 'Разблокировать' : 'Отстранить от работы';
        setConfirmModal({
            isOpen: true, title: 'Изменение статуса', message: `Вы уверены, что хотите ${actionText.toLowerCase()} этого сотрудника?`,
            onConfirm: async () => {
                setConfirmModal({ isOpen: false });
                try {
                    await api.put(`/admin/users/${userId}/${action}`);
                    showToast('Статус сотрудника обновлен');
                    fetchData();
                } catch (e) { showToast('Ошибка при изменении статуса', 'error'); }
            }
        });
    };

    const SortIcon = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) return <span style={{ opacity: 0.3, marginLeft: '6px' }}>↕</span>;
        return <span style={{ marginLeft: '6px', color: 'var(--primary-color)' }}>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
    };

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка панели...</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px'}}>
            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '26px', fontWeight: '800' }}>Команда платформы</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Управляйте доступом и распределяйте роли среди волонтеров.</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <input
                        type="text"
                        placeholder="Поиск по логину или имени..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ padding: '12px 20px', borderRadius: '100px', border: 'none', outline: 'none', fontSize: '14px', width: '250px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                    />
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 24px', borderRadius: '100px', fontSize: '16px', fontWeight: '800', color: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                        {filteredAndSortedUsers.length} участников
                    </div>
                </div>
            </div>

            <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#fcfcfc' }}>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            <th onClick={() => requestSort('fullName')} style={{ padding: '16px 24px', cursor: 'pointer', userSelect: 'none' }}>Сотрудник <SortIcon columnKey="fullName" /></th>
                            <th onClick={() => requestSort('isActive')} style={{ padding: '16px 24px', cursor: 'pointer', userSelect: 'none' }}>Доступ <SortIcon columnKey="isActive" /></th>
                            <th onClick={() => requestSort('role')} style={{ padding: '16px 24px', cursor: 'pointer', userSelect: 'none' }}>Должность <SortIcon columnKey="role" /></th>
                            <th style={{ padding: '16px 24px', textAlign: 'right' }}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAndSortedUsers.map(user => {
                            const isUserActive = user.isActive !== undefined ? user.isActive : (user.active !== undefined ? user.active : true);
                            const isBlocked = !isUserActive;
                            const userRoleName = user.roles && user.roles.length > 0 ? user.roles[0].name : 'USER';

                            return (
                                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: isBlocked ? 'var(--error-bg)' : 'transparent', transition: 'background-color 0.2s' }}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div
                                            onClick={() => navigate(`/user/${user.username}`)}
                                            style={{ cursor: 'pointer', display: 'inline-block' }}
                                            title="Перейти в профиль"
                                        >
                                            <div style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: '800', borderBottom: '1px dashed transparent', transition: '0.2s' }} onMouseOver={e => e.target.style.borderBottom = '1px dashed var(--text-main)'} onMouseOut={e => e.target.style.borderBottom = '1px dashed transparent'}>
                                                {user.fullName || 'Имя не указано'}
                                            </div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>@{user.username}</div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{ backgroundColor: isBlocked ? '#ffb4ab' : 'var(--primary-light)', color: isBlocked ? '#690005' : 'var(--primary-hover)', padding: '6px 12px', borderRadius: '100px', fontSize: '12px', fontWeight: '800' }}>
                                            {isBlocked ? 'Заблокирован' : 'Активен'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        {user.username === currentUsername ? (
                                            <div style={{ padding: '8px 16px', fontWeight: '800', color: 'var(--primary-color)' }}>
                                                АДМИНИСТРАТОР
                                            </div>
                                        ) : (
                                            <select
                                                value={userRoleName} onChange={(e) => handleRoleChange(user.id, e.target.value)} disabled={isBlocked}
                                                style={{ padding: '8px 16px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: isBlocked ? 'transparent' : 'var(--bg-color)', cursor: isBlocked ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '700', color: 'var(--text-main)' }}
                                            >
                                                {serverRoles.map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        )}
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleToggleBlock(user.id, isBlocked)}
                                            style={{ padding: '10px 20px', backgroundColor: isBlocked ? 'var(--primary-color)' : 'var(--text-main)', color: 'white', border: 'none', borderRadius: '100px', cursor: isBlocked ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '800' }}
                                            disabled={user.username === currentUsername}
                                        >
                                            {isBlocked ? 'Разблокировать' : 'Отстранить'}
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {filteredAndSortedUsers.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Пользователи не найдены.</div>}
            </div>

            {confirmModal.isOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: '32px', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}>
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: 'var(--text-main)', fontWeight: '800' }}>{confirmModal.title}</h3>
                        <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.5' }}>{confirmModal.message}</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setConfirmModal({ isOpen: false })} style={{ padding: '10px 20px', background: 'var(--bg-color)', color: 'var(--text-main)', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Отмена</button>
                            <button onClick={confirmModal.onConfirm} style={{ padding: '10px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '100px', cursor: 'pointer', fontWeight: '800', fontSize: '14px' }}>Подтвердить</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ position: 'fixed', bottom: toast.show ? '32px' : '-100px', left: '50%', transform: 'translateX(-50%)', backgroundColor: toast.type === 'error' ? 'var(--error-bg)' : 'var(--text-main)', color: toast.type === 'error' ? 'var(--error-text)' : '#fff', padding: '12px 24px', borderRadius: '100px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', transition: 'bottom 0.4s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 2000, display: 'flex', alignItems: 'center', fontSize: '14px', fontWeight: '700' }}>
                {toast.message}
            </div>
        </div>
    );
}