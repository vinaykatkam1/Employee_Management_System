import React, { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data State
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOffline, setBackendOffline] = useState(false);

  // Search & Filter state (for real-time server-side or client-side filtering)
  const [searchKeyword, setSearchKeyword] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Toast Notification state
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Modal States
  const [employeeModal, setEmployeeModal] = useState({ open: false, mode: 'add', data: null });
  const [departmentModal, setDepartmentModal] = useState({ open: false, mode: 'add', data: null });
  const [roleModal, setRoleModal] = useState({ open: false, mode: 'add', data: null });

  // Validation Error States
  const [validationErrors, setValidationErrors] = useState({});

  // Auto close toast helper
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  // Fetch Data
  const fetchData = async () => {
    setLoading(true);
    setBackendOffline(false);
    try {
      // Build query string for employees
      const params = new URLSearchParams();
      if (searchKeyword) params.append('keyword', searchKeyword);
      if (deptFilter) params.append('departmentId', deptFilter);
      if (roleFilter) params.append('roleId', roleFilter);

      const [empRes, deptRes, roleRes] = await Promise.all([
        fetch(`${API_BASE_URL}/employees?${params.toString()}`),
        fetch(`${API_BASE_URL}/departments`),
        fetch(`${API_BASE_URL}/roles`)
      ]);

      if (!empRes.ok || !deptRes.ok || !roleRes.ok) {
        throw new Error('Failed to fetch data from backend');
      }

      const empData = await empRes.json();
      const deptData = await deptRes.json();
      const roleData = await roleRes.json();

      setEmployees(empData);
      setDepartments(deptData);
      setRoles(roleData);
    } catch (error) {
      console.error('Fetch error:', error);
      setBackendOffline(true);
      showToast('Cannot connect to the Spring Boot server!', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch when parameters or tab changes
  useEffect(() => {
    fetchData();
  }, [searchKeyword, deptFilter, roleFilter, activeTab]);

  // Clean form errors when modal toggles
  useEffect(() => {
    setValidationErrors({});
  }, [employeeModal.open, departmentModal.open, roleModal.open]);

  // --- CRUD Operations ---

  // Employees CRUD
  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      phoneNumber: formData.get('phoneNumber'),
      hireDate: formData.get('hireDate'),
      departmentId: Number(formData.get('departmentId')),
      roleId: Number(formData.get('roleId'))
    };

    try {
      const url = employeeModal.mode === 'add' 
        ? `${API_BASE_URL}/employees` 
        : `${API_BASE_URL}/employees/${employeeModal.data.id}`;
      
      const method = employeeModal.mode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errors) {
          setValidationErrors(errorData.errors);
          showToast('Validation failed. Please correct form fields.', 'error');
          return;
        }
        throw new Error(errorData.message || 'Operation failed');
      }

      showToast(`Employee ${employeeModal.mode === 'add' ? 'added' : 'updated'} successfully!`);
      setEmployeeModal({ open: false, mode: 'add', data: null });
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEmployeeDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee record?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/employees/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to delete employee');
      }
      showToast('Employee record deleted successfully.');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Departments CRUD
  const handleDepartmentSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      name: formData.get('name'),
      description: formData.get('description')
    };

    try {
      const url = departmentModal.mode === 'add' 
        ? `${API_BASE_URL}/departments` 
        : `${API_BASE_URL}/departments/${departmentModal.data.id}`;
      
      const method = departmentModal.mode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errors) {
          setValidationErrors(errorData.errors);
          showToast('Validation failed.', 'error');
          return;
        }
        throw new Error(errorData.message || 'Operation failed');
      }

      showToast(`Department ${departmentModal.mode === 'add' ? 'created' : 'updated'} successfully!`);
      setDepartmentModal({ open: false, mode: 'add', data: null });
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDepartmentDelete = async (dept) => {
    if (dept.employeeCount > 0) {
      showToast(`Cannot delete Department '${dept.name}' because it contains ${dept.employeeCount} active employee(s).`, 'error');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete the Department '${dept.name}'?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/departments/${dept.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to delete department');
      }
      showToast('Department deleted successfully.');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Roles CRUD
  const handleRoleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      name: formData.get('name'),
      description: formData.get('description'),
      baseSalary: Number(formData.get('baseSalary'))
    };

    try {
      const url = roleModal.mode === 'add' 
        ? `${API_BASE_URL}/roles` 
        : `${API_BASE_URL}/roles/${roleModal.data.id}`;
      
      const method = roleModal.mode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errors) {
          setValidationErrors(errorData.errors);
          showToast('Validation failed.', 'error');
          return;
        }
        throw new Error(errorData.message || 'Operation failed');
      }

      showToast(`Role ${roleModal.mode === 'add' ? 'created' : 'updated'} successfully!`);
      setRoleModal({ open: false, mode: 'add', data: null });
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRoleDelete = async (roleObj) => {
    if (roleObj.employeeCount > 0) {
      showToast(`Cannot delete Role '${roleObj.name}' because it is assigned to ${roleObj.employeeCount} active employee(s).`, 'error');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete the Role '${roleObj.name}'?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/roles/${roleObj.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to delete role');
      }
      showToast('Role deleted successfully.');
      fetchData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Helper formats
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
  };

  // --- Dynamic Dashboard Metrics ---
  const totalEmployeesCount = employees.length;
  const totalDeptsCount = departments.length;
  const totalRolesCount = roles.length;
  const avgSalary = employees.reduce((acc, curr) => acc + (curr.baseSalary || 0), 0) / (totalEmployeesCount || 1);
  const annualPayroll = employees.reduce((acc, curr) => acc + (curr.baseSalary || 0), 0);

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">💼</div>
          <span>EmpStudio</span>
        </div>

        <ul className="sidebar-menu">
          <li>
            <div 
              className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
              Dashboard
            </div>
          </li>
          <li>
            <div 
              className={`sidebar-link ${activeTab === 'employees' ? 'active' : ''}`}
              onClick={() => setActiveTab('employees')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              Employees
            </div>
          </li>
          <li>
            <div 
              className={`sidebar-link ${activeTab === 'departments' ? 'active' : ''}`}
              onClick={() => setActiveTab('departments')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Departments
            </div>
          </li>
          <li>
            <div 
              className={`sidebar-link ${activeTab === 'roles' ? 'active' : ''}`}
              onClick={() => setActiveTab('roles')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Job Roles
            </div>
          </li>
        </ul>

        <div className="sidebar-footer">
          <p>© 2026 EmpStudio v1.0</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Offline Warning Banner */}
        {backendOffline && (
          <div className="glass-card mb-4" style={{ borderColor: 'rgba(239, 68, 68, 0.4)', background: 'rgba(127, 29, 29, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#fca5a5' }}>
              <span style={{ fontSize: '1.5rem' }}>⚠️</span>
              <div>
                <h4 style={{ fontWeight: '600' }}>Backend Server Offline</h4>
                <p style={{ fontSize: '0.85rem', marginTop: '0.1rem' }}>Could not connect to Spring Boot API. Make sure the backend application is running on port 8080 and your database is active.</p>
              </div>
              <button className="btn btn-primary btn-sm" onClick={fetchData} style={{ marginLeft: 'auto' }}>Retry Connection</button>
            </div>
          </div>
        )}

        {/* View Header */}
        <div className="view-header">
          <div className="view-title">
            {activeTab === 'dashboard' && (
              <>
                <h1>Workspace Overview</h1>
                <p>Real-time analytics and organization distributions.</p>
              </>
            )}
            {activeTab === 'employees' && (
              <>
                <h1>Employee Database</h1>
                <p>Manage and filter employee profiles and records.</p>
              </>
            )}
            {activeTab === 'departments' && (
              <>
                <h1>Department Registry</h1>
                <p>Configure company divisions and track workforce sizing.</p>
              </>
            )}
            {activeTab === 'roles' && (
              <>
                <h1>Role Catalogs</h1>
                <p>Manage job profiles, responsibilities, and base salaries.</p>
              </>
            )}
          </div>

          <div className="view-actions">
            {activeTab === 'employees' && (
              <button className="btn btn-primary" onClick={() => setEmployeeModal({ open: true, mode: 'add', data: null })}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Add Employee
              </button>
            )}
            {activeTab === 'departments' && (
              <button className="btn btn-primary" onClick={() => setDepartmentModal({ open: true, mode: 'add', data: null })}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Add Department
              </button>
            )}
            {activeTab === 'roles' && (
              <button className="btn btn-primary" onClick={() => setRoleModal({ open: true, mode: 'add', data: null })}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Add Role
              </button>
            )}
          </div>
        </div>

        {/* LOADING STATE */}
        {loading && employees.length === 0 && departments.length === 0 ? (
          <div className="flex-center" style={{ flexDirection: 'column', height: '50vh', gap: '1rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid rgba(255,255,255,0.05)',
              borderTop: '4px solid var(--accent-primary)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <p style={{ color: 'var(--text-secondary)' }}>Loading system records...</p>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <>
            {/* VIEW CONTENT: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <>
                {/* Stats Cards */}
                <div className="stats-grid">
                  <div className="glass-card">
                    <div className="stat-header">
                      <span>TOTAL EMPLOYEES</span>
                      <span>👥</span>
                    </div>
                    <div className="stat-value">{totalEmployeesCount}</div>
                    <div className="stat-footer">Active personnel</div>
                  </div>

                  <div className="glass-card">
                    <div className="stat-header">
                      <span>DEPARTMENTS</span>
                      <span>🏢</span>
                    </div>
                    <div className="stat-value">{totalDeptsCount}</div>
                    <div className="stat-footer" style={{ color: 'var(--accent-secondary)' }}>Structured divisions</div>
                  </div>

                  <div className="glass-card">
                    <div className="stat-header">
                      <span>JOB ROLES</span>
                      <span>🛡️</span>
                    </div>
                    <div className="stat-value">{totalRolesCount}</div>
                    <div className="stat-footer">Defined profiles</div>
                  </div>

                  <div className="glass-card">
                    <div className="stat-header">
                      <span>AVG BASE SALARY</span>
                      <span>💵</span>
                    </div>
                    <div className="stat-value" style={{ fontSize: '1.8rem', padding: '0.2rem 0' }}>{formatCurrency(avgSalary)}</div>
                    <div className="stat-footer">Per annum</div>
                  </div>
                </div>

                <div className="dashboard-grid">
                  {/* Left: Department Distribution List */}
                  <div className="glass-card">
                    <h3 style={{ fontWeight: '600', marginBottom: '1.25rem' }}>Workforce Distribution</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Employee ratios across corporate departments.</p>
                    
                    <div className="progress-list">
                      {departments.map(dept => {
                        const pct = totalEmployeesCount > 0 ? (dept.employeeCount / totalEmployeesCount) * 100 : 0;
                        return (
                          <div key={dept.id} className="progress-item">
                            <div className="progress-info">
                              <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{dept.name}</span>
                              <span style={{ color: 'var(--text-secondary)' }}>{dept.employeeCount} employee(s) ({pct.toFixed(0)}%)</span>
                            </div>
                            <div className="progress-bar-container">
                              <div className="progress-bar-fill" style={{ width: `${pct}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                      {departments.length === 0 && (
                        <p style={{ color: 'var(--text-muted)' }}>No departments available. Create one to begin seeding.</p>
                      )}
                    </div>
                  </div>

                  {/* Right: Payroll Overview */}
                  <div className="glass-card flex-center" style={{ flexDirection: 'column', textAlign: 'center', justifyContent: 'space-between', padding: '2rem 1.5rem' }}>
                    <div>
                      <span style={{ fontSize: '2.5rem' }}>📊</span>
                      <h3 style={{ fontWeight: '600', marginTop: '1rem', marginBottom: '0.5rem' }}>Annual Payroll Budget</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Combined annual salaries across all roles.</p>
                    </div>

                    <div style={{ margin: '2rem 0' }}>
                      <div style={{ fontSize: '2.4rem', fontWeight: '700', color: 'var(--accent-primary)' }}>{formatCurrency(annualPayroll)}</div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Target budget utilization</p>
                    </div>

                    <div style={{ width: '100%', background: 'rgba(255,255,255,0.03)', padding: '0.8rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <span>Highest Base Pay:</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                          {formatCurrency(roles.length > 0 ? Math.max(...roles.map(r => r.baseSalary)) : 0)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                        <span>Lowest Base Pay:</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                          {formatCurrency(roles.length > 0 ? Math.min(...roles.map(r => r.baseSalary)) : 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* VIEW CONTENT: EMPLOYEES */}
            {activeTab === 'employees' && (
              <>
                {/* Search / Filters */}
                <div className="filter-bar">
                  <div className="search-input">
                    <input 
                      type="text" 
                      placeholder="Search by first, last name, or email..." 
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                    />
                  </div>
                  
                  <div className="filter-select">
                    <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                      <option value="">All Departments</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-select">
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                      <option value="">All Roles</option>
                      {roles.map(role => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </select>
                  </div>

                  {(searchKeyword || deptFilter || roleFilter) && (
                    <button className="btn btn-secondary" onClick={() => { setSearchKeyword(''); setDeptFilter(''); setRoleFilter(''); }}>
                      Clear
                    </button>
                  )}
                </div>

                {/* Table */}
                <div className="table-container glass-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Phone</th>
                        <th>Hire Date</th>
                        <th>Department</th>
                        <th>Role</th>
                        <th>Salary</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map(emp => (
                        <tr key={emp.id}>
                          <td>
                            <div className="employee-profile">
                              <div className="employee-avatar">{emp.firstName[0]}{emp.lastName[0]}</div>
                              <div>
                                <div className="employee-name">{emp.firstName} {emp.lastName}</div>
                                <div className="employee-email">{emp.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{emp.phoneNumber || '—'}</td>
                          <td style={{ color: 'var(--text-secondary)' }}>{emp.hireDate}</td>
                          <td>
                            <span className="badge badge-dept">{emp.departmentName}</span>
                          </td>
                          <td>
                            <span className="badge badge-role">{emp.roleName}</span>
                          </td>
                          <td style={{ fontWeight: '500' }}>{formatCurrency(emp.baseSalary)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn btn-secondary btn-sm"
                                onClick={() => setEmployeeModal({ open: true, mode: 'edit', data: emp })}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn btn-danger btn-sm"
                                onClick={() => handleEmployeeDelete(emp.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {employees.length === 0 && (
                        <tr>
                          <td colSpan="7">
                            <div className="empty-state">
                              <span>🔍</span>
                              <h3>No Employees Found</h3>
                              <p style={{ marginTop: '0.25rem' }}>No employee records match the selected filters or exist in the system.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* VIEW CONTENT: DEPARTMENTS */}
            {activeTab === 'departments' && (
              <>
                <div className="table-container glass-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Department Name</th>
                        <th>Description</th>
                        <th style={{ textAlign: 'center' }}>Staff Size</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {departments.map(dept => (
                        <tr key={dept.id}>
                          <td style={{ fontWeight: '600' }}>{dept.name}</td>
                          <td style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>{dept.description || 'No description provided.'}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className="badge badge-dept" style={{ minWidth: '40px', justifyContent: 'center' }}>
                              {dept.employeeCount}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn btn-secondary btn-sm"
                                onClick={() => setDepartmentModal({ open: true, mode: 'edit', data: dept })}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDepartmentDelete(dept)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {departments.length === 0 && (
                        <tr>
                          <td colSpan="4">
                            <div className="empty-state">
                              <span>🏢</span>
                              <h3>No Departments Registered</h3>
                              <p style={{ marginTop: '0.25rem' }}>Register a department to begin structuring your workforce.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* VIEW CONTENT: ROLES */}
            {activeTab === 'roles' && (
              <>
                <div className="table-container glass-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Role Title</th>
                        <th>Description</th>
                        <th>Base Salary</th>
                        <th style={{ textAlign: 'center' }}>Employees</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roles.map(role => (
                        <tr key={role.id}>
                          <td style={{ fontWeight: '600' }}>{role.name}</td>
                          <td style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>{role.description || 'No description provided.'}</td>
                          <td style={{ fontWeight: '500', color: 'var(--accent-primary)' }}>{formatCurrency(role.baseSalary)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className="badge badge-role" style={{ minWidth: '40px', justifyContent: 'center' }}>
                              {role.employeeCount}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn btn-secondary btn-sm"
                                onClick={() => setRoleModal({ open: true, mode: 'edit', data: role })}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn btn-danger btn-sm"
                                onClick={() => handleRoleDelete(role)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {roles.length === 0 && (
                        <tr>
                          <td colSpan="5">
                            <div className="empty-state">
                              <span>🛡️</span>
                              <h3>No Job Roles Available</h3>
                              <p style={{ marginTop: '0.25rem' }}>Create job roles before adding employees.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

      </main>

      {/* --- MODALS --- */}

      {/* Employee Modal */}
      <div className={`modal-overlay ${employeeModal.open ? 'open' : ''}`}>
        <div className="modal-content glass-card">
          <div className="modal-header">
            <h2>{employeeModal.mode === 'add' ? 'Register New Employee' : 'Modify Employee Profile'}</h2>
            <button className="modal-close" onClick={() => setEmployeeModal({ open: false, mode: 'add', data: null })}>&times;</button>
          </div>
          <form onSubmit={handleEmployeeSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>First Name*</label>
                <input 
                  type="text" 
                  name="firstName" 
                  required
                  defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.firstName : ''}
                />
                {validationErrors.firstName && <span className="form-error">{validationErrors.firstName}</span>}
              </div>

              <div className="form-group">
                <label>Last Name*</label>
                <input 
                  type="text" 
                  name="lastName" 
                  required
                  defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.lastName : ''}
                />
                {validationErrors.lastName && <span className="form-error">{validationErrors.lastName}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Email Address*</label>
              <input 
                type="email" 
                name="email" 
                required
                defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.email : ''}
              />
              {validationErrors.email && <span className="form-error">{validationErrors.email}</span>}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="text" 
                  name="phoneNumber" 
                  placeholder="e.g. 555-0199"
                  defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.phoneNumber : ''}
                />
                {validationErrors.phoneNumber && <span className="form-error">{validationErrors.phoneNumber}</span>}
              </div>

              <div className="form-group">
                <label>Hire Date*</label>
                <input 
                  type="date" 
                  name="hireDate" 
                  required
                  defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.hireDate : new Date().toISOString().split('T')[0]}
                />
                {validationErrors.hireDate && <span className="form-error">{validationErrors.hireDate}</span>}
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Department Assignment*</label>
                <select 
                  name="departmentId" 
                  required
                  defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.departmentId : ''}
                >
                  <option value="" disabled>Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
                {validationErrors.departmentId && <span className="form-error">{validationErrors.departmentId}</span>}
              </div>

              <div className="form-group">
                <label>Job Role Designation*</label>
                <select 
                  name="roleId" 
                  required
                  defaultValue={employeeModal.mode === 'edit' ? employeeModal.data.roleId : ''}
                >
                  <option value="" disabled>Select Role</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.id}>{role.name} ({formatCurrency(role.baseSalary)})</option>
                  ))}
                </select>
                {validationErrors.roleId && <span className="form-error">{validationErrors.roleId}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setEmployeeModal({ open: false, mode: 'add', data: null })}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Profile</button>
            </div>
          </form>
        </div>
      </div>

      {/* Department Modal */}
      <div className={`modal-overlay ${departmentModal.open ? 'open' : ''}`}>
        <div className="modal-content glass-card">
          <div className="modal-header">
            <h2>{departmentModal.mode === 'add' ? 'Create Department' : 'Modify Department Details'}</h2>
            <button className="modal-close" onClick={() => setDepartmentModal({ open: false, mode: 'add', data: null })}>&times;</button>
          </div>
          <form onSubmit={handleDepartmentSubmit}>
            <div className="form-group">
              <label>Department Name*</label>
              <input 
                type="text" 
                name="name" 
                required 
                placeholder="e.g. Research & Development"
                defaultValue={departmentModal.mode === 'edit' ? departmentModal.data.name : ''}
              />
              {validationErrors.name && <span className="form-error">{validationErrors.name}</span>}
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea 
                name="description" 
                rows="3" 
                placeholder="Brief summary of department's purpose..."
                defaultValue={departmentModal.mode === 'edit' ? departmentModal.data.description : ''}
              ></textarea>
              {validationErrors.description && <span className="form-error">{validationErrors.description}</span>}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setDepartmentModal({ open: false, mode: 'add', data: null })}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Department</button>
            </div>
          </form>
        </div>
      </div>

      {/* Role Modal */}
      <div className={`modal-overlay ${roleModal.open ? 'open' : ''}`}>
        <div className="modal-content glass-card">
          <div className="modal-header">
            <h2>{roleModal.mode === 'add' ? 'Create Job Role' : 'Modify Role Details'}</h2>
            <button className="modal-close" onClick={() => setRoleModal({ open: false, mode: 'add', data: null })}>&times;</button>
          </div>
          <form onSubmit={handleRoleSubmit}>
            <div className="form-group">
              <label>Role Title*</label>
              <input 
                type="text" 
                name="name" 
                required 
                placeholder="e.g. Lead System Architect"
                defaultValue={roleModal.mode === 'edit' ? roleModal.data.name : ''}
              />
              {validationErrors.name && <span className="form-error">{validationErrors.name}</span>}
            </div>

            <div className="form-group">
              <label>Base Salary (USD/yr)*</label>
              <input 
                type="number" 
                name="baseSalary" 
                required 
                min="1000"
                placeholder="e.g. 95000"
                defaultValue={roleModal.mode === 'edit' ? roleModal.data.baseSalary : ''}
              />
              {validationErrors.baseSalary && <span className="form-error">{validationErrors.baseSalary}</span>}
            </div>

            <div className="form-group">
              <label>Role Description</label>
              <textarea 
                name="description" 
                rows="3" 
                placeholder="Summary of responsibilities..."
                defaultValue={roleModal.mode === 'edit' ? roleModal.data.description : ''}
              ></textarea>
              {validationErrors.description && <span className="form-error">{validationErrors.description}</span>}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setRoleModal({ open: false, mode: 'add', data: null })}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Role</button>
            </div>
          </form>
        </div>
      </div>

      {/* Toast notifications */}
      {toast.show && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.type === 'success' ? '✅' : '❌'}</span>
          <span>{toast.message}</span>
        </div>
      )}

    </div>
  );
}
