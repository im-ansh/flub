export { cn } from "cn"

export function triggerHaptic(type: 'light' | 'medium' | 'heavy' = 'light') {
  if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
    if (type === 'light') window.navigator.vibrate(10);
    else if (type === 'medium') window.navigator.vibrate(20);
    else window.navigator.vibrate([30, 40, 30]);
  }
}
