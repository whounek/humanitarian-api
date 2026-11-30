import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const logout = useAuthStore((state) => state.logout);
    const username = useAuthStore((state) => state.username);
    const role = useAuthStore((state) => state.role);

    const handleLogout = () => { logout(); navigate('/login'); };

    const menuItems = [
        { path: '/analytics', label: 'Сводка', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118.5 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605" /> },

        { path: '/requests', label: role === 'DRIVER' ? 'Рейсы' : 'Доска нужд', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /> },

        { path: '/warehouses', label: 'Склады', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /> },

        ...(role === 'ADMIN' || role === 'COORDINATOR' ? [{ path: '/dictionaries', label: 'Справочники', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /> }] : []),

        ...(role === 'ADMIN' || role === 'COORDINATOR' ? [{ path: '/audit', label: 'Журнал', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /> }] : []),

        ...(role === 'ADMIN' ? [{ path: '/admin', label: 'Персонал', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /> }] : [])
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-color)' }}>

            <aside style={{ width: '240px', backgroundColor: 'var(--surface-color)', display: 'flex', flexDirection: 'column', padding: '32px 16px', position: 'fixed', top: 0, bottom: 0, left: 0, borderRight: '1px solid var(--border-color)', zIndex: 100 }}>

                <Link to="/analytics" style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px', transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform='scale(1.02)'} onMouseOut={e => e.currentTarget.style.transform='scale(1)'}>
                    <img src="/logo.png" alt="Логотип" style={{ width: '100%', maxWidth: '160px', objectFit: 'contain' }} />
                </Link>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexGrow: 1 }}>
                    {menuItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <Link key={item.path} to={item.path} style={{
                                display: 'flex', alignItems: 'center', padding: '12px 16px',
                                color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)', textDecoration: 'none',
                                backgroundColor: isActive ? 'var(--primary-light)' : 'transparent', borderRadius: '100px',
                                transition: 'all 0.2s ease', fontSize: '15px', fontWeight: isActive ? '800' : '600'
                            }}
                            onMouseOver={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = '#f4f7f2'; }}
                            onMouseOut={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}>
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={isActive ? 2.5 : 2} stroke="currentColor" style={{ width: '22px', height: '22px', marginRight: '14px' }}>
                                    {item.icon}
                                </svg>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                    <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', textDecoration: 'none', color: 'var(--text-main)', borderRadius: '16px', transition: 'background-color 0.2s' }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f4f7f2'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '15px' }}>
                            {username ? username.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: '14px', fontWeight: '800', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{username}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>{role}</div>
                        </div>
                    </Link>
                    <button onClick={handleLogout} style={{ width: '100%', marginTop: '12px', padding: '12px', backgroundColor: 'transparent', color: 'var(--text-secondary)', border: '2px solid var(--border-color)', borderRadius: '100px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '700', fontSize: '13px' }}
                    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'var(--error-bg)'; e.currentTarget.style.color = 'var(--error-text)'; e.currentTarget.style.borderColor = 'var(--error-bg)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-color)'; }}>
                        Завершить сеанс
                    </button>
                </div>
            </aside>

            <main style={{ flexGrow: 1, marginLeft: '240px', padding: '40px', width: 'calc(100% - 240px)', display: 'flex', flexDirection: 'column' }}>
                <Outlet />
            </main>
        </div>
    );
}