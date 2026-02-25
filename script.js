const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("type");
const transactionList = document.getElementById("transactionList");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");
const resetBtn = document.getElementById("resetBtn");
const filterRadios = document.getElementsByName("filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editId = null;

function saveToLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const description = descriptionInput.value;
  const amount = Number(amountInput.value);
  const type = typeSelect.value;

  if (editId) {
    transactions = transactions.map(t =>
      t.id === editId ? { ...t, description, amount, type } : t
    );
    editId = null;
  } else {
    const newTransaction = {
      id: Date.now(),
      description,
      amount,
      type
    };
    transactions.push(newTransaction);
  }

  saveToLocalStorage();
  renderTransactions();
  form.reset();
});

function renderTransactions() {
  transactionList.innerHTML = "";

  const selectedFilter = document.querySelector("input[name='filter']:checked").value;

  let filteredTransactions = transactions;

  if (selectedFilter !== "all") {
    filteredTransactions = transactions.filter(t => t.type === selectedFilter);
  }

  filteredTransactions.forEach(t => {
    const li = document.createElement("li");
    li.classList.add(t.type);

    li.innerHTML = `
      <span>${t.description} - ₹${t.amount}</span>
      <div class="actions">
        <button onclick="editTransaction(${t.id})">Edit</button>
        <button onclick="deleteTransaction(${t.id})">Delete</button>
      </div>
    `;

    transactionList.appendChild(li);
  });

  updateSummary();
}

function updateSummary() {
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  totalIncome.textContent = `₹${income}`;
  totalExpense.textContent = `₹${expense}`;
  balance.textContent = `₹${income - expense}`;
}

function editTransaction(id) {
  const transaction = transactions.find(t => t.id === id);

  descriptionInput.value = transaction.description;
  amountInput.value = transaction.amount;
  typeSelect.value = transaction.type;

  editId = id;
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveToLocalStorage();
  renderTransactions();
}

resetBtn.addEventListener("click", () => {
  form.reset();
  editId = null;
});

filterRadios.forEach(radio => {
  radio.addEventListener("change", renderTransactions);
});

renderTransactions();