/**
 * WhatsApp отправка через GREEN-API (green-api.com)
 * Документация: https://green-api.com/docs/
 *
 * Текст:  POST {API_URL}/waInstance{idInstance}/sendMessage/{apiTokenInstance}
 *         Body: { "chatId": "992XXXXXXXXX@c.us" | "12036...@g.us", "message": "текст" }
 * Файл:   POST {MEDIA_URL}/waInstance{idInstance}/sendFileByUpload/{apiTokenInstance}
 *         multipart/form-data: chatId, file, fileName, caption
 *
 * Учётные данные берутся либо из аргументов (инстанс склада),
 * либо из переменных окружения (.env):
 *   GREEN_API_INSTANCE_ID / GREEN_API_TOKEN                — общий инстанс
 *   GREEN_API_INSTANCE_ID_PERSONAL / GREEN_API_TOKEN_PERSONAL — для личных номеров
 *   GREEN_API_INSTANCE_ID_GROUP / GREEN_API_TOKEN_GROUP   — для групп
 */

const axios = require('axios');

const API_URL = process.env.GREEN_API_URL || 'https://api.green-api.com';
const MEDIA_URL = process.env.GREEN_API_MEDIA_URL || 'https://media.green-api.com';

// ── Учётные данные ────────────────────────────────────────────────────────────
function resolveCredentials(instanceId, apiToken, kind) {
  let id = instanceId || null;
  let token = apiToken || null;

  if (!id || !token) {
    const baseId = process.env.GREEN_API_INSTANCE_ID;
    const baseToken = process.env.GREEN_API_TOKEN;

    if (kind === 'personal') {
      id = id || process.env.GREEN_API_INSTANCE_ID_PERSONAL || baseId;
      token = token || process.env.GREEN_API_TOKEN_PERSONAL || baseToken;
    } else if (kind === 'group') {
      id = id || process.env.GREEN_API_INSTANCE_ID_GROUP || baseId;
      token = token || process.env.GREEN_API_TOKEN_GROUP || baseToken;
    } else {
      id = id || baseId;
      token = token || baseToken;
    }
  }

  return { id, token };
}

// ── Форматирование chatId ─────────────────────────────────────────────────────
// Личный номер: "992XXXXXXXXX" (без +, без @) → "992XXXXXXXXX@c.us"
function toPersonalChatId(phone) {
  if (!phone) return null;
  const digits = String(phone).replace(/[^\d]/g, '');
  if (!digits) return null;
  return `${digits}@c.us`;
}

// Группа: "120363XXXXXXXXXX@g.us" остаётся как есть, голые цифры получают суффикс
function toGroupChatId(groupId) {
  if (!groupId) return null;
  const g = String(groupId).trim();
  if (g.includes('@g.us')) return g;
  const digits = g.replace(/[^\d]/g, '');
  if (!digits) return null;
  return `${digits}@g.us`;
}

// ── Проверка ответа GREEN-API ─────────────────────────────────────────────────
function isSent(data) {
  return Boolean(data && data.idMessage);
}

function describeError(error) {
  const data = error.response?.data;
  if (data && typeof data === 'object') {
    return JSON.stringify(data);
  }
  return error.message;
}

// ── Отправка текста (личный номер или группа) ────────────────────────────────
async function sendText(message, chatId, instanceId, apiToken) {
  const { id, token } = resolveCredentials(instanceId, apiToken, 'any');

  if (!id || !token) {
    console.log('⚠️ GREEN_API_INSTANCE_ID / GREEN_API_TOKEN не заданы');
    return false;
  }
  if (!chatId) {
    console.log('⚠️ Получатель WhatsApp не указан');
    return false;
  }

  try {
    console.log(`📤 Отправка в WhatsApp (${chatId}) через Green-API (Instance: ${id})...`);

    const response = await axios.post(
      `${API_URL}/waInstance${id}/sendMessage/${token}`,
      { chatId, message },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      }
    );

    if (isSent(response.data)) {
      console.log('✅ Сообщение отправлено в WhatsApp!', response.data.idMessage);
      return true;
    }

    console.log('⚠️ Неожиданный ответ от Green-API:', JSON.stringify(response.data));
    return false;

  } catch (error) {
    console.error('❌ Ошибка отправки в WhatsApp:', describeError(error));
    return false;
  }
}

// ── Отправка личному номеру ───────────────────────────────────────────────────
async function sendMessage(message, recipient = null, instanceId = null, apiToken = null) {
  const phone = recipient || process.env.WHATSAPP_RECIPIENT;
  const chatId = toPersonalChatId(phone);

  if (!chatId) {
    console.log('⚠️ Номер получателя WhatsApp не указан');
    return false;
  }

  const creds = resolveCredentials(instanceId, apiToken, 'personal');
  return sendText(message, chatId, creds.id, creds.token);
}

// ── Отправка в группу ─────────────────────────────────────────────────────────
async function sendToGroup(message, groupId, instanceId = null, apiToken = null) {
  const chatId = toGroupChatId(groupId || process.env.WHATSAPP_GROUP_ID);

  if (!chatId) {
    console.log('⚠️ ID группы WhatsApp не указан');
    return false;
  }

  const creds = resolveCredentials(instanceId, apiToken, 'group');
  return sendText(message, chatId, creds.id, creds.token);
}

// ── Отправка файла ────────────────────────────────────────────────────────────
async function sendFile(filePath, fileName, caption, recipient, instanceId = null, apiToken = null) {
  const phone = recipient || process.env.WHATSAPP_RECIPIENT;
  const chatId = toPersonalChatId(phone);

  const { id, token } = resolveCredentials(instanceId, apiToken, 'personal');

  if (!id || !token) {
    console.log('⚠️ Green-API не настроен для отправки файла');
    return false;
  }
  if (!chatId) {
    console.log('⚠️ Получатель файла WhatsApp не указан');
    return false;
  }

  try {
    const fs = require('fs');
    const FormData = require('form-data');

    const form = new FormData();
    form.append('chatId', chatId);
    form.append('file', fs.createReadStream(filePath));
    if (fileName) form.append('fileName', fileName);
    if (caption) form.append('caption', caption);

    console.log(`📎 Отправка файла ${fileName} в WhatsApp (${chatId}) через Green-API...`);

    const response = await axios.post(
      `${MEDIA_URL}/waInstance${id}/sendFileByUpload/${token}`,
      form,
      {
        headers: form.getHeaders(),
        timeout: 60000
      }
    );

    if (isSent(response.data)) {
      console.log('✅ Файл отправлен в WhatsApp!', response.data.idMessage);
      return true;
    }

    console.log('⚠️ Неожиданный ответ Green-API:', JSON.stringify(response.data));
    return false;

  } catch (error) {
    console.error('❌ Ошибка отправки файла в WhatsApp:', describeError(error));
    return false;
  }
}

module.exports = { sendMessage, sendToGroup, sendFile };
