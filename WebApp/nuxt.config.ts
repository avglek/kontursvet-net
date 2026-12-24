// Цель dev-прокси на .NET API. По умолчанию — локальный запуск (dotnet watch).
// В Docker задаётся через NUXT_API_PROXY_TARGET (например, http://api:5136).
const apiProxyTarget =
  process.env.NUXT_API_PROXY_TARGET || 'http://localhost:5136';

export default defineNuxtConfig({
  compatibilityDate: '2026-09-01',
  devtools: { enabled: false },

  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      titleTemplate: '%s — КонтурСвет',
      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        {
          name: 'description',
          content:
            'КонтурСвет — световое оформление домов и участков в Санкт-Петербурге и Ленинградской области. Контурная подсветка, бахрома, оформление деревьев и комплексные решения.',
        },
        {
          name: 'keywords',
          content:
            'световое оформление, контурная подсветка, бахрома, подсветка дома, световой дизайн, Санкт-Петербург, Ленинградская область, КонтурСвет',
        },
        { name: 'author', content: 'КонтурСвет' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' },
        { property: 'og:locale:alternate', content: 'en_US' },
        { property: 'og:site_name', content: 'КонтурСвет' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png',
        },
      ],
    },
  },

  // Отключаем загрузку шрифтов по сети
  // Устанавливаем шрифт npm install @fontsource-variable/inter
  modules: [
    '@nuxt/fonts',
    '@nuxt/image',
    '@stolbov.r/nuxt-font-loader',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@rkaliev/nuxt-yandex-metrika',
  ],

  // // Яндекс Метрика подключается только этим модулем: он грузит tag.js и
  // // инициализирует счётчик. В dev и при пустом id работает mock-заглушкой —
  // // ничего не шлётся.
  // yandexMetrika: {
  //   // ID счётчика из NUXT_PUBLIC_YANDEX_METRIKA_ID (см. .env.example)
  //   id: process.env.NUXT_PUBLIC_YANDEX_METRIKA_ID || '',
  //   // Вебвизор: записи сессий и тепловые карты
  //   webvisor: true,
  //   // До согласия из баннера (app/components/CookieConsent.vue) tag.js не
  //   // загружается и ничего не отправляется. При requireConsent модуль сам
  //   // отказывается и от <noscript>-пикселя — он не ставит cookie в обход
  //   // согласия, поэтому noJS здесь включать не нужно.
  //   requireConsent: true,
  //   // Автоотслеживание выключено: модуль считает все маршруты подряд, а визиты
  //   // в /admin/** в статистике не нужны. Хиты по публичным страницам отправляет
  //   // app/plugins/metrika-hits.client.ts через useYandexMetrika().hit().
  //   autoTracking: false,
  // },
  yandexMetrika: {
    id: process.env.NUXT_PUBLIC_YANDEX_METRIKA_ID || '',
    webvisor: false, // Отключаем Вебвизор — это ключевой момент для 152-ФЗ
    requireConsent: false, // <-- ВАЖНО: отключаем встроенное управление согласием
    autoTracking: false,
    triggerEvent: false, // <-- Попробуйте добавить эту опцию
  },

  fonts: {
    // 1. Указываем, какие шрифты брать из установленных npm-пакетов
    families: [{ name: 'Inter', provider: 'npm' }],
    // 2. Отключаем сетевой поиск unifont по реестру Fontsource, чтобы убрать ошибку
    // 1. Отключаем ВСЕ внешние сетевые API, которые вызывают ошибки
    providers: {
      google: false,
      fontsource: false,
      fontshare: false,
      bunny: false,
    },
  },

  // Загрузка локальных шрифтов.
  fontLoader: {
    local: [
      {
        family: 'Inter Display',
        src: '/fonts/InterDisplay-Bold.woff2',
        weight: '700',
        preload: true,
        display: 'swap',
        style: 'normal',
      },
      {
        family: 'Inter Display',
        src: '/fonts/InterDisplay-SemiBold.woff2',
        weight: '600',
        preload: true,
        display: 'swap',
        style: 'normal',
      },
      {
        family: 'Open Sans',
        src: '/fonts/OpenSans-Regular.woff2',
        weight: '400',
        preload: true,
        display: 'swap',
        style: 'normal',
      },
      {
        family: 'Open Sans',
        src: '/fonts/OpenSans-SemiBold.woff2',
        weight: '600',
        preload: true,
        display: 'swap',
        style: 'normal',
      },
    ],
  },
  // Проксирование API на .NET backend (в dev-режиме)
  $development: {
    // В Docker (особенно на Windows/macOS) inotify не проходит через bind mount,
    // из-за чего watcher Vite/Nuxt не видит изменения исходников и HMR не работает.
    // Переводим наблюдение на опрос — синхронно с DOTNET_USE_POLLING_FILE_WATCHER
    // на стороне API (см. docker-compose.dev.yml).
    vite: {
      server: {
        watch: { usePolling: true, interval: 300 },
      },
    },
    runtimeConfig: {
      public: {
        apiBase: '', // пусто — значит, все запросы идут на /api/** и проксируются
      },
    },
    routeRules: {
      '/api/**': { proxy: `${apiProxyTarget}/api/**` },
      '/uploads/**': { proxy: `${apiProxyTarget}/uploads/**` },
    },
  },

  // Прод: apiBase из env
  runtimeConfig: {
    // Внутренний адрес API для серверных роутов Nuxt (не доступен из браузера)
    apiInternalBase:
      process.env.NUXT_API_INTERNAL_BASE || 'http://localhost:5136',
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
      privacy: {
        fio: '',
        inn: '',
        ogrnip: '',
        email: '',
      },
    },
  },

  // Глобальные стили
  css: ['~/assets/scss/main.scss'],

  // i18
  i18n: {
    defaultLocale: 'ru',
    langDir: 'locales',
    locales: [
      { code: 'ru', language: 'ru-RU', file: 'ru.json' },
      { code: 'en', language: 'en-US', file: 'en.json' },
    ],
  },

  // nuxt.config.ts
  routeRules: {
    '/admin/**': { appLayout: 'admin', ssr: false },
  },
});
