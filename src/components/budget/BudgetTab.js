import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useBudget } from '../../hooks';
import { Button, Modal, Input, Select, Spinner, EmptyState } from '../ui';
import { BUDGET_CATEGORIES, CATEGORY_COLORS, formatCurrency } from '../../utils';

export default function BudgetTab({ trip }) {
  const { items, stats, loading, addItem, updateItem, deleteItem } = useBudget(trip.id);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const currency = trip.currency || 'USD';
  const spent = stats.total;
  const budget = trip.budget || 0;
  const remaining = budget - spent;
  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

  const chartData = Object.entries(stats.byCategory).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1), value,
  }));

  const handleSubmit = async (form) => {
    if (editing?.id) await updateItem(editing.id, form);
    else await addItem(form);
    setShowModal(false);
    setEditing(null);
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Budget Tracker</h2>
        <Button onClick={() => { setEditing(null); setShowModal(true); }}>+ Add Expense</Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard label="Total Budget" value={formatCurrency(budget, currency)} color="text-gray-900" icon="💰" />
        <SummaryCard label="Spent" value={formatCurrency(spent, currency)} color="text-red-600" icon="💸" />
        <SummaryCard label="Remaining" value={formatCurrency(remaining, currency)} color={remaining < 0 ? 'text-red-600' : 'text-green-600'} icon="🏦" />
      </div>

      {/* Progress bar */}
      {budget > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-gray-700">Budget Used</span>
            <span className={`font-bold ${percentage >= 90 ? 'text-red-600' : percentage >= 70 ? 'text-yellow-600' : 'text-green-600'}`}>
              {percentage.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${percentage >= 90 ? 'bg-red-500' : percentage >= 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        {chartData.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[entry.name.toLowerCase()] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Expense list */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Expenses</h3>
          {items.length === 0 ? (
            <EmptyState icon="💳" title="No expenses yet" description="Track your spending by adding expenses." />
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {items.map(item => (
                <ExpenseRow
                  key={item.id}
                  item={item}
                  currency={currency}
                  onEdit={() => { setEditing(item); setShowModal(true); }}
                  onDelete={() => deleteItem(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <ExpenseModal
          isOpen={showModal}
          onClose={() => { setShowModal(false); setEditing(null); }}
          initialData={editing || { title: '', amount: '', category: 'other', notes: '' }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

function SummaryCard({ label, value, color, icon }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <div className="text-xl mb-1">{icon}</div>
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function ExpenseRow({ item, currency, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 group transition-colors">
      <span className="text-lg flex-shrink-0">
        {/* Category color dot */}
        <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#6b7280' }} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
        <p className="text-xs text-gray-500 capitalize">{item.category}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-gray-900">{formatCurrency(item.amount, currency)}</span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-1 hover:bg-gray-200 rounded text-xs">✏️</button>
          <button onClick={onDelete} className="p-1 hover:bg-red-100 rounded text-xs text-red-400">🗑️</button>
        </div>
      </div>
    </div>
  );
}

function ExpenseModal({ isOpen, onClose, initialData, onSubmit }) {
  const [form, setForm] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try { await onSubmit({ ...form, amount: Number(form.amount) }); } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData?.id ? 'Edit Expense' : 'Add Expense'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Title *" name="title" value={form.title} onChange={handleChange} required placeholder="Hotel Booking" />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Amount *" name="amount" type="number" step="0.01" value={form.amount} onChange={handleChange} required placeholder="150" />
          <Select label="Category" name="category" value={form.category} onChange={handleChange}
            options={BUDGET_CATEGORIES.map(c => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))} />
        </div>
        <Input label="Notes" name="notes" value={form.notes || ''} onChange={handleChange} placeholder="Optional note..." />
        <div className="flex gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button type="submit" loading={loading} className="flex-1">Save</Button>
        </div>
      </form>
    </Modal>
  );
}
