const meetForm = document.querySelector('#meet-join');
const meetEntry = document.querySelector('#meet-entry');
const meetMessage = document.querySelector('#meet-message');
const meetOrigin = 'https://meet.google.com';

function meetingCode(value) {
  let candidate = value.trim().toLowerCase();
  if (candidate.startsWith('meet.google.com/')) candidate = 'https://' + candidate;
  if (candidate.includes('://')) {
    try {
      const url = new URL(candidate);
      if (url.origin !== meetOrigin || url.username || url.password) return null;
      candidate = url.pathname.replace(/^\/|\/$/g, '');
    } catch {
      return null;
    }
  }
  const match = candidate.match(/^([a-z]{3})-?([a-z]{4})-?([a-z]{3})$/);
  return match ? match.slice(1).join('-') : null;
}

meetForm.hidden = false;
meetEntry.addEventListener('input', () => {
  meetMessage.textContent = '';
  meetEntry.removeAttribute('aria-invalid');
});

meetForm.addEventListener('submit', event => {
  event.preventDefault();
  const code = meetingCode(meetEntry.value);
  if (!code) {
    meetMessage.textContent = 'Hãy nhập mã hợp lệ (ví dụ abc-defg-hij) hoặc đường dẫn từ meet.google.com.';
    meetEntry.setAttribute('aria-invalid', 'true');
    meetEntry.focus();
    return;
  }
  window.location.assign(meetOrigin + '/' + code);
});
