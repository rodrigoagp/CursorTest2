/**
 * Personal Finance — app logic
 */

(function () {
  "use strict";

  const { load, save, getCategoryById, computeStats, expensesByCategory, monthlyTrend, todayISO } =
    FinanceStore;
  const { drawBarChart, drawDonutChart } = FinanceCharts;

  let state = load();
  let editingId = null;
  let deletingId = null;
  let activeView = "dashboard";

  const els = {
    views: document.querySelectorAll(".view"),
    navBtns: document.querySelectorAll(".finance-nav__btn"),
    statBalance: document.getElementById("stat-balance"),
    statIncome: document.getElementById("stat-income"),
    statExpenses: document.getElementById("stat-expenses"),
    statSavings: document.getElementById("stat-savings"),
    dashMonthLabel: document.getElementById("dash-month-label"),
    recentTransactions: document.getElementById("recent-transactions"),
    txTableBody: document.getElementById("transaction-table-body"),
    txCount: document.getElementById("tx-count"),
    txEmpty: document.getElementById("tx-empty"),
    txSearch: document.getElementById("tx-search"),
    txFilterType: document.getElementById("tx-filter-type"),
    txFilterCategory: document.getElementById("tx-filter-category"),
    categoryGrid: document.getElementById("category-grid"),
    chartBars: document.getElementById("chart-bars"),
    chartDonut: document.getElementById("chart-donut"),
    modal: document.getElementById("transaction-modal"),
    form: document.getElementById("transaction-form"),
    formCategory: document.getElementById("form-category"),
    formDate: document.getElementById("form-date"),
    modalTitle: document.getElementById("modal-title"),
    deleteModal: document.getElementById("delete-modal"),
    deleteText: document.getElementById("delete-text"),
    themeToggle: document.getElementById("theme-toggle"),
  };

  /* ── Formatting ── */
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  function formatMoney(n) {
    return currency.format(n);
  }

  function formatDate(iso) {
    return new Date(iso + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function currentMonthLabel() {
    return new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function persist() {
    save(state);
    render();
  }

  /* ── Navigation ── */
  function switchView(view) {
    activeView = view;
    els.views.forEach((v) => {
      const isActive = v.id === `view-${view}`;
      v.classList.toggle("view--active", isActive);
      v.hidden = !isActive;
    });
    els.navBtns.forEach((btn) => {
      btn.setAttribute("aria-current", btn.dataset.view === view ? "page" : "false");
    });
    if (view === "charts") {
      requestAnimationFrame(renderCharts);
    }
  }

  document.querySelectorAll("[data-view]").forEach((el) => {
    el.addEventListener("click", () => switchView(el.dataset.view));
  });

  document.querySelectorAll("[data-view-link]").forEach((el) => {
    el.addEventListener("click", () => switchView(el.dataset.viewLink));
  });

  /* ── Theme ── */
  const html = document.documentElement;

  function setTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (els.themeToggle) {
      els.themeToggle.textContent = theme === "dark" ? "☀" : "🌙";
      els.themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#0a0a12" : "#e8edf5";
    if (activeView === "charts") renderCharts();
  }

  const savedTheme = localStorage.getItem("pf_theme");
  if (savedTheme) setTheme(savedTheme);

  els.themeToggle?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("pf_theme", next);
  });

  /* ── Modal ── */
  function populateCategorySelect(selectEl, type) {
    selectEl.innerHTML = "";
    state.categories
      .filter((c) => c.type === type || c.type === "both" || !type)
      .forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = `${c.icon} ${c.name}`;
        selectEl.appendChild(opt);
      });
  }

  function openModal(transaction) {
    editingId = transaction?.id || null;
    els.modalTitle.textContent = editingId ? "Edit Transaction" : "Add Transaction";
    els.form.title.value = transaction?.title || "";
    els.form.amount.value = transaction?.amount || "";
    els.form.type.value = transaction?.type || "expense";
    els.form.date.value = transaction?.date || todayISO();
    populateCategorySelect(els.formCategory, els.form.type.value);
    els.form.category.value = transaction?.category || els.formCategory.options[0]?.value;
    els.modal.showModal();
  }

  function closeModal() {
    els.modal.close();
    editingId = null;
    els.form.reset();
  }

  document.getElementById("add-transaction-btn")?.addEventListener("click", () => openModal());
  document.getElementById("tx-empty-add")?.addEventListener("click", () => openModal());
  document.getElementById("modal-close")?.addEventListener("click", closeModal);
  document.getElementById("modal-cancel")?.addEventListener("click", closeModal);

  els.form.type.addEventListener("change", () => {
    populateCategorySelect(els.formCategory, els.form.type.value);
  });

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(els.form);
    const tx = {
      id: editingId || crypto.randomUUID(),
      title: fd.get("title").trim(),
      amount: parseFloat(fd.get("amount")),
      type: fd.get("type"),
      category: fd.get("category"),
      date: fd.get("date"),
    };

    if (editingId) {
      const idx = state.transactions.findIndex((t) => t.id === editingId);
      if (idx >= 0) state.transactions[idx] = tx;
    } else {
      state.transactions.unshift(tx);
    }

    closeModal();
    persist();
  });

  /* ── Delete ── */
  function openDeleteModal(id) {
    deletingId = id;
    const tx = state.transactions.find((t) => t.id === id);
    els.deleteText.textContent = tx
      ? `Delete "${tx.title}" (${formatMoney(tx.amount)})? This cannot be undone.`
      : "This action cannot be undone.";
    els.deleteModal.showModal();
  }

  function closeDeleteModal() {
    els.deleteModal.close();
    deletingId = null;
  }

  document.getElementById("delete-close")?.addEventListener("click", closeDeleteModal);
  document.getElementById("delete-cancel")?.addEventListener("click", closeDeleteModal);
  document.getElementById("delete-confirm")?.addEventListener("click", () => {
    if (deletingId) {
      state.transactions = state.transactions.filter((t) => t.id !== deletingId);
      closeDeleteModal();
      persist();
    }
  });

  /* ── Filters ── */
  function getFilteredTransactions() {
    const q = (els.txSearch?.value || "").toLowerCase();
    const typeFilter = els.txFilterType?.value || "all";
    const catFilter = els.txFilterCategory?.value || "all";

    return state.transactions
      .filter((t) => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false;
        if (catFilter !== "all" && t.category !== catFilter) return false;
        if (q && !t.title.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  els.txSearch?.addEventListener("input", renderTransactions);
  els.txFilterType?.addEventListener("change", renderTransactions);
  els.txFilterCategory?.addEventListener("change", renderTransactions);

  /* ── Render helpers ── */
  function renderTransactionRow(tx, compact) {
    const cat = getCategoryById(state.categories, tx.category);
    const sign = tx.type === "income" ? "+" : "−";
    const amountClass = tx.type === "income" ? "amount--income" : "amount--expense";

    if (compact) {
      return `
        <div class="tx-row tx-row--compact">
          <div class="tx-row__icon glass-icon glass-icon--tinted glass-icon--${cat?.color || "blue"}">${cat?.icon || "📋"}</div>
          <div class="tx-row__info">
            <span class="tx-row__title">${escapeHtml(tx.title)}</span>
            <span class="tx-row__meta">${cat?.name || tx.category} · ${formatDate(tx.date)}</span>
          </div>
          <span class="tx-row__amount ${amountClass}">${sign}${formatMoney(tx.amount)}</span>
        </div>`;
    }

    return `
      <tr data-id="${tx.id}">
        <td>
          <div class="tx-cell-title">
            <span class="tx-type-badge tx-type-badge--${tx.type}">${tx.type}</span>
            ${escapeHtml(tx.title)}
          </div>
        </td>
        <td><span class="tx-cat">${cat?.icon || ""} ${cat?.name || tx.category}</span></td>
        <td>${formatDate(tx.date)}</td>
        <td class="col-amount"><span class="${amountClass}">${sign}${formatMoney(tx.amount)}</span></td>
        <td class="col-actions">
          <button class="icon-btn" data-edit="${tx.id}" aria-label="Edit ${escapeHtml(tx.title)}">✎</button>
          <button class="icon-btn icon-btn--danger" data-delete="${tx.id}" aria-label="Delete ${escapeHtml(tx.title)}">🗑</button>
        </td>
      </tr>`;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function renderDashboard(stats) {
    els.statBalance.textContent = formatMoney(stats.balance);
    els.statIncome.textContent = formatMoney(stats.income);
    els.statExpenses.textContent = formatMoney(stats.expenses);
    els.statSavings.textContent = formatMoney(stats.savings);
    els.dashMonthLabel.textContent = currentMonthLabel();

    const recent = [...state.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);

    els.recentTransactions.innerHTML = recent.length
      ? recent.map((t) => renderTransactionRow(t, true)).join("")
      : `<div class="empty-state empty-state--inline"><p>No transactions yet</p></div>`;
  }

  function renderTransactions() {
    const filtered = getFilteredTransactions();
    els.txCount.textContent = `${filtered.length} transaction${filtered.length !== 1 ? "s" : ""}`;
    els.txEmpty.hidden = filtered.length > 0;
    els.txTableBody.innerHTML = filtered.map((t) => renderTransactionRow(t, false)).join("");

    els.txTableBody.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tx = state.transactions.find((t) => t.id === btn.dataset.edit);
        if (tx) openModal(tx);
      });
    });

    els.txTableBody.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", () => openDeleteModal(btn.dataset.delete));
    });
  }

  function renderCategories() {
    const stats = computeStats(state.transactions);
    const catTotals = expensesByCategory(state.transactions);

    els.categoryGrid.innerHTML = state.categories
      .map((cat) => {
        const total = catTotals[cat.id] || 0;
        const typeLabel = cat.type === "both" ? "Income & Expense" : cat.type.charAt(0).toUpperCase() + cat.type.slice(1);
        return `
          <div class="category-card glass glass--strong">
            <div class="category-card__icon glass-icon glass-icon--tinted glass-icon--${cat.color}">${cat.icon}</div>
            <div class="category-card__info">
              <h3 class="category-card__name">${cat.name}</h3>
              <span class="category-card__type">${typeLabel}</span>
            </div>
            <div class="category-card__stat">
              <span class="category-card__amount">${total > 0 ? formatMoney(total) : "—"}</span>
              <span class="category-card__hint">This month</span>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderFilterCategories() {
    if (!els.txFilterCategory) return;
    const current = els.txFilterCategory.value;
    els.txFilterCategory.innerHTML = '<option value="all">All categories</option>';
    state.categories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name;
      els.txFilterCategory.appendChild(opt);
    });
    els.txFilterCategory.value = current || "all";
  }

  function renderCharts() {
    const trend = monthlyTrend(state.transactions);
    drawBarChart(els.chartBars, trend);

    const byCat = expensesByCategory(state.transactions);
    const entries = Object.entries(byCat)
      .map(([id, value]) => ({ id, value }))
      .sort((a, b) => b.value - a.value);

    drawDonutChart(els.chartDonut, entries, state.categories);
  }

  function render() {
    const stats = computeStats(state.transactions);
    renderDashboard(stats);
    renderFilterCategories();
    renderTransactions();
    renderCategories();
    if (activeView === "charts") renderCharts();
  }

  /* ── Parallax (subtle) ── */
  const ambient = document.querySelector(".ambient__mesh");
  const orbs = document.querySelectorAll(".ambient__orb");

  if (ambient && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    document.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      ambient.style.transform = `scale(1.05) translate(${x * 8}px, ${y * 8}px)`;
      orbs.forEach((orb, i) => {
        orb.style.transform = `translate(${x * (i + 1) * 6}px, ${y * (i + 1) * 6}px)`;
      });
    });
  }

  window.addEventListener("resize", () => {
    if (activeView === "charts") renderCharts();
  });

  /* ── Init ── */
  if (!localStorage.getItem(FinanceStore.STORAGE_KEY)) {
    save(state);
  }

  render();
})();
