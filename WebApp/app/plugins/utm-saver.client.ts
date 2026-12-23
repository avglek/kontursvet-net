/**
 * Сохраняет рекламные метки (yclid, utm_*) в localStorage при первом заходе.
 * Это гарантирует, что даже если пользователь примет cookie на второй странице,
 * мы сможем связать визит с исходным рекламным кликом.
 */
export default defineNuxtPlugin(() => {
  if (!import.meta.client) return;

  const params = new URLSearchParams(window.location.search);
  const utmKeys = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'yclid',
  ];

  const savedData: Record<string, string> = {};
  let hasNewUtm = false;

  utmKeys.forEach((key) => {
    const value = params.get(key);
    if (value) {
      savedData[key] = value;
      hasNewUtm = true;
    } else {
      // Пытаемся восстановить из localStorage, если в URL уже нет
      const saved = localStorage.getItem(`kontursvet_${key}`);
      if (saved) {
        savedData[key] = saved;
      }
    }
  });

  // Если нашли новые метки в URL, сохраняем их
  if (hasNewUtm) {
    Object.entries(savedData).forEach(([key, value]) => {
      localStorage.setItem(`kontursvet_${key}`, value);
    });
  }
});
