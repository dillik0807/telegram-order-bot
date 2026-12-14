// Утилита: показывает группы всех Green-API аккаунтов, известных боту
// (общий из .env и инстансы складов из базы). Токены не печатаются.
// Запуск: node list-green-api-groups.js
require('dotenv').config();
const axios = require('axios');
const database = require('./database-wrapper');

async function listGroups(id, token) {
  const res = await axios.get(
    `https://api.green-api.com/waInstance${id}/getChats/${token}`
  );
  const chats = Array.isArray(res.data) ? res.data : (res.data && Array.isArray(res.data.chats) ? res.data.chats : []);
  return chats.filter(c => c.type === 'group' || String(c.id || '').includes('@g.us'));
}

(async () => {
  const rows = await database.getAllWarehouses();

  const targets = [];
  const envId = String(process.env.GREEN_API_INSTANCE_ID || '');
  targets.push({ id: envId, token: process.env.GREEN_API_TOKEN, label: 'общий .env' });
  const seen = new Set([envId]);
  rows.forEach(w => {
    if (w.green_api_instance_id && w.green_api_token && !seen.has(String(w.green_api_instance_id))) {
      seen.add(String(w.green_api_instance_id));
      targets.push({ id: String(w.green_api_instance_id), token: w.green_api_token, label: 'склады: ' + rows.filter(x => String(x.green_api_instance_id) === String(w.green_api_instance_id)).map(x => x.name).join(', ') });
    }
  });

  for (const t of targets) {
    console.log(`\n=== Инстанс ${t.id} (${t.label}) ===`);
    try {
      const s = await axios.get(`https://api.green-api.com/waInstance${t.id}/getSettings/${t.token}`);
      console.log('номер аккаунта:', s.data.wid);
      const groups = await listGroups(t.id, t.token);
      if (groups.length === 0) {
        console.log('групп не найдено');
      } else {
        groups.forEach(g => {
          console.log(`  ${g.name || '(без названия)'} → ${g.id}${g.newChatId ? ' (новый lid: ' + g.newChatId + ')' : ''}`);
        });
      }
    } catch (e) {
      console.log('❌ ошибка:', e.response?.data ? JSON.stringify(e.response.data) : e.message);
    }
  }
  process.exit(0);
})();
