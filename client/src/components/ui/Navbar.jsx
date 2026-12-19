import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  GraduationCap,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Responsive navigation bar adapting links to Guest, Student, or Admin roles.
 * Includes a Day 2 Dev Role-Switcher badge to preview RBAC flows before Day 3 wiring.
 */
export default function Navbar() {
  const { user, loginAsDemoRole, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleRoleSwitch = (role) => {
    setMobileOpen(false);
    if (role === 'guest') {
      logout();
      navigate('/');
      return;
    }
    loginAsDemoRole(role);
    navigate(role === 'admin' ? '/admin' : '/student');
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  const renderLinks = () => {
    if (!user) {
      return (
        <>
          <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Jobs
          </NavLink>
          <NavLink to="/login" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Login
          </NavLink>
          <NavLink to="/register" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Register
          </NavLink>
        </>
      );
    }

    if (user.role === 'admin') {
      return (
        <>
          <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Jobs
          </NavLink>
          <NavLink to="/resume-scanner" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Resume Scanner
          </NavLink>
          <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            Admin Portal
          </NavLink>
        </>
      );
    }

    return (
      <>
        <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
          Home
        </NavLink>
        <NavLink to="/jobs" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          Jobs
        </NavLink>
        <NavLink to="/resume-scanner" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          Resume Scanner
        </NavLink>
        <NavLink to="/student" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          Student Dashboard
        </NavLink>
        <NavLink to="/interview" className={navLinkClass} onClick={() => setMobileOpen(false)}>
          Mock Interview
        </NavLink>
      </>
    );
  };

  const currentRole = user?.role || 'guest';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 rounded-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight">
              CampusHire <span className="text-indigo-600">AI</span>
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500">
              Placement Readiness Portal
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1">{renderLinks()}</div>

        {/* Right Controls: Dev Role Switcher + User Badge */}
        <div className="hidden md:flex items-center gap-3">
          {/* Day 2 Dev Role-Switcher Badge */}
          <div
            className="flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs"
            title="Day 2 Dev Role-Switcher for testing RBAC routes before Day 3 backend wiring"
          >
            <span className="font-semibold uppercase tracking-wider text-amber-800 mr-1">
              Dev Role:
            </span>
            {['guest', 'student', 'admin'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSwitch(role)}
                className={`rounded-full px-2 py-0.5 font-medium capitalize transition-colors ${
                  currentRole === role
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-amber-800 hover:bg-amber-200/70'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          {user && (
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="flex items-center gap-1.5 text-sm">
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                ) : (
                  <User className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                )}
                <span className="font-medium text-slate-700 max-w-[130px] truncate">
                  {user.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${
                    user.role === 'admin'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <div className="flex flex-col gap-1">{renderLinks()}</div>

          <div className="border-t border-slate-100 pt-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 mb-2">
              Dev Role-Switcher (Day 2)
            </p>
            <div className="flex flex-wrap gap-2">
              {['guest', 'student', 'admin'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSwitch(role)}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize border ${
                    currentRole === role
                      ? 'bg-amber-600 border-amber-600 text-white'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {user && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Briefcase className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <span className="font-medium">{user.name}</span>
                <span className="text-xs uppercase text-slate-500">({user.role})</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
