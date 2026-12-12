const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_PREFIXES = ['/server.js', '/package.json', '/package-lock.json', '/metadata.json', '/node_modules'];

app.use((req, res, next) => {
  if (BLOCKED_PREFIXES.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`))) {
    return res.status(404).send('Not Found');
  }
  return next();
});

app.use(express.static(__dirname));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`ChatSphere server running at http://${HOST}:${PORT}`);
});
