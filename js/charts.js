/**
 * Personal Finance — lightweight canvas charts
 */

(function (global) {
  "use strict";

  const COLORS = {
    income: "#34c759",
    expense: "#ff6482",
    blue: "#007aff",
    purple: "#af52de",
    orange: "#ff9500",
    pink: "#ff2d55",
    green: "#34c759",
    teal: "#32ade6",
  };

  const PIE_COLORS = ["#007aff", "#ff9500", "#af52de", "#ff6482", "#32ade6", "#34c759", "#ffb340", "#5ac8fa"];

  function getCSS(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    return { ctx, width: rect.width, height: rect.height };
  }

  function drawBarChart(canvas, data) {
    if (!canvas || !data.length) return;
    const { ctx, width, height } = setupCanvas(canvas);
    const padding = { top: 24, right: 16, bottom: 36, left: 16 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const maxVal = Math.max(...data.flatMap((d) => [d.income, d.expenses]), 1);
    const groupW = chartW / data.length;
    const barW = Math.min(18, groupW / 3);

    ctx.clearRect(0, 0, width, height);

    const textSecondary = getCSS("--text-secondary") || "rgba(255,255,255,0.6)";
    const textTertiary = getCSS("--text-tertiary") || "rgba(255,255,255,0.38)";

    data.forEach((d, i) => {
      const cx = padding.left + groupW * i + groupW / 2;
      const incomeH = (d.income / maxVal) * chartH;
      const expenseH = (d.expenses / maxVal) * chartH;
      const baseY = padding.top + chartH;

      ctx.fillStyle = COLORS.income;
      ctx.beginPath();
      ctx.roundRect(cx - barW - 2, baseY - incomeH, barW, incomeH, 4);
      ctx.fill();

      ctx.fillStyle = COLORS.expense;
      ctx.beginPath();
      ctx.roundRect(cx + 2, baseY - expenseH, barW, expenseH, 4);
      ctx.fill();

      ctx.fillStyle = textTertiary;
      ctx.font = "11px -apple-system, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(d.label, cx, height - 10);
    });

    ctx.fillStyle = textSecondary;
    ctx.font = "12px -apple-system, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillRect(padding.left, 8, 10, 10);
    ctx.fillStyle = COLORS.income;
    ctx.fillRect(padding.left, 8, 10, 10);
    ctx.fillStyle = textSecondary;
    ctx.fillText("Income", padding.left + 16, 17);

    ctx.fillStyle = COLORS.expense;
    ctx.fillRect(padding.left + 72, 8, 10, 10);
    ctx.fillStyle = textSecondary;
    ctx.fillText("Expenses", padding.left + 88, 17);
  }

  function drawDonutChart(canvas, entries, categories) {
    if (!canvas || !entries.length) return;
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const total = entries.reduce((s, e) => s + e.value, 0);
    if (total <= 0) {
      const textTertiary = getCSS("--text-tertiary") || "rgba(255,255,255,0.38)";
      ctx.fillStyle = textTertiary;
      ctx.font = "13px -apple-system, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("No expenses this month", width / 2, height / 2);
      return;
    }

    const cx = width * 0.38;
    const cy = height / 2;
    const outerR = Math.min(width, height) * 0.32;
    const innerR = outerR * 0.58;
    let start = -Math.PI / 2;

    entries.forEach((entry, i) => {
      const slice = (entry.value / total) * Math.PI * 2;
      const cat = categories.find((c) => c.id === entry.id);
      const colorKey = cat?.color || "blue";
      ctx.fillStyle = COLORS[colorKey] || PIE_COLORS[i % PIE_COLORS.length];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, start, start + slice);
      ctx.closePath();
      ctx.fill();
      start += slice;
    });

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    const textPrimary = getCSS("--text-primary") || "#fff";
    const textSecondary = getCSS("--text-secondary") || "rgba(255,255,255,0.6)";

    ctx.fillStyle = textPrimary;
    ctx.font = "600 18px -apple-system, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(formatShort(total), cx, cy - 2);
    ctx.fillStyle = textSecondary;
    ctx.font = "11px -apple-system, system-ui, sans-serif";
    ctx.fillText("Total", cx, cy + 14);

    const legendX = width * 0.62;
    let legendY = height * 0.22;
    const lineH = 22;

    entries.slice(0, 6).forEach((entry, i) => {
      const cat = categories.find((c) => c.id === entry.id);
      const colorKey = cat?.color || "blue";
      ctx.fillStyle = COLORS[colorKey] || PIE_COLORS[i % PIE_COLORS.length];
      ctx.beginPath();
      ctx.roundRect(legendX, legendY - 8, 10, 10, 3);
      ctx.fill();

      ctx.fillStyle = textSecondary;
      ctx.font = "12px -apple-system, system-ui, sans-serif";
      ctx.textAlign = "left";
      const pct = Math.round((entry.value / total) * 100);
      ctx.fillText(`${cat?.name || entry.id} · ${pct}%`, legendX + 16, legendY);
      legendY += lineH;
    });
  }

  function formatShort(n) {
    if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`;
    return `$${Math.round(n)}`;
  }

  global.FinanceCharts = {
    drawBarChart,
    drawDonutChart,
    COLORS,
  };
})(window);
