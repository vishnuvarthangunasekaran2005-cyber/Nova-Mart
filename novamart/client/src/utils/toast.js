// Lightweight toast notifications without an external library

let toastContainer = null;

function getContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

function show(message, type = 'info', duration = 3500) {
  const container = getContainer();
  const el = document.createElement('div');

  const colors = {
    success: 'bg-green-600 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-navy text-white',
    warning: 'bg-amber-500 text-white',
  };

  el.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-modal text-sm font-medium max-w-xs transition-all duration-300 ${colors[type]} animate-slide-up`;
  el.textContent = message;

  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

const toast = {
  success: (msg) => show(msg, 'success'),
  error: (msg) => show(msg, 'error'),
  info: (msg) => show(msg, 'info'),
  warning: (msg) => show(msg, 'warning'),
};

export default toast;
