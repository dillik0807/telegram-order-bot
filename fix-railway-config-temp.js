// Разовое: добавить путь TEMP-стенда в конфиг привязки Railway (без изменения токена)
const fs = require('fs');
const path = require('path');
const cfgPath = path.join(process.env.USERPROFILE, '.railway', 'config.json');
const stage = String.raw`C:\Users\dilshod\AppData\Local\Temp\tob-deploy-498534348960431bb085c66735544f5a`;
const botKey = String.raw`C:\Users\dilshod\Downloads\Avesta2026-main14\Avesta2026-main1\Avesta2026-main1\avesta\telegram-order-bot`;

const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const s = cfg.projects[botKey];
if (!s) {
  console.error('Не найдена запись папки бота в конфиге');
  process.exit(1);
}
cfg.projects[stage] = {
  projectPath: stage,
  name: s.name,
  project: s.project,
  environment: s.environment,
  environmentName: s.environmentName,
  service: s.service
};
fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
console.log('привязка стенда добавлена, токен сохранён');
