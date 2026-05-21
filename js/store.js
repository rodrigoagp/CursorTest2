/**
 * Personal Finance — data store (localStorage)
 */

(function (global) {
  "use strict";

  const STORAGE_KEY = "pf_finance_data";

  const DEFAULT_CATEGORIES = [
    { id: "salary", name: "Salary", icon: "💰", color: "green", type: "income" },
    { id: "food", name: "Food", icon: "🍽", color: "orange", type: "expense" },
    { id: "rent", name: "Rent", icon: "🏠", color: "purple", type: "expense" },
    { id: "transport", name: "Transport", icon: "🚗", color: "blue", type: "expense" },
    { id: "shopping", name: "Shopping", icon: "🛍", color: "pink", type: "expense" },
    { id: "subscriptions", name: "Subscriptions", icon: "📱", color: "teal", type: "expense" },
    { id: "savings", name: "Savings", icon: "🏦", color: "green", type: "both" },
    { id: "other", name: "Other", icon: "📋", color: "blue", type: "both" },
  ];

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }

  function sampleTransactions() {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();

    function dateInMonth(day) {
      return new Date(year, month, day).toISOString().slice(0, 10);
    }

    return [
      { id: crypto.randomUUID(), title: "Monthly Salary", amount: 5200, category: "salary", date: dateInMonth(1), type: "income" },
      { id: crypto.randomUUID(), title: "Freelance Project", amount: 850, category: "salary", date: dateInMonth(12), type: "income" },
      { id: crypto.randomUUID(), title: "Apartment Rent", amount: 1450, category: "rent", date: dateInMonth(1), type: "expense" },
      { id: crypto.randomUUID(), title: "Whole Foods", amount: 127.45, category: "food", date: daysAgo(2), type: "expense" },
      { id: crypto.randomUUID(), title: "Uber Rides", amount: 48.2, category: "transport", date: daysAgo(4), type: "expense" },
      { id: crypto.randomUUID(), title: "Netflix + Spotify", amount: 24.98, category: "subscriptions", date: dateInMonth(5), type: "expense" },
      { id: crypto.randomUUID(), title: "New Sneakers", amount: 189, category: "shopping", date: daysAgo(6), type: "expense" },
      { id: crypto.randomUUID(), title: "Emergency Fund", amount: 500, category: "savings", date: dateInMonth(15), type: "expense" },
      { id: crypto.randomUUID(), title: "Coffee Shop", amount: 18.5, category: "food", date: daysAgo(1), type: "expense" },
      { id: crypto.randomUUID(), title: "Gas Station", amount: 52.3, category: "transport", date: daysAgo(8), type: "expense" },
      { id: crypto.randomUUID(), title: "Dinner Out", amount: 86.4, category: "food", date: daysAgo(3), type: "expense" },
      { id: crypto.randomUUID(), title: "Amazon Order", amount: 64.99, category: "shopping", date: daysAgo(5), type: "expense" },
      { id: crypto.randomUUID(), title: "Gym Membership", amount: 39.99, category: "subscriptions", date: dateInMonth(8), type: "expense" },
      { id: crypto.randomUUID(), title: "Miscellaneous", amount: 25, category: "other", date: daysAgo(7), type: "expense" },
    ];
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        return {
          categories: data.categories || DEFAULT_CATEGORIES,
          transactions: data.transactions || [],
        };
      }
    } catch (_) {
      /* fall through to sample data */
    }

    return {
      categories: DEFAULT_CATEGORIES,
      transactions: sampleTransactions(),
    };
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getCategoryById(categories, id) {
    return categories.find((c) => c.id === id);
  }

  function getCurrentMonthTransactions(transactions) {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return transactions.filter((t) => {
      const d = new Date(t.date + "T12:00:00");
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }

  function sumByType(transactions, type) {
    return transactions
      .filter((t) => t.type === type)
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  function computeStats(transactions) {
    const monthly = getCurrentMonthTransactions(transactions);
    const income = sumByType(monthly, "income");
    const expenses = sumByType(monthly, "expense");
    const allIncome = sumByType(transactions, "income");
    const allExpenses = sumByType(transactions, "expense");
    const balance = allIncome - allExpenses;
    const savings = income - expenses;

    return { balance, income, expenses, savings, monthly };
  }

  function expensesByCategory(transactions) {
    const monthly = getCurrentMonthTransactions(transactions);
    const map = {};
    monthly
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      });
    return map;
  }

  function monthlyTrend(transactions, months = 6) {
    const result = [];
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      const label = d.toLocaleDateString("en-US", { month: "short" });
      const inMonth = transactions.filter((t) => {
        const td = new Date(t.date + "T12:00:00");
        return td.getMonth() === month && td.getFullYear() === year;
      });
      result.push({
        label,
        income: sumByType(inMonth, "income"),
        expenses: sumByType(inMonth, "expense"),
      });
    }
    return result;
  }

  global.FinanceStore = {
    STORAGE_KEY,
    DEFAULT_CATEGORIES,
    load,
    save,
    getCategoryById,
    getCurrentMonthTransactions,
    computeStats,
    expensesByCategory,
    monthlyTrend,
    todayISO,
  };
})(window);
