"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Home,
  Plus,
  BarChart2,
  ShoppingCart,
  Coffee,
  Wallet,
  TrendingUp,
  Target,
  AlertCircle,
  Edit2,
  Trash2,
  CheckCircle,
  X,
  RefreshCw,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useRouter } from "next/navigation";
import { useUser } from "../components/UserProvider";
import {
  ApiTransaction,
  CurrentBudget,
  getTransactions,
  getCurrentBudget,
  updateCurrentBudget,
  createTransaction,
  deleteTransaction,
} from "@/lib/api";

function getCategoryIcon(category: string, type: "income" | "expense") {
  if (type === "income") {
    return <TrendingUp className="w-5 h-5 text-green-600" />;
  }
  const lower = category.toLowerCase();
  if (lower.includes("food") || lower.includes("coffee")) {
    return <Coffee className="w-5 h-5 text-amber-600" />;
  }
  if (lower.includes("shop") || lower.includes("store")) {
    return <ShoppingCart className="w-5 h-5 text-purple-600" />;
  }
  if (lower.includes("transport") || lower.includes("gas")) {
    return <Home className="w-5 h-5 text-blue-600" />;
  }
  return <Wallet className="w-5 h-5 text-red-600" />;
}

export default function BudgetTracker() {
  const router = useRouter();
  const { avatarSrc } = useUser();

  const [budget, setBudget] = useState<CurrentBudget>({
    month: "Current Month",
    used: 0,
    limit: 2000,
  });
  const [transactions, setTransactions] = useState<ApiTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [newBudgetLimit, setNewBudgetLimit] = useState("2000");
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [txSubmitting, setTxSubmitting] = useState(false);

  // New transaction form
  const [txForm, setTxForm] = useState({
    description: "",
    amount: "",
    type: "expense" as "income" | "expense",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "Credit Card",
    status: "completed" as "completed" | "pending" | "failed",
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedBudget, fetchedTx] = await Promise.all([
        getCurrentBudget(),
        getTransactions(),
      ]);

      if (fetchedBudget) {
        setBudget(fetchedBudget);
        setNewBudgetLimit(String(fetchedBudget.limit || 2000));
      }
      setTransactions(fetchedTx);
    } catch (err) {
      console.error("Failed to load budget data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute live financial totals from actual transactions
  const totalIncome = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [transactions]
  );

  const totalExpenses = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [transactions]
  );

  const netBalance = totalIncome - totalExpenses;

  // Real budget usage (based on real expense records or budget.used)
  const actualBudgetUsed = totalExpenses > 0 ? totalExpenses : budget.used;
  const budgetUsage = budget.limit > 0 ? (actualBudgetUsed / budget.limit) * 100 : 0;
  const isOverBudget = budgetUsage > 100;

  // Handle Budget Limit Update
  const handleSaveBudgetLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(newBudgetLimit);
    if (isNaN(limitNum) || limitNum <= 0) return;

    try {
      const updated = await updateCurrentBudget({
        limit: limitNum,
        used: actualBudgetUsed,
        month: budget.month || "Current Month",
      });
      setBudget(updated);
      setIsBudgetModalOpen(false);
    } catch (err) {
      console.error("Failed to update budget limit:", err);
    }
  };

  // Handle Create Transaction
  const handleAddTransactionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(txForm.amount);
    if (!txForm.description.trim() || isNaN(amountNum) || amountNum <= 0) return;

    setTxSubmitting(true);
    try {
      const refId = `REF-${Math.floor(100 + Math.random() * 900)}`;
      const created = await createTransaction({
        description: txForm.description.trim(),
        amount: amountNum,
        type: txForm.type,
        category: txForm.category,
        date: txForm.date,
        status: txForm.status,
        paymentMethod: txForm.paymentMethod,
        reference: refId,
      });

      setTransactions((prev) => [created, ...prev]);

      // If it was an expense, update the budget.used
      if (txForm.type === "expense") {
        const nextUsed = actualBudgetUsed + amountNum;
        await updateCurrentBudget({ used: nextUsed, limit: budget.limit });
        setBudget((b) => ({ ...b, used: nextUsed }));
      }

      setIsAddTxModalOpen(false);
      setTxForm({
        description: "",
        amount: "",
        type: "expense",
        category: "Food",
        date: new Date().toISOString().split("T")[0],
        paymentMethod: "Credit Card",
        status: "completed",
      });
    } catch (err) {
      console.error("Failed to add transaction:", err);
    } finally {
      setTxSubmitting(false);
    }
  };

  // Handle Delete Transaction
  const handleDeleteTx = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    try {
      await deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Failed to delete transaction:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />

      <div className="flex-1">
        {/* Header */}
        <header className="page-header border-b border-gray-200 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Budget Tracker</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Live MongoDB-synced financial monitoring and expense controls.
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={loadData}
                  title="Refresh data"
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition"
                >
                  <RefreshCw className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`} />
                </button>
                <button
                  onClick={() => router.push("/profile")}
                  className="w-10 h-10 rounded-full overflow-hidden shadow hover:scale-105 transition-transform"
                >
                  <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Wallet className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Net Balance</h3>
              <p
                className={`text-3xl font-extrabold ${
                  netBalance >= 0 ? "text-blue-600" : "text-red-600"
                }`}
              >
                ETB {netBalance.toFixed(2)}
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Total Income</h3>
              <p className="text-3xl font-extrabold text-green-600">
                ETB {totalIncome.toFixed(2)}
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <ShoppingCart className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Total Expenses</h3>
              <p className="text-3xl font-extrabold text-red-600">
                ETB {totalExpenses.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Budget Progress Card */}
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {budget.month || "Current Month"} Budget
                  </h2>
                  <p className="text-xs text-gray-500">
                    Target ceiling: ETB {budget.limit.toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBudgetModalOpen(true)}
                className="flex items-center gap-2 text-sm bg-purple-50 text-purple-700 hover:bg-purple-100 px-4 py-2 rounded-lg font-medium transition"
              >
                <Edit2 className="w-4 h-4" />
                Edit Monthly Limit
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm font-medium text-gray-700">
                <span>Total Spent</span>
                <span>
                  ETB {actualBudgetUsed.toFixed(2)} / ETB {budget.limit.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isOverBudget ? "bg-red-500" : budgetUsage > 80 ? "bg-amber-500" : "bg-blue-600"
                  }`}
                  style={{ width: `${Math.min(budgetUsage, 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span
                  className={`font-semibold ${
                    isOverBudget
                      ? "text-red-600"
                      : budgetUsage > 80
                      ? "text-amber-600"
                      : "text-gray-600"
                  }`}
                >
                  {budgetUsage.toFixed(1)}% of limit consumed
                </span>
                {isOverBudget ? (
                  <span className="text-sm font-semibold text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Over limit by ETB {(actualBudgetUsed - budget.limit).toFixed(2)}!
                  </span>
                ) : (
                  <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    ETB {(budget.limit - actualBudgetUsed).toFixed(2)} remaining
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Real Transactions Section */}
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-lg text-green-600">
                  <BarChart2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Recent Transactions</h2>
                  <p className="text-xs text-gray-500">Live transaction history</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddTxModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                Add Transaction
              </button>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Loading transactions...</div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <Wallet className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 font-medium">No transactions recorded yet</p>
                <button
                  onClick={() => setIsAddTxModalOpen(true)}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Record your first transaction
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {transactions.slice(0, 8).map((tx) => (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between py-3.5 px-2 hover:bg-gray-50 rounded-lg transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="p-2.5 bg-gray-100 rounded-lg">
                        {getCategoryIcon(tx.category, tx.type)}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">{tx.description}</h4>
                        <p className="text-xs text-gray-500">
                          {tx.category} • {tx.date} • {tx.paymentMethod}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p
                          className={`text-sm font-bold ${
                            tx.type === "income" ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {tx.type === "income" ? "+" : "-"}ETB {Number(tx.amount).toFixed(2)}
                        </p>
                        <span className="text-[11px] uppercase tracking-wider text-gray-400">
                          {tx.status}
                        </span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteTx(tx._id, e)}
                        title="Delete transaction"
                        className="text-gray-400 hover:text-red-600 p-1 rounded transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Action Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:border-blue-300 hover:shadow-md transition cursor-pointer flex items-center gap-4"
              onClick={() => router.push("/Transaction")}
            >
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                <Plus className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Full Transaction Ledger</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Filter, search, and manage complete transaction records.
                </p>
              </div>
            </div>

            <div
              className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:border-green-300 hover:shadow-md transition cursor-pointer flex items-center gap-4"
              onClick={() => router.push("/SpendingAnalysis")}
            >
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                <BarChart2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Spending Analysis</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Visual breakdown of your expenses by category and month.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Edit Budget Limit Modal */}
      {isBudgetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Set Monthly Budget Limit</h3>
              <button
                onClick={() => setIsBudgetModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBudgetLimit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget Limit (ETB)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newBudgetLimit}
                  onChange={(e) => setNewBudgetLimit(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-gray-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  placeholder="e.g. 2500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBudgetModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium shadow-sm transition"
                >
                  Save Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Transaction Modal */}
      {isAddTxModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Record Transaction</h3>
              <button
                onClick={() => setIsAddTxModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddTransactionSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                  Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTxForm((f) => ({ ...f, type: "expense" }))}
                    className={`py-2 text-sm font-medium rounded-lg border transition ${
                      txForm.type === "expense"
                        ? "bg-red-50 border-red-500 text-red-700"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxForm((f) => ({ ...f, type: "income" }))}
                    className={`py-2 text-sm font-medium rounded-lg border transition ${
                      txForm.type === "income"
                        ? "bg-green-50 border-green-500 text-green-700"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={txForm.description}
                  onChange={(e) => setTxForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="e.g. Textbooks, Groceries, Tutoring"
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Amount (ETB)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txForm.amount}
                    onChange={(e) => setTxForm((f) => ({ ...f, amount: e.target.value }))}
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={txForm.category}
                    onChange={(e) => setTxForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Food">Food & Dining</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Education">Education</option>
                    <option value="Salary">Salary / Allowance</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={txForm.date}
                    onChange={(e) => setTxForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    Payment Method
                  </label>
                  <select
                    value={txForm.paymentMethod}
                    onChange={(e) => setTxForm((f) => ({ ...f, paymentMethod: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Telebirr / Mobile">Mobile Pay</option>
                    <option value="Direct Deposit">Direct Deposit</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddTxModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={txSubmitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium shadow-sm transition"
                >
                  {txSubmitting ? "Saving..." : "Add Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}