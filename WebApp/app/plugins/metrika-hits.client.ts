/**
 * Учёт визитов Яндекс Метрики.
 * При requireConsent: false счётчик инициализируется сразу,
 * хиты отправляются без задержек и без nohit=1.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const metrika = useYandexMetrika();
  const router = useRouter();
  const { grantBasic } = useCookieConsent();

  const isTracked = (path: string) => !isAdminPath(path);
  let lastSent: string | undefined;

  const sendHit = () => {
    const route = router.currentRoute.value;
    if (!isTracked(route.path) || route.path === lastSent) return;
    lastSent = route.path;

    metrika.hit(route.fullPath, { title: document.title });
  };

  // Автоматически даём "базовое согласие" для совместимости с логикой баннера
  grantBasic();

  // Первый хит при загрузке страницы
  sendHit();

  // Хиты при клиентской навигации
  nuxtApp.hook('page:finish', sendHit);
});
