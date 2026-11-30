import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/axios';

export default function AuditFeed() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const response = await api.get('/audit/logs');
            setLogs(response.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    if (loading) return <div style={{ padding: '32px', fontSize: '16px' }}>Загрузка журнала...</div>;

    return (
        <div style={{ width: '100%', maxWidth: '1200px' }}>

            <div style={{ backgroundColor: 'var(--primary-light)', borderRadius: 'var(--border-radius-lg)', padding: '32px 40px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                    <h2 style={{ margin: '0 0 8px 0', color: 'var(--text-main)', fontSize: '26px', fontWeight: '800' }}>Системный журнал</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '15px' }}>Прозрачная история всех действий и транзакций платформы.</p>
                </div>
                <div style={{ backgroundColor: 'var(--surface-color)', padding: '12px 24px', borderRadius: '100px', fontSize: '16px', fontWeight: '800', color: 'var(--primary-color)' }}>
                    Всего {logs.length} записей
                </div>
            </div>

            <div style={{ backgroundColor: 'var(--surface-color)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 24px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ backgroundColor: '#fcfcfc' }}>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            <th style={{ padding: '16px 24px' }}>Дата и Время</th>
                            <th style={{ padding: '16px 24px' }}>Пользователь</th>
                            <th style={{ padding: '16px 24px' }}>Зафиксированное действие</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                <td style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontSize: '14px', whiteSpace: 'nowrap' }}>
                                    {new Date(log.timestamp).toLocaleString()}
                                </td>
                                <td style={{ padding: '16px 24px', fontWeight: '800' }}>
                                    <Link to={`/user/${log.username}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', backgroundColor: 'var(--primary-light)', padding: '4px 12px', borderRadius: '100px' }}>
                                        @{log.username}
                                    </Link>
                                </td>
                                <td style={{ padding: '16px 24px', color: 'var(--text-main)', fontSize: '15px', fontWeight: '600' }}>{log.action}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Журнал событий пуст.</div>}
            </div>
        </div>
    );
}