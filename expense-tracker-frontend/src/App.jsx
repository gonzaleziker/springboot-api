import { useState, useEffect } from 'react';
import { authAPI, expensesAPI, categoriesAPI } from './api';

function App() {
  const [user, setUser] = useState(null);
  const [isLoginView, setIsLoginView] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [expenseForm, setExpenseForm] = useState({ amount: '', description: '', categoryId: '' });
  const [categoryForm, setCategoryForm] = useState({ name: '' });
  
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchExpenses();
      fetchCategories();
      fetchSummary();
    }
  }, [user]);

  const fetchExpenses = async () => {
    try {
      const response = await expensesAPI.getAll();
      setExpenses(response.data);
    } catch (err) {
      console.error('Failed to fetch expenses');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await expensesAPI.getMonthlySummary();
      setSummary(response.data);
    } catch (err) {
      console.error('Failed to fetch summary');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = isLoginView 
        ? await authAPI.login({ email: authForm.email, password: authForm.password })
        : await authAPI.register(authForm);

      const { token, ...userData } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setExpenses([]);
    setCategories([]);
    setSummary(null);
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = {
        amount: parseFloat(expenseForm.amount),
        description: expenseForm.description,
        categoryId: parseInt(expenseForm.categoryId),
        date: new Date().toISOString().split('T')[0]
      };

      if (editingExpense) {
        await expensesAPI.update(editingExpense.id, data);
      } else {
        await expensesAPI.create(data);
      }

      setShowExpenseModal(false);
      setExpenseForm({ amount: '', description: '', categoryId: '' });
      setEditingExpense(null);
      fetchExpenses();
      fetchSummary();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!confirm('Delete this expense?')) return;
    
    try {
      await expensesAPI.delete(id);
      fetchExpenses();
      fetchSummary();
    } catch (err) {
      console.error('Failed to delete expense');
    }
  };

  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    setExpenseForm({
      amount: expense.amount,
      description: expense.description,
      categoryId: expense.category?.id || ''
    });
    setShowExpenseModal(true);
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await categoriesAPI.create(categoryForm);
      setShowCategoryModal(false);
      setCategoryForm({ name: '' });
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    
    try {
      await categoriesAPI.delete(id);
      fetchCategories();
    } catch (err) {
      console.error('Failed to delete category');
    }
  };

  if (!user) {
    return (
      <div className="app">
        <header className="header">
          <div className="header-content">
            <div className="logo">
              <span>💰</span> Expense Tracker
            </div>
          </div>
        </header>

        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h2>{isLoginView ? 'Welcome Back' : 'Create Account'}</h2>
              <p>{isLoginView ? 'Sign in to track your expenses' : 'Start tracking your expenses today'}</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleAuth}>
              {!isLoginView && (
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    required
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  required
                  placeholder="john@example.com"
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  required
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? 'Please wait...' : isLoginView ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="auth-toggle">
              {isLoginView ? "Don't have an account? " : "Already have an account? "}
              <button type="button" onClick={() => {
                setIsLoginView(!isLoginView);
                setError('');
              }}>
                {isLoginView ? 'Sign Up' : 'Sign In'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <span>💰</span> Expense Tracker
          </div>
          <nav className="header-nav">
            <span className="user-info">Welcome, {user.name}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
          </nav>
        </div>
      </header>

      <main className="main">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total This Month</h3>
            <div className="value negative">
              ${summary?.totalAmount?.toFixed(2) || '0.00'}
            </div>
          </div>
          <div className="stat-card">
            <h3>Highest Category</h3>
            <div className="value">{summary?.highestCategory || 'N/A'}</div>
          </div>
          <div className="stat-card">
            <h3>Daily Average</h3>
            <div className="value">
              ${summary?.averageDailyExpense?.toFixed(2) || '0.00'}
            </div>
          </div>
        </div>

        <div className="dashboard">
          <div className="card">
            <div className="card-header">
              <h3>Recent Expenses</h3>
              <button className="btn btn-primary" onClick={() => {
                setEditingExpense(null);
                setExpenseForm({ amount: '', description: '', categoryId: '' });
                setShowExpenseModal(true);
              }}>
                + Add
              </button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {expenses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <h4>No expenses yet</h4>
                  <p>Add your first expense to get started</p>
                </div>
              ) : (
                expenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="expense-item">
                    <div className="expense-info">
                      <span className="expense-description">{expense.description}</span>
                      <span className="expense-category">
                        <span className="category-badge">{expense.category?.name || 'Uncategorized'}</span>
                        {new Date(expense.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="expense-actions">
                      <button className="icon-btn" onClick={() => handleEditExpense(expense)}>✏️</button>
                      <button className="icon-btn delete" onClick={() => handleDeleteExpense(expense.id)}>🗑️</button>
                    </div>
                    <span className="expense-amount">${expense.amount.toFixed(2)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Categories</h3>
              <button className="btn btn-primary" onClick={() => {
                setCategoryForm({ name: '' });
                setShowCategoryModal(true);
              }}>
                + Add
              </button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {categories.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🏷️</div>
                  <h4>No categories yet</h4>
                  <p>Create categories to organize expenses</p>
                </div>
              ) : (
                categories.map((category) => (
                  <div key={category.id} className="expense-item">
                    <span className="expense-description">{category.name}</span>
                    <button className="icon-btn delete" onClick={() => handleDeleteCategory(category.id)}>🗑️</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {showExpenseModal && (
        <div className="modal-overlay" onClick={() => setShowExpenseModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingExpense ? 'Edit Expense' : 'Add Expense'}</h3>
              <button className="modal-close" onClick={() => setShowExpenseModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateExpense}>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  required
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  required
                  placeholder="Lunch at restaurant"
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={expenseForm.categoryId}
                  onChange={(e) => setExpenseForm({ ...expenseForm, categoryId: e.target.value })}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowExpenseModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCategoryModal && (
        <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Category</h3>
              <button className="modal-close" onClick={() => setShowCategoryModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateCategory}>
              <div className="form-group">
                <label>Category Name</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  required
                  placeholder="Food, Transport, etc."
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCategoryModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
