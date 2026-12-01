const HEALTH_SHEET = 'Khám sức khỏe';
const HEALTH_FIELDS = ['Ngày báo cáo (YYYY-MM-DD)', 'Lớp', 'Nhóm tuổi', 'Sĩ số', 'Số trẻ đã khám', 'Số trẻ cần theo dõi'];

function setupHealthForm() {
  const properties = PropertiesService.getScriptProperties();
  const existingId = properties.getProperty('HEALTH_FORM_ID');
  if (existingId) {
    console.log(FormApp.openById(existingId).getEditUrl());
    return;
  }
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  const owner = sheet && sheet.getOwner();
  const email = Session.getEffectiveUser().getEmail().toLowerCase();
  if (!owner || !email || owner.getEmail().toLowerCase() !== email || !sheet.getSheetByName(HEALTH_SHEET)) {
    throw new Error('Hãy chạy bằng tài khoản sở hữu bảng quản lý sức khỏe.');
  }
  const form = FormApp.create('Gửi báo cáo sức khỏe hằng ngày', false);
  form.setDescription('Chỉ nhập số liệu tổng hợp theo lớp. Mỗi lớp gửi một báo cáo cho mỗi ngày.');
  form.setCollectEmail(true);
  form.setConfirmationMessage('Đã tiếp nhận biểu mẫu. Báo cáo hợp lệ sẽ xuất hiện trong bảng nội bộ.');
  const validation = FormApp.createTextValidation().requireWholeNumber().build();
  HEALTH_FIELDS.forEach((label, index) => {
    const item = form.addTextItem().setTitle(label).setRequired(true);
    if (index >= 3) item.setValidation(validation);
  });
  properties.setProperties({ HEALTH_FORM_ID: form.getId(), HEALTH_BOOK_ID: sheet.getId(), HEALTH_ADMIN_EMAIL: email });
  ScriptApp.newTrigger('receiveHealthForm').forForm(form).onFormSubmit().create();
  console.log(form.getEditUrl());
}

function healthValues_(answers) {
  const [date, classroom, age, ...counts] = answers.map(value => String(value).trim());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Ngày phải theo dạng YYYY-MM-DD.');
  const parsed = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('Ngày không hợp lệ.');
  }
  const label = /^[\p{L}\p{M}\d][\p{L}\p{M}\d ._–-]{0,49}$/u;
  if (!label.test(classroom) || !label.test(age)) throw new Error('Tên lớp hoặc nhóm tuổi không hợp lệ.');
  if (counts.length !== 3 || counts.some(value => !/^\d{1,6}$/.test(value))) {
    throw new Error('Sĩ số và số trẻ phải là số nguyên không âm.');
  }
  const [total, examined, followUp] = counts.map(Number);
  if (followUp > examined || examined > total) throw new Error('Vui lòng đối chiếu sĩ số và các số lượng.');
  return [date, classroom, age, total, examined, followUp];
}

function receiveHealthForm(event) {
  const properties = PropertiesService.getScriptProperties();
  if (!event || !event.response || event.source.getId() !== properties.getProperty('HEALTH_FORM_ID')) return;
  const email = String(event.response.getRespondentEmail() || '').toLowerCase();
  if (!email || email !== properties.getProperty('HEALTH_ADMIN_EMAIL')) return;
  const byTitle = new Map(event.response.getItemResponses().map(item => [item.getItem().getTitle(), item.getResponse()]));
  const values = healthValues_(HEALTH_FIELDS.map(field => byTitle.get(field) || ''));
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const tab = SpreadsheetApp.openById(properties.getProperty('HEALTH_BOOK_ID')).getSheetByName(HEALTH_SHEET);
    const data = tab.getRange('A2:G1001').getValues();
    const classKey = values[1].toLowerCase();
    if (data.some(row => String(row[0]) === values[0] && String(row[1]).trim().toLowerCase() === classKey)) {
      throw new Error('Ngày và lớp đã có báo cáo. Chỉnh sửa dòng hiện có trong bảng quản lý.');
    }
    const checks = tab.getRange('G2:G1001').getFormulas();
    const position = data.findIndex((row, index) => row.slice(0, 6).every(value => value === '') && checks[index][0]);
    if (position < 0) throw new Error('Không còn dòng nhập hợp lệ trong bảng nguồn.');
    tab.getRange(position + 2, 1, 1, 6).setValues([values]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}
