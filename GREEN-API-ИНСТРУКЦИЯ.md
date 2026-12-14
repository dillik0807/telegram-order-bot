# 📱 Настройка Green-API для WhatsApp

## Что такое Green-API?
Green-API - это сервис для отправки сообщений в WhatsApp через API. Работает стабильно и официально.

---

## 🚀 Шаг 1: Регистрация на Green-API

1. Перейдите на [green-api.com](https://green-api.com)
2. Нажмите **"Личный кабинет"** или **"Войти"**
3. Зарегистрируйтесь (можно через Google)
4. Подтвердите email

---

## 📱 Шаг 2: Создание инстанса

1. В личном кабинете нажмите **"Создать инстанс"**
2. Выберите тариф:
   - **Developer** (бесплатно) - для тестов
   - **Standart** - для продакшена
3. Инстанс будет создан автоматически

---

## 🔗 Шаг 3: Получение данных для подключения

После создания инстанса вы увидите:

```
idInstance: 1101XXXXXX
ApiTokenInstance: 48c0XXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

**Скопируйте эти данные!**

---

## 📲 Шаг 4: Привязка WhatsApp номера

1. В личном кабинете найдите **QR-код**
2. Откройте WhatsApp на телефоне
3. Перейдите в **Настройки → Связанные устройства**
4. Нажмите **"Привязать устройство"**
5. Отсканируйте QR-код с сайта Green-API
6. Дождитесь подключения (статус станет **"authorized"**)

---

## ⚙️ Шаг 5: Настройка бота

Откройте файл `.env` и добавьте данные:

```env
# Green-API для WhatsApp
GREEN_API_INSTANCE_ID=1101XXXXXX
GREEN_API_TOKEN=48c0XXXXXXXXXXXXXXXXXXXXXXXXXXXX

# WhatsApp получатель (номер без + и пробелов)
WHATSAPP_RECIPIENT=992935020807
```

### Формат номера:
- ✅ Правильно: `992935020807`
- ❌ Неправильно: `+992 93 502 08 07`
- ❌ Неправильно: `+992935020807`

---

## 👥 Отправка в WhatsApp группу (опционально)

Если хотите отправлять заявки в WhatsApp группу:

### Шаг 1: Получите ID группы

Есть 2 способа:

#### Способ 1: Через API
```bash
curl https://api.green-api.com/waInstance{idInstance}/getChats/{apiToken}
```

Найдите вашу группу в ответе, скопируйте `chatId`.

#### Способ 2: Через личный кабинет
1. Зайдите в раздел **"API"**
2. Выберите метод **"getChats"**
3. Нажмите **"Выполнить"**
4. Найдите вашу группу, скопируйте `chatId`

### Шаг 2: Добавьте в .env

```env
# WhatsApp группа
WHATSAPP_GROUP_ID=120363XXXXXXXXXX@g.us
```

**Важно:** Если указан `WHATSAPP_GROUP_ID`, заявки будут отправляться в группу, а не личному получателю.

---

## 🧪 Шаг 6: Тестирование

### Тест через curl:

```bash
curl -X POST https://api.green-api.com/waInstance{idInstance}/sendMessage/{apiToken} \
-H "Content-Type: application/json" \
-d '{
  "chatId": "992935020807@c.us",
  "message": "Тестовое сообщение от бота"
}'
```

Замените:
- `{idInstance}` на ваш ID
- `{apiToken}` на ваш токен
- `992935020807` на ваш номер

### Запуск бота:

```bash
cd telegram-order-bot
npm start
```

Создайте заявку в боте и проверьте, пришло ли сообщение в WhatsApp.

---

## 📊 Что будет отправляться?

Бот будет отправлять заявки в формате:

```
📦 НОВАЯ ЗАЯВКА

👤 Клиент: Иван
📞 Телефон: +992900000000
🏬 Склад: Склад №1

🛒 Товары:
1) Цемент — 200 шт
2) Песок — 150 шт

📊 Итого: 350 шт

🚚 Транспорт: 1234 AB
📝 Комментарий: Срочно

⏰ Время: 16.01.2026, 15:30:45
```

---

## 💰 Тарифы Green-API

### Developer (Бесплатно)
- 100 сообщений в день
- Подходит для тестов

### Standart ($15/месяц)
- 3000 сообщений в месяц
- Подходит для бизнеса

### Business ($30/месяц)
- 10000 сообщений в месяц
- Приоритетная поддержка

---

## 🔧 Настройки инстанса (рекомендуемые)

В личном кабинете Green-API:

1. **Webhook** - можно не настраивать (для отправки не нужен)
2. **Incoming** - включите, если хотите получать входящие сообщения
3. **Outgoing** - включите для отправки
4. **State** - включите для отслеживания статуса

---

## ❓ Частые проблемы

### Ошибка: "Instance not authorized"
**Решение:** Отсканируйте QR-код заново

### Ошибка: "Invalid chatId"
**Решение:** Проверьте формат номера (без + и пробелов)

### Сообщения не приходят
**Решение:** 
1. Проверьте статус инстанса (должен быть "authorized")
2. Проверьте баланс на Green-API
3. Проверьте правильность номера

### Бот работает, но WhatsApp не отправляет
**Решение:**
1. Проверьте логи бота
2. Убедитесь, что `GREEN_API_INSTANCE_ID` и `GREEN_API_TOKEN` правильные
3. Проверьте, что номер в правильном формате

---

## 📞 Поддержка

- **Документация:** [green-api.com/docs](https://green-api.com/docs)
- **Telegram:** @greenapi
- **Email:** support@green-api.com

---

## ✅ Готово!

Теперь ваш бот будет отправлять заявки одновременно в:
- ✅ Telegram группу
- ✅ WhatsApp (личный чат или группу)

Все заявки также сохраняются в базе данных SQLite.


---

## 🔄 Миграция с Whapi.cloud (актуально)

Модуль `whatsapp.js` больше не использует Whapi.cloud. Вся отправка идёт через Green-API:

- Текст: `POST https://api.green-api.com/waInstance{idInstance}/sendMessage/{apiTokenInstance}` с телом `{"chatId": "992XXXXXXXXX@c.us", "message": "..."}`
- Файлы (Excel-отчёты): `POST https://media.green-api.com/waInstance{idInstance}/sendFileByUpload/{apiTokenInstance}` (multipart form-data: chatId, file, fileName, caption)

Переменные окружения в `.env`:

```env
GREEN_API_INSTANCE_ID=ваш_instance_id
GREEN_API_TOKEN=ваш_api_token_instance

# Необязательно — отдельные инстансы для личных номеров и групп:
# GREEN_API_INSTANCE_ID_PERSONAL / GREEN_API_TOKEN_PERSONAL
# GREEN_API_INSTANCE_ID_GROUP / GREEN_API_TOKEN_GROUP
```

Приоритет учётных данных при отправке заявки:

1. Инстанс склада, заданный командой `/setgreenapi`
2. `GREEN_API_INSTANCE_ID_PERSONAL` (для личных номеров) или `GREEN_API_INSTANCE_ID_GROUP` (для групп)
3. Общий `GREEN_API_INSTANCE_ID` / `GREEN_API_TOKEN`

Старые переменные `WHAPI_URL` / `WHAPI_TOKEN` больше не используются и оставлены закомментированными.
