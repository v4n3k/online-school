# Онлайн-школа «Азимут»

Лендинг [azimut-school.ru](https://azimut-school.ru) для записи на бесплатное пробное занятие. Стек — Next.js 16 App Router, React 19, TypeScript, CSS Modules и Swiper.

## Локальный запуск

Понадобятся Node.js 20.19 или новее и npm. Для загрузки Manrope и Onest при сборке нужен доступ к Google Fonts.

```sh
npm ci
cp -n .env.example .env.local
npm run dev
```

Откройте [localhost:3000](http://localhost:3000). Для просмотра страницы можно оставить переменные пустыми. Для проверки успешной отправки используйте отдельного бота и тестовый чат. С рабочими реквизитами отправленная заявка попадёт менеджеру.

| Переменная | Где задаётся | Назначение |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | `.env.local` на сервере | Токен бота |
| `TELEGRAM_CHAT_ID` | `.env.local` на сервере | ID чата для заявок |
| `NEXT_PUBLIC_YM_COUNTER_ID` | Во время сборки | Числовой ID Яндекс Метрики. При пустом значении счётчик отключён |

## Где менять сайт

- [Состав главной страницы](src/app/page.tsx) и [метаданные](src/app/layout.tsx).
- [Секции](src/sections) и [общие компоненты](src/components). Стили лежат рядом с компонентами. Цвета и размеры заданы в [globals.css](src/app/globals.css).
- [Программы](src/data/programs.ts), [цены](src/data/pricing.ts), [преподаватели](src/data/teachers.ts) и [фото](public/images).
- [Вопросы и ответы](src/data/faq.ts), [меню](src/data/navigation.ts) и [мессенджеры](src/data/channels.ts).
- [Расписание экзаменов](src/data/exams.ts). Обновляйте его перед новым сезоном. Дату указывайте в формате `YYYY-MM-DD` или используйте `null`, если дата уточняется. Таймер считает дни по календарю посетителя.

## Заявки

[Форма](src/sections/ContactCta/ContactForm.tsx) отправляет JSON на [POST /api/contact](src/app/api/contact/route.ts). Клиент и сервер используют [общую валидацию](src/lib/contact.ts). В [Telegram](src/lib/telegram.ts) поступают имя и российский номер телефона. Сервер нормализует номер до формата `+7XXXXXXXXXX`.

Поле `_url` служит ловушкой для ботов. При заполненном поле сервер отвечает успехом и пропускает отправку. Для локальной проверки этого сценария можно выполнить

```sh
curl -i http://localhost:3000/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"_url":"test"}'
```

| Статус | Значение |
| --- | --- |
| 200 | Telegram принял сообщение или сработала ловушка |
| 400 / 415 | Некорректный JSON или тип содержимого |
| 422 | Ошибки полей |
| 413 / 429 | Nginx отклонил слишком большой или слишком частый запрос |
| 502 | Не удалось отправить заявку в Telegram |

## Проверки

```sh
npm run lint
npx next typegen
npx tsc --noEmit --incremental false
npm run build
npm start
```

Для ручной проверки откройте меню на узком экране, измените ширину окна и проверьте прокрутку. Переключите предметы во время отсчёта. Включите системную настройку уменьшения движения и проверьте слайдеры. В форме проверьте пустые поля, ошибку и успешную отправку с тестовым ботом.

## Nginx на VPS

**Перед первым релизом** подключите оба фрагмента на VPS. Лимит работает на уровне Nginx. При прямом запросе к Next.js он отсутствует.

1. Скопируйте [contact-zone.conf](deploy/nginx/contact-zone.conf) и [contact-location.conf](deploy/nginx/contact-location.conf) в `/etc/nginx/snippets/`.
2. Внутри существующего блока `http` добавьте `include /etc/nginx/snippets/contact-zone.conf;`.
3. Внутри HTTPS-блока `server` для `azimut-school.ru` подключите `include /etc/nginx/snippets/contact-location.conf;`. Основной `location /` должен проксировать сайт на `http://127.0.0.1:3000`.
4. Выполните `sudo nginx -t`. При успешной проверке примените конфигурацию командой `sudo systemctl reload nginx`.

Лимит на IP составляет в среднем три запроса в минуту. При пустой очереди проходят три быстрых запроса подряд, четвёртый получает 429. Одна позиция освобождается каждые 20 секунд. Размер тела ограничен 4 КиБ. Если перед Nginx установлен ещё один прокси, настройте определение адреса клиента от доверенного прокси.

## Деплой

[GitHub Actions](.github/workflows/deploy.yml) запускается при push в `main` или вручную. В GitHub Actions Secrets задайте `SSH_HOST`, `SSH_USER`, `SSH_KEY`, при необходимости `SSH_PORT` (по умолчанию 22), а также обе переменные Telegram. Для Метрики добавьте `NEXT_PUBLIC_YM_COUNTER_ID` в Actions Variables и запустите новую сборку.

На Linux-сервере нужны Bash, GNU coreutils, Node.js, npm, PM2, rsync и curl. Пользователю деплоя нужен доступ на запись в `/var/www/azimut-school` и к процессу PM2 `azimut-school`.

После проверок и сборки workflow загружает релиз в `releases/<run_id>-<attempt>`. Каждый релиз получает свой закрытый файл `.env.local` для согласованного отката настроек. [Скрипт активации](deploy/activate.sh) устанавливает production-зависимости до переключения ссылки `current`, перезапускает PM2 и проверяет HTTP 200 на `http://127.0.0.1:3000/`. При перезапуске возможна краткая пауза.

При ошибке запуска или проверки скрипт восстанавливает предыдущий релиз и завершает workflow с ошибкой. При первом переходе старую версию определяет по `.next/BUILD_ID` в корне сайта. После успешного запуска в `releases/` остаются текущая и предыдущая версии. Для диагностики используйте `pm2 describe azimut-school` и `pm2 logs azimut-school`.
