"use strict";

const byId = (id) => document.getElementById(id);
const fields = ["id", "role", "job", "quality", "target", "proof"];
const form = byId("kpi-form");
const editor = byId("kpi-admin");
const roleFilter = byId("kpi-role");
const search = byId("kpi-search");
const status = byId("kpi-status");
const draftStatus = byId("kpi-draft-status");
const list = byId("kpi-list");
let published = [];
let draft = [];
let editing = null;

function element(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function action(label, callback) {
  const button = element("button", label);
  button.type = "button";
  button.className = "button reset";
  button.addEventListener("click", callback);
  return button;
}

function entries() {
  return editor.open ? draft : published;
}

function render() {
  const items = entries();
  const previousRole = roleFilter.value;
  const roles = [...new Set(items.map(({ role }) => role))].sort((a, b) => a.localeCompare(b, "vi"));
  roleFilter.replaceChildren(new Option("Tất cả", ""), ...roles.map((role) => new Option(role, role)));
  if (roles.includes(previousRole)) roleFilter.value = previousRole;

  const term = search.value.trim().toLocaleLowerCase("vi");
  const matches = items.filter((item) =>
    (!roleFilter.value || item.role === roleFilter.value) &&
    `${item.id} ${item.job}`.toLocaleLowerCase("vi").includes(term)
  );
  const fragment = document.createDocumentFragment();
  for (const item of matches) {
    const card = document.createElement("article");
    card.className = "card";
    card.append(element("p", `${item.id} · ${item.role}`), element("h3", item.job));
    const details = document.createElement("dl");
    for (const [label, value] of [
      ["Điều kiện nghiệm thu", item.quality],
      ["Chỉ tiêu mẫu", item.target],
      ["Minh chứng", item.proof],
    ]) {
      details.append(element("dt", label), element("dd", value));
    }
    card.append(details);
    if (editor.open) {
      const actions = document.createElement("div");
      actions.className = "actions";
      actions.append(action("Sửa", () => openForm(item)), action("Xóa", () => remove(item)));
      card.append(actions);
    }
    fragment.append(card);
  }
  list.replaceChildren(fragment);
  status.textContent = `${matches.length}/${items.length} tiêu chí · ${editor.open ? "Bản nháp" : "Đã công bố"}`;
}

function openForm(item = null) {
  editing = item;
  for (const key of fields) form.elements.namedItem(key).value = item?.[key] ?? "";
  form.hidden = false;
  form.elements.namedItem("id").focus();
}

function closeForm() {
  editing = null;
  form.hidden = true;
}

function remove(item) {
  if (!confirm(`Xóa ${item.id} khỏi bản nháp?`)) return;
  draft = draft.filter((entry) => entry !== item);
  if (editing === item) closeForm();
  draftStatus.textContent = `Đã xóa ${item.id} khỏi bản nháp.`;
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const item = Object.fromEntries(fields.map((key) => [key, form.elements.namedItem(key).value.trim()]));
  if (!fields.every((key) => item[key])) {
    draftStatus.textContent = "Điền đủ các trường của tiêu chí.";
    return;
  }
  if (draft.some((entry) => entry !== editing && entry.id.toUpperCase() === item.id.toUpperCase())) {
    draftStatus.textContent = "Mã KPI đã tồn tại.";
    return;
  }
  if (editing) draft = draft.map((entry) => entry === editing ? item : entry);
  else draft.push(item);
  draftStatus.textContent = `Đã lưu ${item.id} vào bản nháp.`;
  closeForm();
  render();
});

function downloadDraft() {
  const data = new Blob([JSON.stringify(draft, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = "kpi-data.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function validCatalog(value) {
  return Array.isArray(value) && value.every((item) =>
    item && fields.every((key) => typeof item[key] === "string" && item[key].trim()) &&
    /^[A-Za-z0-9][A-Za-z0-9_.-]{0,31}$/.test(item.id)
  ) && new Set(value.map((item) => item.id.toUpperCase())).size === value.length;
}

async function loadCatalog() {
  try {
    const response = await fetch("kpi-data.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Catalog request failed");
    const value = await response.json();
    if (!validCatalog(value)) throw new Error("Invalid catalog");
    published = value;
    draft = value.slice();
    byId("kpi-new").disabled = false;
    byId("kpi-download").disabled = false;
    byId("kpi-new").addEventListener("click", () => openForm());
    byId("kpi-cancel").addEventListener("click", closeForm);
    byId("kpi-download").addEventListener("click", downloadDraft);
    editor.addEventListener("toggle", render);
    search.addEventListener("input", render);
    roleFilter.addEventListener("change", render);
    render();
  } catch {
    status.textContent = "Không tải được danh mục KPI. Hãy tải lại trang hoặc liên hệ quản trị viên.";
  }
}

loadCatalog();
