/**
 * Учёт визитов Яндекс Метрики.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const metrika = useYandexMetrika();
  const router = useRouter();
  const { choice, isGranted, grantBasic } = useCookieConsent();

  const isTracked = (path: string) => !isAdminPath(path);
  let lastSent: string | undefined;

  const sendHit = () => {
    const route = router.currentRoute.value;
    if (!isTracked(route.path) || route.fullPath === lastSent) return;
    lastSent = route.fullPath;

    // Отправляем хит только если согласие получено (в т.ч. автоматическое базовое)
    if (isGranted.value) {
      metrika.hit(route.fullPath, { title: document.title });
    }
  };

  // Если это первый визит (pending), автоматически даем согласие на базовую аналитику.
  // Это критически важно: Метрика зафиксирует yclid и факт перехода,
  // даже если пользователь закроет сайт, не нажимая кнопки в баннере.
  if (choice.value === 'pending') {
    grantBasic();
  }

  // Инициализируем счетчик, если согласие есть
  if (isGranted.value) {
    metrika.grantConsent();
  }

  // Следим за ручным изменением выбора через баннер
  watch(choice, (value) => {
    if (value === 'granted') {
      metrika.grantConsent();
      lastSent = void 0; // Сбрасываем, чтобы отправить хит текущей страницы
      sendHit();
    }
  });

  // Отправка хита при завершении навигации
  nuxtApp.hook('page:finish', sendHit);
  // Страховка для первого просмотра
  nuxtApp.hook('app:suspense:resolve', sendHit);
});
