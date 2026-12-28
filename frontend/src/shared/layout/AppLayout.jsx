import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, PenSquare, TrendingUp,
  Sparkles, FileText, Send, Settings, Users, GraduationCap, LogOut,
  BookOpen, UserCog, BarChart2, Menu, CalendarDays, X,
} from 'lucide-react';

import useAuthStore from '../../modules/auth/store/auth.store';
import { useAuth } from '../../modules/auth/hooks/useAuth';
import { configApi } from '../../modules/config/api/config.api';

const ROLE_MENUS = {
  coordinator: [
    { to: '/app/dashboard',              Icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/app/coordinator/attendance', Icon: ClipboardList,   label: 'Asistencia',        mod: 'attendance' },
    { to: '/app/coordinator/grades', Icon: BarChart2,       label: 'Notas',                 mod: 'grades' },
    { to: '/app/students',           Icon: GraduationCap,   label: 'Estudiantes' },
    { to: '/app/academic',           Icon: BookOpen,        label: 'Estructura Académica' },
    { to: '/app/periods',            Icon: CalendarDays,    label: 'Calendario / Períodos' },
    { to: '/app/assignments',        Icon: UserCog,         label: 'Asignaciones' },
    { to: '/app/admin/users',        Icon: Users,           label: 'Usuarios' },
    { to: '/app/consolidation',      Icon: TrendingUp,      label: 'Consolidación',         mod: 'consolidation' },
    { to: '/app/comments',           Icon: Sparkles,        label: 'Comentarios IA',        mod: 'comments' },
    { to: '/app/report-cards',       Icon: FileText,        label: 'Boletines',             mod: 'report_cards' },
    { to: '/app/delivery',           Icon: Send,            label: 'Entrega',               mod: 'delivery' },
  ],
  teacher: [
    { to: '/app/teacher/dashboard', Icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/app/attendance',        Icon: ClipboardList,   label: 'Asistencia',      mod: 'attendance' },
    { to: '/app/grades',            Icon: PenSquare,       label: 'Notas',           mod: 'grades' },
    { to: '/app/comments',          Icon: Sparkles,        label: 'Mis comentarios', mod: 'comments' },
  ],
  school_admin: [
    { to: '/app/dashboard',              Icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/app/coordinator/attendance', Icon: ClipboardList,   label: 'Asistencia', mod: 'attendance' },
    { to: '/app/students',       Icon: GraduationCap,   label: 'Estudiantes' },
    { to: '/app/academic',       Icon: BookOpen,        label: 'Estructura Académica' },
    { to: '/app/assignments',    Icon: UserCog,         label: 'Asignaciones' },
    { to: '/app/admin/config',   Icon: Settings,        label: 'Configuración' },
    { to: '/app/admin/users',    Icon: Users,           label: 'Usuarios' },
  ],
  superadmin: [
    { to: '/superadmin/schools', Icon: GraduationCap,  label: 'Colegios' },
  ],
};

// Desde este ancho el menú es una columna fija; por debajo, un panel sobre el contenido.
// Debe coincidir con el breakpoint `lg` de Tailwind usado en las clases.
const DESKTOP = '(min-width: 1024px)';

export default function AppLayout() {
  const { logout, modules } = useAuth();
  const { user, setSiee } = useAuthStore();
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false); // solo escritorio
  const [drawerOpen, setDrawerOpen] = useState(false); // solo pantallas pequeñas
  const menuButtonRef  = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  // Con el panel abierto: foco dentro, Escape lo cierra y el foco vuelve al botón.
  useEffect(() => {
    if (!drawerOpen) return;
    const desktop = window.matchMedia(DESKTOP);
    const close = () => setDrawerOpen(false);
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const menuButton = menuButtonRef.current;

    closeButtonRef.current?.focus();
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
      menuButton?.focus();
    };
  }, [drawerOpen]);

  const toggleMenu = () => {
    if (window.matchMedia(DESKTOP).matches) setCollapsed((v) => !v);
    else setDrawerOpen(true);
  };

  // Escala de notas del colegio, para mostrar los niveles en todas las pantallas.
  useEffect(() => {
    if (!user?.schoolId) return;
    configApi.getSchool()
      .then((res) => setSiee(res.data.data.siee || {}))
      .catch(() => {}); // sin escala no se muestra ningún nivel, en vez de uno equivocado
  }, [user?.schoolId, setSiee]);

  const menuItems = (ROLE_MENUS[user?.role] || [])
    .filter((i) => !i.mod || (modules || []).includes(i.mod));

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();
  const roleName  = user?.role?.replace('_', ' ') ?? '';

  return (
    <div className="flex h-dvh overflow-hidden" style={{ backgroundColor: 'var(--color-body-bg)' }}>

      {/* ─── Sidebar (Materialize semi-dark) ────────────────────────── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setDrawerOpen(false)} />
      )}
      <aside
        id="menu-principal"
        className={`fixed inset-y-0 left-0 z-40 w-[var(--menu-width)] flex-shrink-0 flex flex-col overflow-hidden
          duration-200 motion-reduce:transition-none
          lg:static lg:visible lg:translate-x-0
          ${drawerOpen
            ? 'translate-x-0 transition-[transform,width]' /* visible de inmediato para recibir el foco */
            : 'invisible -translate-x-full transition-[transform,width,visibility]'}
          ${collapsed ? 'lg:w-[var(--menu-width-collapsed)]' : ''}`}
        style={{ backgroundColor: 'var(--color-menu-bg)' }}
      >
        {/* Brand */}
        <div
          className="flex items-center gap-3 px-4 h-16 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <GraduationCap size={16} className="text-white" />
          </div>
          <span
            className={`flex-1 font-bold text-sm truncate ${collapsed ? 'lg:hidden' : ''}`}
            style={{ color: 'var(--color-menu-text)' }}
          >
            SaasColegio
          </span>
          <button
            ref={closeButtonRef}
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden -mr-2 w-11 h-11 flex items-center justify-center rounded-lg"
            style={{ color: 'var(--color-menu-text)' }}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-3 my-0.5 px-3 py-2.5 min-h-11 lg:min-h-0 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'font-medium bg-primary-600 text-white hover:text-white'
                    : 'text-menu-text hover:text-menu-text hover:bg-menu-hover'
                }`
              }
            >
              <item.Icon size={17} className="flex-shrink-0" />
              <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer: avatar + logout */}
        <div
          className="flex-shrink-0 p-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center gap-2 px-1 mb-2 min-w-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              {initials}
            </div>
            <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-menu-text)' }}>
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs capitalize truncate" style={{ color: '#9a9cb3' }}>
                {roleName}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title={collapsed ? 'Cerrar sesión' : undefined}
            className="flex items-center gap-2 w-full px-2 py-1.5 min-h-11 lg:min-h-0 rounded-lg text-xs transition-colors"
            style={{ color: '#9a9cb3' }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)';
              e.currentTarget.style.color = 'var(--color-menu-text)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#9a9cb3';
            }}
          >
            <LogOut size={15} className="flex-shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* ─── Main content ───────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden" inert={drawerOpen ? '' : undefined}>

        {/* Navbar */}
        <header
          className="flex-shrink-0 flex items-center gap-4 px-4 sm:px-6"
          style={{
            height:          'var(--navbar-height)',
            backgroundColor: 'var(--color-card-bg)',
            boxShadow:       '0 1px 0 rgba(38,43,67,0.08)',
          }}
        >
          <button
            ref={menuButtonRef}
            onClick={toggleMenu}
            className="-ml-3 w-11 h-11 flex items-center justify-center rounded-lg text-secondary hover:text-secondary-dark transition-colors"
            aria-label="Mostrar u ocultar el menú"
            aria-controls="menu-principal"
          >
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
            {new Date().getFullYear()}
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
