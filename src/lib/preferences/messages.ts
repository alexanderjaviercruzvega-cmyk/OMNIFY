export type AppLanguage = "es" | "en"

export interface UiMessages {
  nav: {
    dashboard: string
    pricing: string
    settings: string
    collapse: string
    expandMenu: string
    collapseMenu: string
    openMenu: string
  }
  search: {
    placeholder: string
    inputPlaceholder: string
    empty: string
    sectionGroup: string
    toolAvailable: string
    toolUpcoming: string
  }
  userMenu: {
    account: string
    myAccount: string
    profile: string
    settings: string
    signOut: string
  }
  notifications: {
    title: string
    unread: (count: number) => string
    allCaughtUp: string
    markAllRead: string
    clearAll: string
    empty: string
    openSettings: string
    welcomeTitle: string
    welcomeDetail: string
    tipsTitle: string
    tipsDetail: string
    testTitle: string
    testDetail: string
  }
  settings: {
    title: string
    subtitle: string
    themeTitle: string
    themeDesc: string
    languageTitle: string
    languageDesc: string
    languageNote: string
    notificationsTitle: string
    notificationsDesc: string
    toastsLabel: string
    toastsHint: string
    soundLabel: string
    soundHint: string
    browserLabel: string
    browserHint: string
    permissionGranted: string
    permissionDenied: string
    permissionDefault: string
    permissionUnsupported: string
    testButton: string
    accountTitle: string
    accountDesc: string
    openProfile: string
  }
}

export const UI_MESSAGES: Record<AppLanguage, UiMessages> = {
  es: {
    nav: {
      dashboard: "Panel",
      pricing: "Planes",
      settings: "Configuración",
      collapse: "Contraer",
      expandMenu: "Expandir menú",
      collapseMenu: "Contraer menú",
      openMenu: "Abrir menú",
    },
    search: {
      placeholder: "Buscar herramientas o secciones...",
      inputPlaceholder: "Escribe el nombre de una herramienta o sección...",
      empty: "No se encontraron resultados.",
      sectionGroup: "Sección",
      toolAvailable: "Herramienta · Disponible",
      toolUpcoming: "Herramienta · Próximamente",
    },
    userMenu: {
      account: "Cuenta",
      myAccount: "Mi cuenta",
      profile: "Mi perfil",
      settings: "Configuración",
      signOut: "Cerrar sesión",
    },
    notifications: {
      title: "Notificaciones",
      unread: (count) =>
        count === 1 ? "1 sin leer" : `${count} sin leer`,
      allCaughtUp: "Todo al día",
      markAllRead: "Marcar leídas",
      clearAll: "Limpiar",
      empty: "No tienes notificaciones pendientes.",
      openSettings: "Configurar notificaciones",
      welcomeTitle: "Catálogo completo activo (43/43)",
      welcomeDetail:
        "Todas las herramientas de las 7 secciones ya están listas para usar.",
      tipsTitle: "Preferencias personalizadas",
      tipsDetail:
        "Ahora puedes cambiar el idioma y activar notificaciones desde Configuración.",
      testTitle: "Notificación de prueba",
      testDetail:
        "Tus preferencias de notificación en OMNIFY están funcionando correctamente.",
    },
    settings: {
      title: "Configuración",
      subtitle: "Ajusta la apariencia, el idioma y las preferencias de tu cuenta.",
      themeTitle: "Tema",
      themeDesc:
        "Alterna entre modo claro y oscuro. Se guarda automáticamente en tu navegador.",
      languageTitle: "Idioma",
      languageDesc:
        "Elige el idioma de la navegación, menús y preferencias de la interfaz.",
      languageNote: "Se guarda localmente en tu navegador.",
      notificationsTitle: "Notificaciones",
      notificationsDesc:
        "Controla los avisos en pantalla, sonidos de alerta y notificaciones del navegador.",
      toastsLabel: "Avisos en pantalla",
      toastsHint: "Muestra confirmaciones rápidas al copiar, guardar o ejecutar acciones.",
      soundLabel: "Sonidos de alerta",
      soundHint: "Reproduce un tono sutil en avisos y temporizadores.",
      browserLabel: "Notificaciones del navegador",
      browserHint: "Envía alertas del sistema cuando el navegador tiene permiso.",
      permissionGranted: "Permiso concedido",
      permissionDenied: "Bloqueado en el navegador",
      permissionDefault: "Sin permiso todavía",
      permissionUnsupported: "No compatible en este navegador",
      testButton: "Probar notificación",
      accountTitle: "Cuenta",
      accountDesc: "Edita el nombre de tu perfil y administra el acceso.",
      openProfile: "Abrir perfil",
    },
  },
  en: {
    nav: {
      dashboard: "Dashboard",
      pricing: "Plans",
      settings: "Settings",
      collapse: "Collapse",
      expandMenu: "Expand menu",
      collapseMenu: "Collapse menu",
      openMenu: "Open menu",
    },
    search: {
      placeholder: "Search tools or sections...",
      inputPlaceholder: "Type a tool or section name...",
      empty: "No matching results found.",
      sectionGroup: "Section",
      toolAvailable: "Tool · Available",
      toolUpcoming: "Tool · Coming soon",
    },
    userMenu: {
      account: "Account",
      myAccount: "My account",
      profile: "My profile",
      settings: "Settings",
      signOut: "Sign out",
    },
    notifications: {
      title: "Notifications",
      unread: (count) => `${count} unread`,
      allCaughtUp: "All caught up",
      markAllRead: "Mark read",
      clearAll: "Clear",
      empty: "You have no notifications.",
      openSettings: "Notification settings",
      welcomeTitle: "Full catalog active (43/43)",
      welcomeDetail:
        "All tools across all 7 OMNIFY sections are ready to use.",
      tipsTitle: "Personal preferences",
      tipsDetail:
        "You can now switch interface language and manage alerts in Settings.",
      testTitle: "Test notification",
      testDetail:
        "Your OMNIFY notification preferences are working properly.",
    },
    settings: {
      title: "Settings",
      subtitle: "Customize appearance, interface language, and account preferences.",
      themeTitle: "Theme",
      themeDesc:
        "Switch between light and dark mode. Saved automatically in your browser.",
      languageTitle: "Language",
      languageDesc:
        "Choose the display language for navigation, menus, and interface preferences.",
      languageNote: "Saved locally in your browser.",
      notificationsTitle: "Notifications",
      notificationsDesc:
        "Control on-screen toasts, subtle alert chimes, and browser notifications.",
      toastsLabel: "On-screen alerts",
      toastsHint: "Show quick confirmation banners when copying, saving, or running actions.",
      soundLabel: "Alert sounds",
      soundHint: "Play a subtle tone on test alerts and timers.",
      browserLabel: "Browser notifications",
      browserHint: "Send native desktop alerts when browser permission is granted.",
      permissionGranted: "Permission granted",
      permissionDenied: "Blocked in browser",
      permissionDefault: "Not granted yet",
      permissionUnsupported: "Not supported in this browser",
      testButton: "Send test notification",
      accountTitle: "Account",
      accountDesc: "Edit your profile name and manage account access.",
      openProfile: "Open profile",
    },
  },
}
