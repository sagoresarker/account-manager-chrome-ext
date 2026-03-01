const PLATFORM_LABELS = {
  aws: "AWS",
  argocd: "ArgoCD",
  datadog: "Datadog",
  other: "Other",
};

const PLATFORM_COLORS = {
  aws: { bg: "#fff7ed", color: "#c2410c", border: "#fed7aa" },
  argocd: { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  datadog: { bg: "#faf5ff", color: "#7e22ce", border: "#e9d5ff" },
  other: { bg: "#f8fafc", color: "#475569", border: "#cbd5e1" },
};

const DEFAULT_ACCOUNTS = [
  {
    id: crypto.randomUUID(),
    envName: "example-prod",
    envType: "prod",
    platform: "aws",
    userName: "",
    password: "",
    signInUrl: "",
  },
  {
    id: crypto.randomUUID(),
    envName: "example-nonprod",
    envType: "nonprod",
    platform: "aws",
    userName: "",
    password: "",
    signInUrl: "",
  },
  {
    id: crypto.randomUUID(),
    envName: "example-app-prod",
    envType: "prod",
    platform: "aws",
    userName: "",
    password: "",
    signInUrl: "",
  },
  {
    id: crypto.randomUUID(),
    envName: "example-app-nonprod",
    envType: "nonprod",
    platform: "aws",
    userName: "",
    password: "",
    signInUrl: "",
  },
];

let accounts = [];
let editingId = null;
let deletingId = null;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const accountList = $("#accountList");
const emptyState = $("#emptyState");
const searchBar = $("#searchBar");
const searchInput = $("#searchInput");
const modal = $("#modal");
const modalTitle = $("#modalTitle");
const accountForm = $("#accountForm");
const deleteModal = $("#deleteModal");
const deleteMsg = $("#deleteMsg");

async function loadAccounts() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["managedAccounts"], (result) => {
      if (result.managedAccounts && result.managedAccounts.length > 0) {
        accounts = result.managedAccounts;
      } else {
        accounts = DEFAULT_ACCOUNTS;
        saveAccounts();
      }
      resolve();
    });
  });
}

function saveAccounts() {
  chrome.storage.local.set({ managedAccounts: accounts });
}

function renderAccounts(filter = "") {
  const filtered = accounts.filter(
    (a) =>
      a.envName.toLowerCase().includes(filter.toLowerCase()) ||
      a.userName.toLowerCase().includes(filter.toLowerCase()) ||
      (a.platform && PLATFORM_LABELS[a.platform]?.toLowerCase().includes(filter.toLowerCase()))
  );

  if (accounts.length === 0) {
    accountList.style.display = "none";
    searchBar.style.display = "none";
    emptyState.style.display = "flex";
    return;
  }

  emptyState.style.display = "none";
  searchBar.style.display = "flex";
  accountList.style.display = "flex";

  if (filtered.length === 0) {
    accountList.innerHTML = `
      <div style="text-align:center;padding:24px;color:#9ca3af;font-size:13px;">
        No matching accounts found
      </div>`;
    return;
  }

  accountList.innerHTML = filtered
    .map((account) => {
      const p = account.platform || "other";
      const pc = PLATFORM_COLORS[p] || PLATFORM_COLORS.other;
      const pl = PLATFORM_LABELS[p] || p;
      return `
    <div class="account-card" data-id="${account.id}">
      <div class="account-card-header">
        <div class="account-card-title">
          <span class="env-name">${escapeHtml(account.envName)}</span>
          <div class="account-badges">
            <span class="platform-badge" style="background:${pc.bg};color:${pc.color};border:1px solid ${pc.border}">${escapeHtml(pl)}</span>
            <span class="env-badge ${account.envType}">${account.envType === "prod" ? "PROD" : "NON-PROD"}</span>
          </div>
        </div>
      </div>
      <div class="account-actions">
        <button class="btn-open" data-action="open" data-id="${account.id}" ${!account.signInUrl ? "disabled style='opacity:0.5;cursor:not-allowed'" : ""}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M5.5 2.5H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9" stroke="white" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M8 1.5h4.5V6M7 7l5.5-5.5" stroke="white" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Open
        </button>
        <button class="btn-copy" data-action="copy-user" data-id="${account.id}" title="Copy username" ${!account.userName ? "disabled style='opacity:0.4'" : ""}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="4.5" r="2" stroke="currentColor" stroke-width="1.2"/>
            <path d="M3 12c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          </svg>
        </button>
        <button class="btn-copy" data-action="copy-pass" data-id="${account.id}" title="Copy password" ${!account.password ? "disabled style='opacity:0.4'" : ""}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="2.5" y="6" width="9" height="5.5" rx="1" stroke="currentColor" stroke-width="1.2"/>
            <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" stroke-width="1.2"/>
            <circle cx="7" cy="9" r="1" fill="currentColor"/>
          </svg>
        </button>
        <button class="btn-action" data-action="edit" data-id="${account.id}" title="Edit">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="btn-action delete" data-action="delete" data-id="${account.id}" title="Delete">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 4.5h8M5.5 4.5V3a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1.5M4 4.5l.5 7a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1l.5-7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  `;
    })
    .join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showToast(message) {
  let toast = $(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

function openModal(account = null) {
  if (account) {
    editingId = account.id;
    modalTitle.textContent = "Edit Account";
    $("#envName").value = account.envName;
    $("#platform").value = account.platform || "other";
    $("#envType").value = account.envType;
    $("#userName").value = account.userName;
    $("#password").value = account.password;
    $("#password").type = "password";
    $("#signInUrl").value = account.signInUrl;
  } else {
    editingId = null;
    modalTitle.textContent = "Add Account";
    accountForm.reset();
    $("#password").type = "password";
  }
  setPasswordToggleState(false);
  modal.style.display = "flex";
  $("#envName").focus();
}

function setPasswordToggleState(visible) {
  const eye = $("#togglePassword")?.querySelector(".icon-eye");
  const eyeOff = $("#togglePassword")?.querySelector(".icon-eye-off");
  if (!eye || !eyeOff) return;
  eye.style.display = visible ? "none" : "block";
  eyeOff.style.display = visible ? "block" : "none";
  $("#togglePassword").title = visible ? "Hide password" : "Show password";
  $("#togglePassword").setAttribute("aria-label", visible ? "Hide password" : "Show password");
}

function closeModal() {
  modal.style.display = "none";
  editingId = null;
  accountForm.reset();
}

function openDeleteModal(account) {
  deletingId = account.id;
  deleteMsg.textContent = `Delete "${account.envName}"? This cannot be undone.`;
  deleteModal.style.display = "flex";
}

function closeDeleteModal() {
  deleteModal.style.display = "none";
  deletingId = null;
}

$("#addAccountBtn").addEventListener("click", () => openModal());
$("#emptyAddBtn").addEventListener("click", () => openModal());

$("#modalClose").addEventListener("click", closeModal);
$("#cancelBtn").addEventListener("click", closeModal);

$("#deleteCancelBtn").addEventListener("click", closeDeleteModal);

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
deleteModal.addEventListener("click", (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});

$("#togglePassword").addEventListener("click", () => {
  const input = $("#password");
  const isPassword = input.type === "password";
  input.type = isPassword ? "text" : "password";
  setPasswordToggleState(isPassword);
});

searchInput.addEventListener("input", (e) => {
  renderAccounts(e.target.value);
});

accountForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = {
    envName: $("#envName").value.trim(),
    platform: $("#platform").value,
    envType: $("#envType").value,
    userName: $("#userName").value.trim(),
    password: $("#password").value,
    signInUrl: $("#signInUrl").value.trim(),
  };

  if (editingId) {
    const idx = accounts.findIndex((a) => a.id === editingId);
    if (idx !== -1) {
      accounts[idx] = { ...accounts[idx], ...data };
    }
    showToast("Account updated");
  } else {
    accounts.push({ id: crypto.randomUUID(), ...data });
    showToast("Account added");
  }

  saveAccounts();
  renderAccounts(searchInput.value);
  closeModal();
});

$("#deleteConfirmBtn").addEventListener("click", () => {
  accounts = accounts.filter((a) => a.id !== deletingId);
  saveAccounts();
  renderAccounts(searchInput.value);
  closeDeleteModal();
  showToast("Account deleted");
});

accountList.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  const account = accounts.find((a) => a.id === id);
  if (!account) return;

  switch (action) {
    case "open":
      if (account.signInUrl) {
        chrome.tabs.create({ url: account.signInUrl });
      }
      break;

    case "copy-user":
      if (account.userName) {
        navigator.clipboard.writeText(account.userName);
        btn.classList.add("copied");
        showToast("Username copied");
        setTimeout(() => btn.classList.remove("copied"), 1500);
      }
      break;

    case "copy-pass":
      if (account.password) {
        navigator.clipboard.writeText(account.password);
        btn.classList.add("copied");
        showToast("Password copied");
        setTimeout(() => btn.classList.remove("copied"), 1500);
      }
      break;

    case "edit":
      openModal(account);
      break;

    case "delete":
      openDeleteModal(account);
      break;
  }
});

loadAccounts().then(() => {
  renderAccounts();
});
