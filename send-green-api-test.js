// Разовая проверка реальной отправки через Green-API (запускается вручную)
require('dotenv').config();
const whatsapp = require('./whatsapp.js');

(async () => {
  const ok = await whatsapp.sendMessage(
    '✅ Тест: бот Avesta теперь отправляет WhatsApp через Green-API.',
    process.env.WHATSAPP_RECIPIENT,
    process.env.GREEN_API_INSTANCE_ID,
    process.env.GREEN_API_TOKEN
  );
  console.log(ok ? '✅ Тест доставлен' : '❌ Тест НЕ доставлен');
  process.exit(ok ? 0 : 1);
})();
