// Browser Notifications utility

/**
 * Request notification permission from the browser.
 * Call this once when the app loads.
 */
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    await Notification.requestPermission();
  }
};

/**
 * Show a browser notification.
 * @param {string} title - The notification title.
 * @param {string} body  - The notification body message.
 * @param {string} icon  - Optional icon URL.
 */
export const showNotification = (title, body, icon = '/images/logo/logo_line.png') => {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    new Notification(title, {
      body,
      icon,
      badge: icon,
    });
  } catch (e) {
    console.warn('Notification error:', e);
  }
};
