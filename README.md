# CORP SHELL — промышленный SPA-портал

Стартовый фронтенд-шелл для корпоративного портала автоматизаций в индустриальном стиле. Решение дает единый UX-слой, а прикладные подсистемы подключаются как независимые виджеты.

## Что уже реализовано

- Единая оболочка портала: бренд, глобальный поиск, меню, карта направлений.
- Карточки направлений (без проектов) по образцу из макета.
- Интеграционная зона, где рендерятся сервисы конкретного направления.
- Подготовка под три типа подключения сервисов:
  1. `iframe`
  2. `web-component`
  3. `module-federation` (контейнер для remote-модуля)
- Манифест `services.manifest.json` для конфигурационного подключения без переписывания UI.

## Как запустить

```bash
python3 -m http.server 4173
```

Открыть `http://localhost:4173`.

## Структура

- `index.html` — shell layout.
- `styles.css` — индустриальная UI-тема.
- `app.js` — рендер направлений + интеграционных виджетов.
- `services.manifest.json` — таблица подключаемых сервисов.

## Как подключать новые сервисы

### 1) Через iFrame (быстро для legacy)

В `services.manifest.json` добавьте:

```json
{
  "hr": [
    {
      "name": "Мои отпуска",
      "tech": "Laravel / PHP",
      "description": "Кадровые заявки",
      "mode": "iframe",
      "url": "https://hr.company.local/widget/vacation"
    }
  ]
}
```

**Требования на стороне сервиса:**
- разрешить встраивание с домена портала (CSP `frame-ancestors`),
- настроить SSO (обычно OIDC/SAML + cookie/token bridge),
- добавить postMessage API для событий (например, открытие карточки сотрудника).

### 2) Через Web Component (изолированный виджет)

В манифест:

```json
{
  "it": [
    {
      "name": "IT заявки",
      "tech": "PHP/GLPI",
      "description": "Обращения пользователей",
      "mode": "web-component",
      "tagName": "it-requests-widget"
    }
  ]
}
```

Далее подключить JS-бандл, который регистрирует тег:

```html
<script src="https://it.company.local/widget.js" defer></script>
```

И реализовать в виджете контракт:
- вход: `window.CorpShellContext` (user, roles, locale, tokens),
- выход: `window.dispatchEvent(new CustomEvent('corp-shell:navigate', { detail: {...} }))`.

### 3) Через Module Federation (для React/Vue микрофронтов)

В манифест:

```json
{
  "finance": [
    {
      "name": "Финансы",
      "tech": "React MFE",
      "description": "Финансовый дашборд",
      "mode": "module-federation",
      "remote": "financeRemote@https://finance.company.local/remoteEntry.js",
      "exposedModule": "./Widget"
    }
  ]
}
```

Далее расширить `mountWidget()` в `app.js`: загрузить `remoteEntry.js`, вызвать `container.get(exposedModule)` и отрендерить виджет в `host`.

## Рекомендуемый enterprise-контур

1. **Auth/SSO:** единый провайдер (Keycloak/Azure AD/ADFS).
2. **API Gateway/BFF:** прокси и нормализация API для фронтов.
3. **Feature flags:** включение сервисов по ролям/площадкам.
4. **Observability:** централизованный лог и трассировка фронта.
5. **Design tokens:** единая тема для всех микрофронтов.
6. **Контракт интеграции:** versioned JSON schema для манифеста.

## Следующий шаг

Можно перевести этот прототип на React/Vue shell, оставить текущую структуру манифеста и добавить real runtime loader для Module Federation и событийную шину между виджетами.
