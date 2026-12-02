"use strict";

const $ = id => document.getElementById(id);
const form = $("track-form");
const criterion = form.elements.namedItem("criterion");
const message = $("track-message");
const storageKey = "mamnon-kpi-tracking-v1";
const statusNames = {
  assigned: "Đã giao",
  working: "Đang thực hiện",
  submitted: "Chờ duyệt",
  returned: "Yêu cầu bổ sung",
  approved: "Đã duyệt",
  closed: "Đã chốt",
};
const transitions = {
  assigned: ["working", "submitted"],
  working: ["submitted"],
  submitted: ["returned", "approved"],
  returned: ["working", "submitted"],
  approved: ["closed"],
  closed: [],
};
const dateOnly = new Intl.DateTimeFormat("sv-SE", {timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short"});
const dateTime = new Intl.DateTimeFormat("vi-VN", {timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short"});
const criteria = new Map();

function read() {
  try {
    const current = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(current) ? current : null;
  } catch {
    return null;
  }
}

function save(transform) {
  const current = read();
  if (!current) {
    message.textContent = "Không đọc được sổ theo dõi trên thiết bị này.";
    return false;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(transform(current)));
    return true;
  } catch (error) {
    message.textContent = error.message || "Không lưu được sổ theo dõi.";
    return false;
  }
}

function node(tag, text = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

const lastState = item => item.history.at(-1).state;
function overdue(item) {
  return item.due < dateOnly.format(new Date()) && ["assigned", "working", "returned"].includes(lastState(item));
}

function filtered(items) {
  const period = $("track-period").value;
  const state = $("track-state").value;
  const term = $("track-search").value.trim().toLocaleLowerCase("vi");
  return items.filter(item => (!period || item.period === period) &&
    (!state || (state === "late" ? overdue(item) : lastState(item) === state)) &&
    [item.person, item.assignment, item.code, item.title].some(field => field.toLocaleLowerCase("vi").includes(term))
  );
}

function updateForm(item) {
  const state = lastState(item);
  const available = transitions[state];
  if (!available.length) return null;
  const update = node("form");
  update.className = "track-update";
  const destination = node("label", "Trạng thái tiếp theo");
  const select = node("select");
  select.append(...available.map(code => new Option(statusNames[code], code)));
  destination.append(select);
  const details = node("label", "Mã hồ sơ hoặc ghi chú");
  const note = node("input");
  note.maxLength = 240;
  details.append(note);
  const button = node("button", "Ghi nhận");
  button.className = "button reset";
  update.append(destination, details, button);
  update.onsubmit = event => {
    event.preventDefault();
    const next = select.value;
    const description = note.value.trim();
    if (next === "returned" && !description) {
      message.textContent = "Nhập nội dung cần bổ sung.";
      note.focus();
      return;
    }
    const saved = save(items => items.map(current => {
      if (current.id !== item.id) return current;
      if (current.history.length !== item.history.length || !transitions[lastState(current)].includes(next)) {
        throw Error("Nhiệm vụ đã được thay đổi ở cửa sổ khác. Hãy cập nhật lại.");
      }
      return {...current, history: [...current.history, {state:next, note:description, at:new Date().toISOString()}]};
    }));
    render(item.id);
    if (saved) message.textContent = "Đã ghi nhận " + statusNames[next].toLocaleLowerCase("vi") + ".";
  };
  return update;
}

function render(keepOpen) {
  const container = $("track-list");
  const open = new Set(Array.from(container.querySelectorAll("details[open]"), detail => detail.dataset.id));
  const items = read();
  container.replaceChildren();
  if (!items) {
    $("track-count").textContent = "Không đọc được sổ theo dõi trên thiết bị này.";
    return;
  }
  const matches = filtered(items);
  $("track-count").textContent = `${matches.length}/${items.length} nhiệm vụ · ${matches.filter(overdue).length} quá hạn chưa nộp hoặc đang bổ sung`;
  for (const item of matches) {
    const card = node("details");
    card.className = "card";
    card.dataset.id = item.id;
    card.open = open.has(item.id) || item.id === keepOpen;
    const state = statusNames[lastState(item)];
    card.append(node("summary", `${item.assignment} · ${item.person} · ${state}`),
      node("p", `${item.code} · ${item.title} · Kỳ ${item.period} · Hạn ${item.due}`));
    if (overdue(item)) {
      const flag = node("p", "Quá hạn theo ngày nộp");
      flag.className = "track-late";
      card.append(flag);
    }
    const history = node("ol");
    for (const step of item.history) {
      history.append(node("li", `${dateTime.format(new Date(step.at))} · ${statusNames[step.state]}${step.note ? " · " + step.note : ""}`));
    }
    card.append(history);
    const update = updateForm(item);
    if (update) card.append(update);
    container.append(card);
  }
}

form.onsubmit = event => {
  event.preventDefault();
  const values = new FormData(form);
  const code = values.get("criterion");
  const person = values.get("person").trim();
  const assignment = values.get("assignment").trim();
  const {job:title} = criteria.get(code) ?? {};
  if (!title || !person || !assignment) {
    message.textContent = "Chọn mã KPI và nhập mã nhân sự, mã giao việc.";
    return;
  }
  const record = {id:crypto.randomUUID(), code, title, person, assignment,
    due:values.get("due"), period:values.get("period"),
    history:[{state:"assigned", at:new Date().toISOString(), note:""}]};
  const saved = save(items => {
    if (items.some(i => i.period === record.period && i.person.toUpperCase() === person.toUpperCase() &&
      i.assignment.toUpperCase() === assignment.toUpperCase())) {
      throw Error("Mã giao việc đã tồn tại cho mã nhân sự này trong kỳ.");
    }
    return [record, ...items];
  });
  if (saved) {
    form.elements.namedItem("assignment").value = "";
    message.textContent = "Đã ghi nhận giao việc.";
    render(record.id);
  }
};

function historyRows(items) {
  const rows = [["Kỳ", "Mã nhân sự", "Mã giao việc", "Mã KPI", "Đầu việc", "Hạn nộp", "Thời điểm (Việt Nam)", "Trạng thái", "Mã hồ sơ hoặc ghi chú"]];
  for (const item of items) {
    for (const entry of item.history) rows.push([item.period, item.person, item.assignment, item.code, item.title,
      item.due, dateTime.format(new Date(entry.at)), statusNames[entry.state], entry.note]);
  }
  return rows;
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = node("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("track-excel").onclick = () => {
  const items = read();
  if (!items) {
    message.textContent = "Không đọc được sổ theo dõi để xuất Excel.";
    return;
  }
  const matches = filtered(items);
  if (!matches.length) {
    message.textContent = "Không có nhiệm vụ phù hợp với bộ lọc để xuất Excel.";
    return;
  }
  const rows = [[], ["KPI CÁ NHÂN THEO THÁNG"], ["Dữ liệu theo bộ lọc; mã nhân sự và mã giao việc xem tại cột Ghi chú."], [],
    ["Tháng", "STT", "KPI cá nhân", "Nhóm công việc", "Liên kết KPI/NV Phòng", "Mã KH tháng", "Trọng số", "Tiêu chí/Kế hoạch", "ĐVT", "KH", "Phương pháp đo", "Minh chứng", "Hạn hoàn thành", "Thực hiện (TH)", "Hoàn thành", "Điểm quy đổi", "Trạng thái", "Ghi chú"]];
  for (const [index, item] of matches.entries()) {
    const last = item.history.at(-1);
    const n = rows.length + 1;
    rows.push([item.period, String(index + 1), item.title, "", "", item.code, "", "", "", "", "", "", item.due, "",
      {formula:`IF(OR(J${n}="",N${n}="",J${n}=0),"",N${n}/J${n})`},
      {formula:`IF(OR(O${n}="",G${n}=""),"",MIN(O${n},1)*G${n})`}, statusNames[last.state],
      `Mã nhân sự: ${item.person}; Mã giao việc: ${item.assignment}; Quá hạn: ${overdue(item) ? "Có" : "Không"}; Cập nhật: ${dateTime.format(new Date(last.at))}${last.note ? "; " + last.note : ""}`]);
  }
  try {
    const workbook = window.createKpiWorkbook([
      {name:"KPI Cá Nhân Theo Tháng", rows, template:true, widths:[12,6,35,18,16,14,12,28,10,10,16,24,16,15,14,14,20,45]},
      {name:"Lịch sử xử lý", rows:historyRows(matches), widths:[12,16,22,12,44,15,25,23,42]},
    ]);
    const suffix = $("track-period").value || dateOnly.format(new Date());
    download(workbook, "Theo_doi_KPI_" + suffix + ".xlsx");
    message.textContent = "Đã xuất " + matches.length + " nhiệm vụ theo bộ lọc hiện tại.";
  } catch {
    message.textContent = "Không tạo được tệp Excel. Hãy tải lại trang và thử lại.";
  }
};

for (const id of ["track-state", "track-period", "track-search"]) $(id).addEventListener("input", () => render());
$("track-state").append(new Option("Tất cả", ""), new Option("Quá hạn", "late"),
  ...Object.entries(statusNames).map(([key, name]) => new Option(name, key)));
form.elements.namedItem("period").value = dateOnly.format(new Date()).slice(0,7);
window.addEventListener("storage", event => { if (event.key === storageKey || event.key === null) render(); });
render();

async function loadCriteria() {
  try {
    const response = await fetch("kpi-data.json", {cache:"no-cache"});
    if (!response.ok) throw Error();
    const list = await response.json();
    for (const item of list) criteria.set(item.id, item);
    criterion.replaceChildren(new Option("Chọn mã KPI", ""),
      ...list.map(item => new Option(`${item.id} · ${item.job}`, item.id)));
    criterion.disabled = false;
    form.querySelector("button").disabled = false;
  } catch {
    criterion.replaceChildren(new Option("Không tải được danh mục", ""));
    message.textContent = "Không tải được danh mục để ghi nhiệm vụ mới. Có thể xem và cập nhật nhiệm vụ đã lưu.";
  }
}
loadCriteria();

