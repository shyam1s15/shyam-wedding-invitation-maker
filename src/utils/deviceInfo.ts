const DEVICE_LABEL_KEY = 'kankotri_device_label_v1';

export function detectBrowserDevice(): string {
  if (typeof navigator === 'undefined') return 'Unknown Device';
  const ua = navigator.userAgent || '';

  let os = 'Device';
  if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/iPad/i.test(ua)) os = 'iPad';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'Mac';
  else if (/Windows/i.test(ua)) os = 'Windows PC';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = '';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';

  return browser ? `${os} · ${browser}` : os;
}

export function getSavedDeviceLabel(): string {
  try {
    const saved = localStorage.getItem(DEVICE_LABEL_KEY);
    if (saved && saved.trim().length > 0) {
      return saved.trim().slice(0, 100);
    }
  } catch {
    // ignore storage access issues
  }
  return detectBrowserDevice().slice(0, 100);
}

export function saveDeviceLabel(label: string): string {
  const sanitized = label.trim().slice(0, 100) || detectBrowserDevice().slice(0, 100);
  try {
    localStorage.setItem(DEVICE_LABEL_KEY, sanitized);
  } catch {
    // ignore storage access issues
  }
  return sanitized;
}
