// ---------- Helpers ----------
const api = {
  summary: "/api/summary",
  items: "/api/items",
  activity: "/api/activity",
  postManager: "/api/managers",
  postItem: "/api/items",
  postSale: "/api/sales",
};

function e(selector) {
  return document.querySelector(selector);
}
function el(selector) {
  return document.querySelectorAll(selector);
}

// ---------- Charts ----------
let salesChart = null;
let stockPie = null;

function createSalesChart(ctx, labels = [], values = []) {
  if (salesChart) salesChart.destroy();
  salesChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Sales (USD)",
          data: values,
          borderRadius: 4,
          barPercentage: 0.6,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { stacked: false },
        y: { beginAtZero: true },
      },
    },
  });
}

function createStockPie(ctx, labels = [], values = []) {
  if (stockPie) stockPie.destroy();
  stockPie = new Chart(ctx, {
    type: "pie",
    data: {
      labels,
      datasets: [
        {
          data: values,
          // default colors chosen by Chart.js; do not override per instruction
        },
      ],
    },
    options: { responsive: true },
  });
}

// ---------- UI updates ----------
async function loadSummaryAndCharts() {
  try {
    const res = await fetch(api.summary);
    if (!res.ok) throw new Error("Failed to load summary");
    const data = await res.json();

    e("#managersCount").textContent = data.managers ?? "0";
    e("#itemsCount").textContent = data.items ?? "0";
    e("#agentsCount").textContent = data.agents ?? "0";
    e("#salesTotal").textContent =
      data.salesTotal != null ? Number(data.salesTotal).toFixed(2) : "0.00";

    // Sales chart
    const salesLabels = (data.salesByDay || []).map((r) => r.date);
    const salesValues = (data.salesByDay || []).map((r) => r.value);
    createSalesChart(
      document.getElementById("salesChart"),
      salesLabels,
      salesValues
    );

    // Stock pie chart
    const stockLabels = (data.stockByCategory || []).map((s) => s.label);
    const stockValues = (data.stockByCategory || []).map((s) => s.value);
    createStockPie(
      document.getElementById("stockPie"),
      stockLabels,
      stockValues
    );
  } catch (err) {
    console.error(err);
    // keep UI stable: show zeros
    e("#managersCount").textContent = "0";
    e("#itemsCount").textContent = "0";
    e("#agentsCount").textContent = "0";
    e("#salesTotal").textContent = "0.00";
    createSalesChart(document.getElementById("salesChart"), ["No data"], [0]);
    createStockPie(document.getElementById("stockPie"), ["No data"], [1]);
  }
}

async function loadItems() {
  try {
    const res = await fetch(api.items);
    if (!res.ok) throw new Error("Failed to load items");
    const items = await res.json();
    const tbody = e("#itemsTable tbody");
    tbody.innerHTML = "";
    const saleSelect = e("#saleItemSelect");
    saleSelect.innerHTML = '<option value="">Select item...</option>';

    items.forEach((it) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${escapeHtml(it.name)}</td><td>${escapeHtml(
        it.sku || ""
      )}</td><td>${escapeHtml(it.category || "")}</td><td>${Number(
        it.quantity || 0
      )}</td>`;
      tbody.appendChild(tr);

      const opt = document.createElement("option");
      opt.value = it._id;
      opt.textContent = `${it.name} (${it.quantity})`;
      saleSelect.appendChild(opt);
    });
  } catch (err) {
    console.error(err);
    e("#itemsTable tbody").innerHTML =
      '<tr><td colspan="4">Unable to load items</td></tr>';
  }
}

async function loadActivity() {
  try {
    const res = await fetch(api.activity);
    if (!res.ok) throw new Error("Failed to load activity");
    const list = await res.json();
    const container = e("#activityList");
    container.innerHTML = "";
    if (!Array.isArray(list) || list.length === 0) {
      container.innerHTML =
        '<li class="list-group-item small-muted">No recent activity</li>';
      return;
    }
    list.slice(0, 8).forEach((a) => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.innerHTML = `<div class="small-muted">${new Date(
        a.createdAt
      ).toLocaleString()}</div><div>${escapeHtml(a.text)}</div>`;
      container.appendChild(li);
    });
  } catch (err) {
    console.error(err);
    e("#activityList").innerHTML =
      '<li class="list-group-item">Unable to load activity</li>';
  }
}

// ---------- Form handlers ----------
function formToJson(form) {
  const obj = {};
  new FormData(form).forEach((v, k) => (obj[k] = v));
  return obj;
}

e("#addItemForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const data = formToJson(ev.target);
  data.quantity = Number(data.quantity);
  try {
    const res = await fetch(api.postItem, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to save item");
    ev.target.reset();
    await refreshAll();
  } catch (err) {
    alert("Error saving item: " + err.message);
  }
});

e("#addSaleForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const data = formToJson(ev.target);
  data.quantity = Number(data.quantity);
  data.amount = Number(data.amount);
  data.date = new Date().toISOString();
  try {
    const res = await fetch(api.postSale, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to record sale");
    ev.target.reset();
    await refreshAll();
  } catch (err) {
    alert("Error recording sale: " + err.message);
  }
});

// ---------- Utilities ----------
function escapeHtml(unsafe) {
  if (unsafe == null) return "";
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function refreshAll() {
  await Promise.all([loadSummaryAndCharts(), loadItems(), loadActivity()]);
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", async () => {
  // start with loading data
  // if your API requires auth headers or tokens, add them to fetch calls above
  await refreshAll();
});
