"use strict";

const byId = (id) => document.getElementById(id);
const fields = ["id", "role", "job", "quality", "target", "proof"];
const roleFilter = byId("kpi-role");
const search = byId("kpi-search");
const status = byId("kpi-status");
const list = byId("kpi-list");
let published = [];

function element(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function render() {
  const items = published;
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
    fragment.append(card);
  }
  list.replaceChildren(fragment);
  status.textContent = `${matches.length}/${items.length} tiêu chí · Đã công bố`;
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
    search.addEventListener("input", render);
    roleFilter.addEventListener("change", render);
    render();
  } catch {
    status.textContent = "Không tải được danh mục KPI. Hãy tải lại trang hoặc liên hệ quản trị viên.";
  }
}

loadCatalog();
