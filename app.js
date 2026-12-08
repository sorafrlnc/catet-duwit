const STORAGE_KEY = "dompetku-data-v1";
const $ = (id) => document.getElementById(id);
const rupiah = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(Number(value) || 0);
const today = () => new Date().toISOString().slice(0, 10);

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      transactions: Array.isArray(saved?.transactions) ? saved.transactions : [],
      debts: Array.isArray(saved?.debts) ? saved.debts : []
    };
  } catch {
    return { transactions: [], debts: [] };
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}
function sum(items, fn) {
  return items.reduce((total, item) => total + fn(item), 0);
}
function remaining(debt) {
  return Math.max(0, debt.total - debt.paid);
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2300);
}
function categoriesFor(kind) {
  const categories = kind === "Pemasukan"
    ? ["Gaji", "Freelance", "Bonus", "Usaha", "Lainnya"]
    : ["Kebutuhan harian", "Makanan", "Transportasi", "Tagihan", "Belanja", "Kesehatan", "Hiburan", "Cicilan", "Lainnya"];
  const select = $("txCategory");
  const previous = select.value;
  select.innerHTML = categories.map(c => `<option>${c}</option>`).join("");
  if (categories.includes(previous)) select.value = previous;
}
function renderTransaction(transaction, showDelete = true) {
  const sign = transaction.kind === "Pemasukan" ? "+" : "−";
  const typeClass = transaction.kind === "Pemasukan" ? "income" : "expense";
  return `<div class="transaction-row">
    <div><div class="row-title">${escapeHTML(transaction.description)}</div>
    <div class="row-meta">${escapeHTML(transaction.date)} · ${escapeHTML(transaction.category)}</div></div>
    <div class="row-actions"><span class="row-amount ${typeClass}">${sign}${rupiah(transaction.amount)}</span>
    ${showDelete ? `<button class="delete-button" data-delete-transaction="${escapeHTML(transaction.id)}" aria-label="Hapus transaksi">Hapus</button>` : ""}</div>
  </div>`;
}
function renderDebt(debt, index) {
  const left = remaining(debt);
  const percent = debt.total > 0 ? Math.min(100, debt.paid / debt.total * 100) : 0;
  const paidOff = left <= 0;
  return `<article class="debt-card">
    <div class="debt-top"><div><div class="debt-name">${escapeHTML(debt.name)}</div><div class="debt-type">${escapeHTML(debt.type)} · Jatuh tempo ${escapeHTML(debt.due)}</div></div>
    <span class="status ${paidOff ? "paid" : ""}">${paidOff ? "Lunas" : "Berjalan"}</span></div>
    <div class="debt-line"><small>Sisa utang</small><strong>${rupiah(left)}</strong></div>
    <div class="debt-line"><small>Sudah dibayar ${rupiah(debt.paid)}</small><small>Total ${rupiah(debt.total)}</small></div>
    <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
    <div class="debt-line"><small>Progres pelunasan</small><strong>${Math.round(percent)}%</strong></div>
    <div class="debt-line"><small>Target per bulan</small><strong>${rupiah(debt.monthly)}</strong></div>
    <div class="debt-actions"><button class="small-button" data-pay="${escapeHTML(debt.id)}" ${paidOff ? "disabled" : ""}>Catat pembayaran target</button>
    <button class="small-button delete" data-delete-debt="${escapeHTML(debt.id)}">Hapus</button></div>
  </article>`;
}
function render() {
  const income = sum(state.transactions.filter(t => t.kind === "Pemasukan"), t => t.amount);
  const expense = sum(state.transactions.filter(t => t.kind === "Pengeluaran"), t => t.amount);
  const debtLeft = sum(state.debts, remaining);
  const monthly = sum(state.debts, d => Math.min(d.monthly, remaining(d)));

  $("totalIncome").textContent = rupiah(income);
  $("totalExpense").textContent = rupiah(expense);
  $("netBalance").textContent = rupiah(income - expense);
  $("netBalance").className = income - expense < 0 ? "expense" : "income";
  $("totalDebt").textContent = rupiah(debtLeft);
  $("monthlyTarget").textContent = rupiah(monthly);
  $("planMonthlyTotal").textContent = rupiah(monthly);
  $("transactionCount").textContent = state.transactions.length;
  $("debtCount").textContent = state.debts.length;

  const newest = [...state.transactions].sort((a,b) => b.date.localeCompare(a.date)).slice(0,5);
  $("recentTransactions").className = newest.length ? "list-card" : "list-card empty-state";
  $("recentTransactions").innerHTML = newest.length ? newest.map(t => renderTransaction(t, false)).join("") : "Belum ada transaksi. Tambahkan pemasukan atau pengeluaran pertamamu.";

  const filter = $("transactionFilter").value;
  const filtered = [...state.transactions].filter(t => filter === "Semua" || t.kind === filter)
    .sort((a,b) => b.date.localeCompare(a.date));
  $("transactionList").className = filtered.length ? "list-card" : "list-card empty-state";
  $("transactionList").innerHTML = filtered.length ? filtered.map(t => renderTransaction(t)).join("") : "Belum ada riwayat transaksi.";

  $("debtList").className = state.debts.length ? "stack-list" : "stack-list empty-state";
  $("debtList").innerHTML = state.debts.length ? state.debts.map(renderDebt).join("") : "Belum ada utang yang dicatat.";

  const planned = [...state.debts].sort((a,b) => a.due.localeCompare(b.due));
  $("planList").className = planned.length ? "stack-list" : "stack-list empty-state";
  $("planList").innerHTML = planned.length ? planned.map(d => {
    const left = remaining(d);
    return `<article class="debt-card"><div class="debt-top"><strong>${escapeHTML(d.name)}</strong><span class="status ${left === 0 ? "paid" : ""}">${left === 0 ? "Lunas" : "Belum lunas"}</span></div>
      <div class="debt-line"><small>Jatuh tempo berikutnya</small><strong>${escapeHTML(d.due)}</strong></div>
      <div class="debt-line"><small>Target pembayaran</small><strong>${rupiah(Math.min(d.monthly,left))}</strong></div>
      <div class="debt-line"><small>Sisa kewajiban</small><strong>${rupiah(left)}</strong></div>
      <button class="small-button" data-pay="${escapeHTML(d.id)}" ${left === 0 ? "disabled" : ""}>Bayar sesuai target</button></article>`;
  }).join("") : "Tambahkan utang terlebih dahulu untuk membuat rencana pembayaran.";
}
function switchTab(tab) {
  document.querySelectorAll(".tab").forEach(button => button.classList.toggle("active", button.dataset.tab === tab));
  document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === tab));
}
function recordPayment(debtId) {
  const debt = state.debts.find(d => d.id === debtId);
  if (!debt) return;
  const payment = Math.min(debt.monthly, remaining(debt));
  if (payment <= 0) return;
  debt.paid += payment;
  state.transactions.push({
    id: crypto.randomUUID(), description: `Pembayaran ${debt.name}`,
    amount: payment, kind: "Pengeluaran", category: "Cicilan", date: today()
  });
  saveState();
  render();
  showToast(`Pembayaran ${rupiah(payment)} berhasil dicatat.`);
}

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => switchTab(button.dataset.tab));
});
document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => switchTab(button.dataset.go));
});
document.querySelectorAll('input[name="kind"]').forEach(input => {
  input.addEventListener("change", () => categoriesFor(input.value));
});
$("txDate").value = today();
$("debtDue").value = today();
$("year").textContent = new Date().getFullYear();
categoriesFor("Pengeluaran");

$("transactionForm").addEventListener("submit", event => {
  event.preventDefault();
  const amount = Number($("txAmount").value);
  if (!Number.isFinite(amount) || amount <= 0) return showToast("Masukkan nominal yang valid.");
  state.transactions.push({
    id: crypto.randomUUID(),
    description: $("txDescription").value.trim(),
    amount,
    kind: document.querySelector('input[name="kind"]:checked').value,
    category: $("txCategory").value,
    date: $("txDate").value
  });
  saveState();
  event.target.reset();
  $("txDate").value = today();
  categoriesFor("Pengeluaran");
  render();
  showToast("Transaksi berhasil disimpan.");
});
$("transactionFilter").addEventListener("change", render);

$("debtForm").addEventListener("submit", event => {
  event.preventDefault();
  const total = Number($("debtTotal").value);
  const paid = Number($("debtPaid").value || 0);
  const monthly = Number($("debtMonthly").value);
  if (![total,paid,monthly].every(Number.isFinite) || total <= 0 || paid < 0 || paid > total || monthly <= 0) {
    return showToast("Periksa kembali nominal utang dan pembayaran.");
  }
  state.debts.push({
    id: crypto.randomUUID(), name: $("debtName").value.trim(),
    type: $("debtType").value, total, paid, monthly, due: $("debtDue").value
  });
  saveState();
  event.target.reset();
  $("debtPaid").value = "0";
  $("debtDue").value = today();
  render();
  showToast("Data utang berhasil disimpan.");
});

document.addEventListener("click", event => {
  const payButton = event.target.closest("[data-pay]");
  const deleteTransaction = event.target.closest("[data-delete-transaction]");
  const deleteDebt = event.target.closest("[data-delete-debt]");
  if (payButton) recordPayment(payButton.dataset.pay);
  if (deleteTransaction) {
    const id = deleteTransaction.dataset.deleteTransaction;
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveState(); render(); showToast("Transaksi dihapus.");
  }
  if (deleteDebt) {
    if (!confirm("Hapus data utang ini? Riwayat pembayaran yang sudah dicatat tidak ikut terhapus.")) return;
    state.debts = state.debts.filter(d => d.id !== deleteDebt.dataset.deleteDebt);
    saveState(); render(); showToast("Data utang dihapus.");
  }
});

$("exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = `dompetku-backup-${today()}.json`; link.click();
  URL.revokeObjectURL(url);
  showToast("Backup data berhasil dibuat.");
});
$("resetButton").addEventListener("click", () => {
  if (!confirm("Yakin ingin menghapus SEMUA transaksi dan data utang? Unduh backup terlebih dahulu jika diperlukan.")) return;
  state = { transactions: [], debts: [] };
  saveState(); render(); showToast("Semua data telah dihapus.");
});

render();
