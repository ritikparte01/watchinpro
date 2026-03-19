// Web Push subscription utilities

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}

/**
 * Register the service worker and subscribe to Web Push.
 * Saves subscription to Supabase for the given user.
 * @param {object} supabase - Supabase client instance
 * @param {string} userId   - The logged-in user's ID
 * @param {string} userType - 'guard' or 'resident'
 * @param {string} flatNumber - Resident's flat number (or null for guard)
 */
export async function registerPushSubscription(supabase, userId, userType, flatNumber) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.warn('Push notifications not supported in this browser.');
    return;
  }

  try {
    // Register service worker
    const registration = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;

    // Request permission
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.warn('Notification permission denied.');
      return;
    }

    // Check if already subscribed
    let subscription = await registration.pushManager.getSubscription();

    // Subscribe if not already
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
    }

    // Save subscription to Supabase
    const subscriptionJson = subscription.toJSON();
    await supabase.from('push_subscriptions').upsert({
      user_id: userId,
      user_type: userType,
      flat_number: flatNumber || null,
      endpoint: subscriptionJson.endpoint,
      p256dh: subscriptionJson.keys?.p256dh,
      auth: subscriptionJson.keys?.auth,
    }, { onConflict: 'user_id' });

    console.log('✅ Push subscription registered for', userType, userId);
  } catch (err) {
    console.error('Push subscription error:', err);
  }
}
