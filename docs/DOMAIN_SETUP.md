# Подключение kroymetr.ru

Владелец подключил `kroymetr.ru`, подтвердил владение в GitHub и настроил записи A, AAAA и CNAME в Timeweb. Основной адрес — `https://kroymetr.ru/` без www. Владелец подтвердил работу HTTPS на обоих языках. Слияние в `dev` выполняет владелец. До отдельного одобрения выпуска действует `PREVIEW` с `noindex,nofollow`.

## Локальная проверка

В [pages-preview.yml](../.github/workflows/pages-preview.yml) переменные заданы в `jobs.build.env` для всех шагов, включая проверку `dist` и браузерные тесты. Для локального запуска [установите зависимости и Chromium](../README.md#проверки-и-сборка). Выполните команды в Bash из корня репозитория.

```sh
(
  set -e
  export ASTRO_TELEMETRY_DISABLED=1
  export BASE_PATH=/ INDEX_MODE=PREVIEW
  export APPROVED_DOMAIN=kroymetr.ru SITE_ORIGIN=https://kroymetr.ru
  npm run typecheck
  npm test
  npm run build
  npm run test:browser
)
```

Тесты открывают локальную сборку. Абсолютные ссылки в HTML указывают на выбранный домен. Проверка не подтверждает доступность DNS и HTTPS. После выхода из подоболочки обычный `npm run build` без этих переменных снова соберёт сайт для `/linear_cut/`.

## Переключение владельцем

1. **Сохраните нужные проекты до смены адреса.** Откройте [прежний сайт](https://whil3true.github.io/linear_cut/) в каждом используемом профиле. Запишите исходные параметры, строки деталей и весь склад, включая неиспользованные отрезки. Скачайте CSV и сохраните PDF как контрольные отчёты. CSV содержит только резы. Импорта нет. Введённые поля, названия и тема хранятся в localStorage старого адреса. После перенаправления доступ к старой форме может исчезнуть. На новом домене проект потребуется ввести заново.
2. Сохраните прежние записи DNS, TTL, настройки Pages и SHA последней исправной версии для отката. Оставьте TXT подтверждения GitHub. Не добавляйте wildcard DNS и не меняйте почтовые MX или посторонние TXT.
3. Дождитесь успешных проверок PR. В одном окне переключения укажите `kroymetr.ru` в **Settings → Pages → Custom domain** репозитория и примите PR в `dev`. Оставьте источник **GitHub Actions**. Файл `CNAME` в репозитории не требуется. Пока путь сборки и фактический адрес различаются, CSS, PNG и Worker могут возвращать 404.
4. Дождитесь завершения **Dev Pages preview**. Только `dev` публикуется после успешных проверок. Рабочие ветки и PR сайт не обновляют.

### Проверка DNS и HTTPS

Сверьте записи в Timeweb с [инструкцией GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Для выбранной схемы ожидаются следующие значения.

| Имя | Тип | Значение |
|---|---|---|
| www | CNAME | `whil3true.github.io.` без https и /linear_cut/ |
| Корень зоны (@) | A | Четыре записи `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| Корень зоны с IPv6 в дополнение к A | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |

```sh
dig +short kroymetr.ru A
dig +short kroymetr.ru AAAA
dig +short www.kroymetr.ru CNAME
```

Дождитесь положительной проверки DNS в Pages и выпуска сертификата, затем включите **Enforce HTTPS**. Проверьте сертификат и редирект HTTP → HTTPS. При задержке проверьте конфликтующие адреса, CAA и настройки прокси у DNS-провайдера. См. [подтверждение домена](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) и [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Приёмка PREVIEW на своём домене

```sh
HOST=kroymetr.ru
curl -sSIL "http://$HOST/"
curl -sSIL "https://$HOST/"
curl -sSIL "https://www.$HOST/"
curl -sSIL "https://$HOST/en/"
curl -sSI "https://$HOST/en/missing-page/"
curl -sSIL https://whil3true.github.io/linear_cut/
curl -sSIL https://whil3true.github.io/linear_cut/en/
for path in / /en/ /privacy/ /en/privacy/ /en/missing-page/; do
  curl -sS "https://$HOST$path" | grep -oE '<(meta name="robots"|link rel="(canonical|alternate)")[^>]*>'
done
```

Проверьте исходный HTML до выполнения JavaScript. На всех пяти страницах ожидается `noindex,nofollow`. В сборке PREVIEW нет `sitemap.xml` и `robots.txt`.

| Путь | HTTP | canonical | hreflang |
|---|---|---|---|
| `/` | 200 | `https://kroymetr.ru/` | `ru` и `x-default` → `https://kroymetr.ru/`, `en` → `https://kroymetr.ru/en/` |
| `/en/` | 200 | `https://kroymetr.ru/en/` | Те же три ссылки |
| `/privacy/` и `/en/privacy/` | 200 | Отсутствует | Отсутствует. Обе страницы доступны по ссылкам из калькулятора |
| `/en/missing-page/` | 404 | Отсутствует | Без `alternate` в `head`, в теле есть переходы на `/` и `/en/` |

Проверьте www и оба старых адреса, фактическую цепочку и сохранение языка. Не предполагайте код и путь редиректа заранее. Если остаётся индексируемая копия, цикл или ошибочный путь, отложите RELEASE. Проверьте в чистом профиле обе темы, шапку, PNG, вызов Worker, карту, PDF и CSV. Убедитесь, что запросы к ресурсам возвращают 200 без /linear_cut/. Пройдите смену языка с заполненным проектом.

## Открытие индексации только после отдельного решения

1. После подтверждения владельца в отдельном PR поменяйте только INDEX_MODE на RELEASE в настроенном build job. Для локальной проверки используйте ту же подоболочку репетиции с `INDEX_MODE=RELEASE`. Сверьте домен, проверки dist и CI. Слияние в dev выполняет владелец.
2. После публикации повторите проверки HTTP. У обеих версий калькулятора теперь index,follow, у 404 и обоих документов приватности остаётся noindex,nofollow. Убедитесь, что нет конфликтующего заголовка X-Robots-Tag. `curl -fsS "https://$HOST/robots.txt"` должен показать Allow для / и абсолютный Sitemap. `curl -fsS "https://$HOST/sitemap.xml"` должен содержать только два канонических HTTPS-адреса. Оба файла должны отвечать 200. Файл внутри /linear_cut/ не управляет всем доменом GitHub Pages. Не закрывайте обход для чтения noindex.
3. В [Google Search Console](https://search.google.com/search-console/) добавьте ресурс домена и подтвердите DNS TXT из консоли. Для ресурса с префиксом используйте точный HTTPS-адрес. Отправьте sitemap.xml и проверьте оба URL через инспекцию, включая выбранный Google canonical. Проверьте отчёты об индексировании после обхода.
4. В [Яндекс Вебмастере](https://webmaster.yandex.ru/) добавьте основной HTTPS-хост. Подтвердите права выданной DNS-записью. Проверьте robots.txt, ответы сервера и основной адрес сайта. Добавьте sitemap.xml, отправьте обе страницы на переобход. Отдельно проверьте старый адрес и статус зеркал.
5. Открытие индексации не включает Метрику. Счётчик 115183025 отключён до [согласования приватности](PRIVACY_APPROVAL.md) и отдельного решения. Проверьте отсутствие внешних запросов и доступность политик при обоих режимах. См. [Phase II-F.2](PHASE_II_F2_ANALYTICS.md).

## Откат

При ошибке индексации верните PREVIEW с тем же настроенным origin и корневым base через проверенный PR в dev, затем перепроверьте HTML и отсутствие sitemap. Если нужно срочно убрать уже открытые адреса, используйте инструменты удаления поисковых систем и оставьте страницы доступными для чтения noindex. Для сбоя приложения верните последнюю исправную версию с правильным base. Повторный запуск workflow без исправления конфигурации не переключит режим.

Если требуется отменить сам переезд, согласуйте возврат прежних DNS и дождитесь их распространения до снятия привязки Pages. Не оставляйте DNS, указывающий на непривязанный сайт. Сохраните подтверждение владения. Верните исходную конфигурацию PREVIEW без SITE_ORIGIN и APPROVED_DOMAIN с /linear_cut/, снимите Custom domain, проверьте старые ссылки, сертификат и ресурсы. Проекты, созданные на новом origin, останутся там. Сохраните их вручную до отката.
