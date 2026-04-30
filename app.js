const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const MONTH = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const SHORT = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

const categories = {
  "Moradia": { icon: "🏠", color: "#3c83f6", words: ["aluguel", "casa", "freitas", "airbnb", "gelagua", "condominio", "lebiscuit"] },
  "Alimentacao": { icon: "🍽", color: "#f59f0a", words: ["restaurante", "ifood", "churrascaria", "supermercado", "mercado", "delivery", "mcdonald", "nobre", "comida", "posto ceara"] },
  "Supermercado": { icon: "🛒", color: "#22a06b", words: ["nidobox", "supermecado", "supermercado"] },
  "Transporte": { icon: "🚘", color: "#9b4fd8", words: ["uber", "99", "gasolina", "ipva", "pneu", "oficina", "carro"] },
  "Vestuário": { icon: "👕", color: "#e85e30", words: ["roupa", "riachuelo", "havaianas", "santa lolla", "scala", "martins"] },
  "Assinaturas": { icon: "📱", color: "#1b9bd7", words: ["netflix", "spotify", "selfit", "assinatura"] },
  "Educacao": { icon: "📚", color: "#159a78", words: ["curso", "faculdade", "educacao"] },
  "Saude": { icon: "💊", color: "#d43c3c", words: ["farmacia", "saude", "medico"] },
  "Lazer": { icon: "🎉", color: "#ce4fa0", words: ["cinema", "fortaleza", "lazer", "digipix"] },
  "Freelance": { icon: "💻", color: "#0d6d7f", words: ["freelance", "design"] },
  "Salario": { icon: "💼", color: "#16944f", words: ["salario", "salário"] },
  "Neto": { icon: "💰", color: "#c78216", words: ["neto", "two aldeota"] },
  "Sem categoria": { icon: "❓", color: "#8f96a3", words: [] },
};

const seedAccounts = [
  { id: "principal", name: "Conta Principal", icon: "🏦", balance: 15243.88 },
  { id: "digital", name: "Carteira Digital", icon: "💙", balance: 10956.93 },
  { id: "reserva", name: "Reserva", icon: "💼", balance: 6879.14 },
];

const seedTransactions = [
  ["expense", "Aluguel", 2200, "2026-04-01", "Moradia", "principal"],
  ["expense", "Supermercado", 850, "2026-04-03", "Alimentacao", "principal"],
  ["expense", "Passagens viagem (1/8)", 548.57, "2026-04-09", "Lazer", "principal"],
  ["income", "Salario", 8500, "2026-04-05", "Salario", "principal"],
  ["income", "Freelance Design", 2200, "2026-04-10", "Freelance", "digital"],
  ["expense", "Hospedagem viagem (1/6)", 406.42, "2026-04-13", "Lazer", "principal"],
  ["expense", "Carro alugado (1/1)", 772.29, "2026-04-14", "Transporte", "principal"],
  ["expense", "Combustivel", 250, "2026-04-14", "Transporte", "reserva"],
  ["expense", "Curso Online", 297, "2026-04-11", "Educacao", "principal"],
  ["expense", "Streaming", 65, "2026-04-07", "Assinaturas", "principal"],
  ["expense", "Farmacia", 95, "2026-04-09", "Saude", "principal"],
  ["expense", "Cinema", 60, "2026-04-12", "Lazer", "principal"],
  ["expense", "Roupas", 350, "2026-04-15", "Vestuário", "principal"],
  ["expense", "Academia", 139.9, "2026-04-14", "Assinaturas", "principal"],
  ["expense", "Imposto do carro", 338.07, "2026-04-19", "Transporte", "reserva"],
  ["expense", "Pneus carro (1/8)", 137.8, "2026-04-19", "Transporte", "principal"],
  ["expense", "Ajuda familiar", 100, "2026-04-20", "Neto", "digital"],
  ["expense", "Supermercado bairro", 94.98, "2026-04-20", "Supermercado", "principal"],
  ["expense", "Delivery", 60.99, "2026-04-22", "Alimentacao", "principal"],
  ["expense", "Calcados (1/2)", 133.31, "2026-04-22", "Vestuário", "principal"],
  ["expense", "Almoco fora", 67.59, "2026-04-23", "Alimentacao", "principal"],
  ["expense", "Compras mercado", 135.63, "2026-04-24", "Supermercado", "principal"],
  ["expense", "Transporte por app", 320, "2026-03-06", "Transporte", "principal"],
  ["expense", "Aluguel", 2200, "2026-03-01", "Moradia", "principal"],
  ["income", "Salario", 8500, "2026-03-05", "Salario", "principal"],
  ["expense", "Restaurante", 180, "2026-02-08", "Alimentacao", "principal"],
  ["income", "Salario", 8200, "2026-02-05", "Salario", "principal"],
  ["expense", "Supermercado", 720, "2026-01-03", "Alimentacao", "principal"],
  ["income", "Salario", 8000, "2026-01-05", "Salario", "principal"],
].map((item, index) => ({
  id: crypto.randomUUID ? crypto.randomUUID() : `tx-${Date.now()}-${index}`,
  type: item[0],
  description: item[1],
  amount: item[2],
  date: item[3],
  category: item[4],
  accountId: item[5],
}));

let state = loadState();
let currentView = "dashboard";
let currentTypeFilter = "all";
let currentSearch = "";
let importDraft = [];

function loadState() {
  const stored = localStorage.getItem("financaspro-state");
  if (stored) return JSON.parse(stored);
  return { accounts: seedAccounts, transactions: seedTransactions };
}

function saveState() {
  localStorage.setItem("financaspro-state", JSON.stringify(state));
}

function monthKey(date) {
  return date.slice(0, 7);
}

function selectedMonth() {
  return document.getElementById("monthSelect").value || "2026-04";
}

function getMonthTransactions(key = selectedMonth()) {
  return state.transactions.filter((tx) => monthKey(tx.date) === key);
}

function totals(transactions) {
  const income = transactions.filter(tx => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions.filter(tx => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
  return { income, expense, balance: income - expense };
}

function accountName(id) {
  return state.accounts.find((account) => account.id === id)?.name || "Sem conta";
}

function accountIcon(id) {
  return state.accounts.find((account) => account.id === id)?.icon || "💳";
}

function categoryInfo(name) {
  return categories[name] || categories["Sem categoria"];
}

function suggestCategory(description) {
  const text = description.toLowerCase();
  for (const [name, data] of Object.entries(categories)) {
    if (data.words.some((word) => text.includes(word))) return name;
  }
  return "Sem categoria";
}

function formatMonth(key) {
  return MONTH.format(new Date(`${key}-02T12:00:00`));
}

function init() {
  setupMonths();
  setupEvents();
  fillFormOptions();
  render();
}

function setupMonths() {
  const keys = [...new Set(state.transactions.map((tx) => monthKey(tx.date)))].sort().reverse();
  const select = document.getElementById("monthSelect");
  select.innerHTML = keys.map((key) => `<option value="${key}">${formatMonth(key)}</option>`).join("");
  select.value = keys.includes("2026-04") ? "2026-04" : keys[0];
}

function setupEvents() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });
  document.querySelectorAll("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.viewJump));
  });
  document.getElementById("monthSelect").addEventListener("change", render);
  document.getElementById("openSidebar").addEventListener("click", () => document.getElementById("sidebar").classList.add("open"));
  document.getElementById("closeSidebar").addEventListener("click", () => document.getElementById("sidebar").classList.remove("open"));
  document.getElementById("newTransaction").addEventListener("click", () => openTransactionDialog());
  document.getElementById("newTransactionAlt").addEventListener("click", () => openTransactionDialog());
  document.getElementById("loadSamples").addEventListener("click", () => { state = { accounts: seedAccounts, transactions: seedTransactions }; saveState(); setupMonths(); render(); });
  document.getElementById("exportCsv").addEventListener("click", exportCsv);
  document.getElementById("reportCsv").addEventListener("click", exportCsv);
  document.getElementById("exportPdf").addEventListener("click", () => window.print());
  document.getElementById("reportPdf").addEventListener("click", () => window.print());
  document.getElementById("searchInput").addEventListener("input", (event) => { currentSearch = event.target.value.toLowerCase(); renderTransactions(); });
  document.querySelectorAll("[data-filter-type]").forEach((button) => {
    button.addEventListener("click", () => {
      currentTypeFilter = button.dataset.filterType;
      document.querySelectorAll("[data-filter-type]").forEach((item) => item.classList.toggle("active", item === button));
      renderTransactions();
    });
  });
  document.getElementById("descriptionInput").addEventListener("input", updateSuggestion);
  document.getElementById("transactionForm").addEventListener("submit", saveTransactionFromForm);
  document.getElementById("simulateImport").addEventListener("click", simulateImport);
  document.getElementById("saveImported").addEventListener("click", saveImported);
  document.getElementById("downloadBackup").addEventListener("click", downloadBackup);
  document.getElementById("backupFile").addEventListener("change", restoreBackup);
}

function fillFormOptions() {
  document.getElementById("categoryOptions").innerHTML = Object.keys(categories).map((name) => `<option value="${name}"></option>`).join("");
  document.getElementById("accountInput").innerHTML = state.accounts.map((account) => `<option value="${account.id}">${account.icon} ${account.name}</option>`).join("");
}

function switchView(view) {
  currentView = view;
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  document.querySelectorAll(".view").forEach((section) => section.classList.toggle("active", section.id === `${view}View`));
  document.getElementById("sidebar").classList.remove("open");
  const titles = {
    dashboard: ["Painel Financeiro", "Visao geral interativa"],
    transactions: ["Transacoes", "Cadastro, filtros e categorias"],
    reports: ["Relatorios", "Exportacao e analise"],
    import: ["Importar", "OCR simulado de extratos"],
    settings: ["Backup", "Dados locais"],
  };
  document.getElementById("pageTitle").textContent = titles[view][0];
  document.getElementById("pageSubtitle").textContent = titles[view][1];
  render();
}

function render() {
  fillFormOptions();
  const period = formatMonth(selectedMonth());
  document.getElementById("periodLabel").textContent = `Visao geral de ${period}`;
  renderDashboard();
  renderTransactions();
  renderReports();
}

function renderDashboard() {
  const txs = getMonthTransactions();
  const total = totals(txs);
  const previous = totals(getPreviousMonthTransactions());
  const savingsRate = total.income ? ((total.balance / total.income) * 100) : 0;
  const accountTotal = state.accounts.reduce((sum, account) => sum + account.balance, 0);
  const expenseDelta = previous.expense ? (((total.expense - previous.expense) / previous.expense) * 100) : 0;

  document.getElementById("kpiGrid").innerHTML = [
    ["💼", "Saldo do Periodo", total.balance, `${savingsRate.toFixed(1)}% da receita`, total.balance >= 0 ? "good" : "bad"],
    ["↗", "Receitas", total.income, "Entradas confirmadas", "good"],
    ["↘", "Despesas", total.expense, `${expenseDelta >= 0 ? "+" : ""}${expenseDelta.toFixed(1)}% vs mes anterior`, expenseDelta > 0 ? "bad" : "good"],
    ["🏦", "Em contas", accountTotal, "Saldo cadastrado", "good"],
  ].map(([icon, label, value, trend, tone]) => `
    <article class="kpi">
      <div class="kpi-row">
        <div><small>${label}</small><strong>${BRL.format(value)}</strong></div>
        <div class="kpi-icon">${icon}</div>
      </div>
      <div class="trend ${tone}">${trend}</div>
    </article>
  `).join("");

  document.getElementById("accountsTotal").textContent = BRL.format(accountTotal);
  document.getElementById("accountGrid").innerHTML = state.accounts.map((account) => `
    <div class="account-card">
      <div class="account-icon">${account.icon}</div>
      <div><small>${account.name}</small><strong>${BRL.format(account.balance)}</strong></div>
    </div>
  `).join("");

  renderCashflowChart();
  renderCategoryChart(txs);
  renderHeatmap(txs);
  renderBalanceChart();
  renderInsights(txs, total, previous);
  renderRecentTransactions(txs);
}

function getPreviousMonthTransactions() {
  const [year, month] = selectedMonth().split("-").map(Number);
  const date = new Date(year, month - 2, 1);
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  return getMonthTransactions(key);
}

function lastSixMonths() {
  const [year, month] = selectedMonth().split("-").map(Number);
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 6 + index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
}

function renderCashflowChart() {
  const points = lastSixMonths().map((key) => ({ key, ...totals(getMonthTransactions(key)) }));
  lineChart("cashflowChart", points, ["income", "expense"], ["#16944f", "#c73838"]);
}

function renderBalanceChart() {
  const points = lastSixMonths().map((key) => ({ key, balance: totals(getMonthTransactions(key)).balance }));
  barChart("balanceChart", points);
}

function chartScales(values, width, height) {
  const max = Math.max(...values, 100);
  return { max, xStep: width / Math.max(values.length - 1, 1), y: (value) => height - (value / max) * (height - 20) + 8 };
}

function lineChart(id, points, keys, colors) {
  const svg = document.getElementById(id);
  const width = 700, height = 220, pad = 34;
  const innerW = width - pad * 2, innerH = height - pad * 2;
  const values = points.flatMap((p) => keys.map((key) => p[key]));
  const scale = chartScales(values, innerW, innerH);
  const paths = keys.map((key, keyIndex) => {
    const d = points.map((point, index) => `${index ? "L" : "M"}${pad + index * scale.xStep},${pad + scale.y(point[key])}`).join(" ");
    return `<path d="${d}" fill="none" stroke="${colors[keyIndex]}" stroke-width="3" stroke-linecap="round" />`;
  }).join("");
  const labels = points.map((p, i) => `<text x="${pad + i * scale.xStep}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#647067">${shortMonth(p.key)}</text>`).join("");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = grid(width, height, pad) + paths + labels + legend(keys, colors, width);
}

function barChart(id, points) {
  const svg = document.getElementById(id);
  const width = 700, height = 220, pad = 34;
  const max = Math.max(...points.map((p) => Math.abs(p.balance)), 100);
  const step = (width - pad * 2) / points.length;
  const zero = height - pad;
  const bars = points.map((point, index) => {
    const h = Math.abs(point.balance) / max * 130;
    const x = pad + index * step + step * .2;
    const y = point.balance >= 0 ? zero - h : zero;
    const color = point.balance >= 0 ? "#16944f" : "#c73838";
    return `<rect x="${x}" y="${y}" width="${step * .58}" height="${Math.max(h, 2)}" rx="5" fill="${color}" />
      <text x="${x + step * .29}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#647067">${shortMonth(point.key)}</text>`;
  }).join("");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = grid(width, height, pad) + bars;
}

function grid(width, height, pad) {
  return [0, .25, .5, .75, 1].map((n) => {
    const y = pad + n * (height - pad * 2);
    return `<line x1="${pad}" x2="${width - pad}" y1="${y}" y2="${y}" stroke="#dfe6dc" stroke-dasharray="4 4" />`;
  }).join("");
}

function legend(keys, colors, width) {
  const names = { income: "Receita", expense: "Despesas" };
  return keys.map((key, index) => `<text x="${width - 170 + index * 78}" y="18" font-size="12" fill="${colors[index]}">${names[key]}</text>`).join("");
}

function shortMonth(key) {
  const [year, month] = key.split("-");
  return new Date(Number(year), Number(month) - 1, 2).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
}

function renderCategoryChart(txs) {
  const data = categoryBreakdown(txs).slice(0, 8);
  const total = data.reduce((sum, item) => sum + item.amount, 0) || 1;
  let offset = 25;
  const circles = data.map((item) => {
    const percent = item.amount / total * 100;
    const circle = `<circle r="58" cx="100" cy="88" pathLength="100" fill="transparent" stroke="${categoryInfo(item.category).color}" stroke-width="28" stroke-dasharray="${percent} ${100 - percent}" stroke-dashoffset="${offset}" />`;
    offset -= percent;
    return circle;
  }).join("");
  document.getElementById("categoryChart").setAttribute("viewBox", "0 0 200 176");
  document.getElementById("categoryChart").innerHTML = circles + `<circle r="38" cx="100" cy="88" fill="#fff" /><text x="100" y="84" text-anchor="middle" font-size="12" fill="#647067">Gastos</text><text x="100" y="104" text-anchor="middle" font-size="15" font-weight="800">${data.length}</text>`;
  document.getElementById("categoryLegend").innerHTML = data.map((item) => `
    <button class="legend-item ghost" data-category-filter="${item.category}">
      <span><span class="dot" style="background:${categoryInfo(item.category).color}"></span>${categoryInfo(item.category).icon} ${item.category}</span>
      <strong>${BRL.format(item.amount)}</strong>
    </button>
  `).join("");
  document.querySelectorAll("[data-category-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      switchView("transactions");
      currentSearch = button.dataset.categoryFilter.toLowerCase();
      document.getElementById("searchInput").value = currentSearch;
      renderTransactions();
    });
  });
}

function categoryBreakdown(txs) {
  const map = {};
  txs.filter((tx) => tx.type === "expense").forEach((tx) => {
    map[tx.category] = (map[tx.category] || 0) + tx.amount;
  });
  return Object.entries(map).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

function renderHeatmap(txs) {
  const expensesByDay = {};
  txs.filter(tx => tx.type === "expense").forEach((tx) => {
    const day = Number(tx.date.slice(8, 10));
    expensesByDay[day] = (expensesByDay[day] || 0) + tx.amount;
  });
  const [year, month] = selectedMonth().split("-").map(Number);
  const days = new Date(year, month, 0).getDate();
  const max = Math.max(...Object.values(expensesByDay), 1);
  document.getElementById("heatmap").innerHTML = Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    const value = expensesByDay[day] || 0;
    const alpha = value ? Math.max(.18, value / max) : 0;
    return `<div class="heat-cell" title="Dia ${day}: ${BRL.format(value)}" style="background: rgba(199,56,56,${alpha})">${day}</div>`;
  }).join("");
}

function renderInsights(txs, total, previous) {
  const breakdown = categoryBreakdown(txs);
  const biggest = breakdown[0];
  const savingsRate = total.income ? total.balance / total.income * 100 : 0;
  const expenseDelta = previous.expense ? ((total.expense - previous.expense) / previous.expense * 100) : 0;
  document.getElementById("insights").innerHTML = [
    ["📈", expenseDelta > 0 ? "Gastos em alta" : "Gastos controlados", expenseDelta > 0 ? `Despesas subiram ${expenseDelta.toFixed(1)}% em relacao ao mes anterior.` : "Voce gastou menos que no mes anterior."],
    ["💰", savingsRate >= 20 ? "Taxa de economia excelente" : "Acompanhe sua economia", `Voce esta economizando ${savingsRate.toFixed(1)}% da renda neste mes.`],
    ["🔍", "Maior gasto", biggest ? `${categoryInfo(biggest.category).icon} ${biggest.category}: ${BRL.format(biggest.amount)}.` : "Nenhuma despesa no periodo."],
  ].map(([icon, title, text]) => `<div class="insight"><strong>${icon} ${title}</strong><p>${text}</p></div>`).join("");
}

function renderRecentTransactions(txs) {
  document.getElementById("recentTransactions").innerHTML = txs.sort(byDateDesc).slice(0, 8).map(transactionTemplate).join("");
  bindTransactionActions();
}

function renderTransactions() {
  const txs = getMonthTransactions().filter((tx) => {
    const matchesType = currentTypeFilter === "all" || tx.type === currentTypeFilter;
    const haystack = `${tx.description} ${tx.category} ${accountName(tx.accountId)}`.toLowerCase();
    return matchesType && haystack.includes(currentSearch);
  }).sort(byDateDesc);
  document.getElementById("transactionsList").innerHTML = txs.length ? txs.map(transactionTemplate).join("") : `<div class="panel muted">Nenhuma transacao encontrada.</div>`;
  bindTransactionActions();
}

function transactionTemplate(tx) {
  const info = categoryInfo(tx.category);
  return `
    <article class="transaction">
      <div class="transaction-icon">${info.icon}</div>
      <div class="transaction-main">
        <strong>${tx.description}</strong>
        <span>${tx.category} · ${SHORT.format(new Date(`${tx.date}T12:00:00`))} · ${accountIcon(tx.accountId)} ${accountName(tx.accountId)}</span>
      </div>
      <div class="amount ${tx.type}">${tx.type === "income" ? "+" : "-"}${BRL.format(tx.amount)}</div>
      <div class="transaction-actions">
        <button data-edit="${tx.id}" aria-label="Editar">✎</button>
        <button data-delete="${tx.id}" aria-label="Remover">×</button>
      </div>
    </article>
  `;
}

function byDateDesc(a, b) {
  return b.date.localeCompare(a.date);
}

function bindTransactionActions() {
  document.querySelectorAll("[data-edit]").forEach((button) => button.addEventListener("click", () => openTransactionDialog(button.dataset.edit)));
  document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => {
    state.transactions = state.transactions.filter((tx) => tx.id !== button.dataset.delete);
    saveState();
    render();
  }));
}

function openTransactionDialog(id) {
  const tx = state.transactions.find((item) => item.id === id);
  document.getElementById("dialogTitle").textContent = tx ? "Editar transacao" : "Nova transacao";
  document.getElementById("transactionId").value = tx?.id || "";
  document.getElementById("transactionType").value = tx?.type || "expense";
  document.getElementById("descriptionInput").value = tx?.description || "";
  document.getElementById("amountInput").value = tx?.amount || "";
  document.getElementById("dateInput").value = tx?.date || `${selectedMonth()}-01`;
  document.getElementById("categoryInput").value = tx?.category || "";
  document.getElementById("accountInput").value = tx?.accountId || state.accounts[0].id;
  updateSuggestion();
  document.getElementById("transactionDialog").showModal();
}

function updateSuggestion() {
  const description = document.getElementById("descriptionInput").value;
  const suggestion = description ? suggestCategory(description) : "";
  const categoryInput = document.getElementById("categoryInput");
  if (suggestion && (!categoryInput.value || categoryInput.value === "Sem categoria")) categoryInput.value = suggestion;
  document.getElementById("categorySuggestion").textContent = suggestion ? `Sugestao automatica: ${categoryInfo(suggestion).icon} ${suggestion}` : "";
}

function saveTransactionFromForm(event) {
  event.preventDefault();
  const id = document.getElementById("transactionId").value || (crypto.randomUUID ? crypto.randomUUID() : `tx-${Date.now()}`);
  const tx = {
    id,
    type: document.getElementById("transactionType").value,
    description: document.getElementById("descriptionInput").value.trim(),
    amount: Number(document.getElementById("amountInput").value),
    date: document.getElementById("dateInput").value,
    category: document.getElementById("categoryInput").value.trim() || "Sem categoria",
    accountId: document.getElementById("accountInput").value,
  };
  state.transactions = state.transactions.filter((item) => item.id !== id).concat(tx);
  saveState();
  setupMonths();
  document.getElementById("transactionDialog").close();
  render();
}

function renderReports() {
  const txs = getMonthTransactions();
  const total = totals(txs);
  document.getElementById("reportSummary").innerHTML = [
    ["Receitas", total.income],
    ["Despesas", total.expense],
    ["Saldo", total.balance],
    ["Transacoes", txs.length],
  ].map(([label, value]) => `<div class="report-item"><span>${label}</span><strong>${typeof value === "number" && label !== "Transacoes" ? BRL.format(value) : value}</strong></div>`).join("");

  document.getElementById("reportCategories").innerHTML = categoryBreakdown(txs).map((item) => `
    <div class="legend-item"><span><span class="dot" style="background:${categoryInfo(item.category).color}"></span>${item.category}</span><strong>${BRL.format(item.amount)}</strong></div>
  `).join("");

  const descriptions = {};
  txs.filter(tx => tx.type === "expense").forEach((tx) => descriptions[tx.description] = (descriptions[tx.description] || 0) + tx.amount);
  document.getElementById("topDescriptions").innerHTML = Object.entries(descriptions)
    .sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([name, amount]) => `<div class="top-item"><span>${name}</span><strong>${BRL.format(amount)}</strong></div>`).join("");
}

function exportCsv() {
  const rows = [["tipo", "descricao", "valor", "data", "categoria", "conta"]].concat(
    getMonthTransactions().sort(byDateDesc).map((tx) => [tx.type, tx.description, tx.amount, tx.date, tx.category, accountName(tx.accountId)])
  );
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  download(`financaspro-${selectedMonth()}.csv`, csv, "text/csv;charset=utf-8");
}

function simulateImport() {
  importDraft = [
    ["expense", "Mercado Sao Luiz", 183.42, `${selectedMonth()}-25`, suggestCategory("mercado"), "itau"],
    ["expense", "Uber viagem", 32.8, `${selectedMonth()}-26`, suggestCategory("uber"), "itau"],
    ["income", "Pix recebido", 420, `${selectedMonth()}-27`, "Freelance", "mercado-pago"],
  ].map((item, index) => ({ id: `import-${index}`, type: item[0], description: item[1], amount: item[2], date: item[3], category: item[4], accountId: item[5] }));
  document.getElementById("importPreview").innerHTML = importDraft.map((tx) => {
    const info = categoryInfo(tx.category);
    return `
      <label class="transaction">
        <input type="checkbox" checked data-import="${tx.id}" />
        <div class="transaction-icon">${info.icon}</div>
        <div class="transaction-main">
          <strong>${tx.description}</strong>
          <span>${tx.category} · ${SHORT.format(new Date(`${tx.date}T12:00:00`))} · ${accountIcon(tx.accountId)} ${accountName(tx.accountId)}</span>
        </div>
        <div class="amount ${tx.type}">${tx.type === "income" ? "+" : "-"}${BRL.format(tx.amount)}</div>
      </label>
    `;
  }).join("");
}

function saveImported() {
  const selected = [...document.querySelectorAll("[data-import]:checked")].map((input) => input.dataset.import);
  const imported = importDraft.filter((tx) => selected.includes(tx.id)).map((tx) => ({ ...tx, id: crypto.randomUUID ? crypto.randomUUID() : `tx-${Date.now()}-${tx.id}` }));
  state.transactions = state.transactions.concat(imported);
  saveState();
  setupMonths();
  render();
  switchView("transactions");
}

function downloadBackup() {
  download("financaspro-backup.json", JSON.stringify(state, null, 2), "application/json");
}

function restoreBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state = JSON.parse(reader.result);
    saveState();
    setupMonths();
    render();
  };
  reader.readAsText(file);
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

init();
