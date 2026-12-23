/**
 * Согласие на аналитические файлы cookie.
 */
export type CookieConsentChoice = 'granted' | 'declined' | 'pending';

const STORAGE_KEY = 'kontursvet.cookie-consent.v2'; // v2 для сброса старых кэшей
const choice = ref<CookieConsentChoice>('pending');
let loaded = false;

export function loadCookieConsent(): CookieConsentChoice {
  if (loaded) return choice.value;
  loaded = true;
  if (import.meta.client) {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'granted' || stored === 'declined') {
        choice.value = stored;
      } else {
        choice.value = 'pending';
      }
    } catch {
      choice.value = 'pending';
    }
  }
  return choice.value;
}

function save(value: CookieConsentChoice) {
  choice.value = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Игнорируем ошибки приватного режима
  }
}

export function useCookieConsent() {
  loadCookieConsent();

  const isGranted = computed(() => choice.value === 'granted');
  const isPending = computed(() => choice.value === 'pending');

  return {
    choice: readonly(choice),
    isGranted,
    isPending,
    accept: () => save('granted'),
    decline: () => save('declined'),
    // Безопасный метод для автоматического разрешения базовой аналитики
    grantBasic: () => {
      if (choice.value === 'pending') {
        save('granted');
      }
    },
    reset: () => {
      choice.value = 'pending';
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
    },
  };
}
