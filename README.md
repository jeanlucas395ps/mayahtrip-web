# MayahTrip Web

Site em que o viajante entra com a conta do app, vê o essencial do perfil e gerencia o plano PRO. A cobrança passa pela API (`mayahtrip-backend`); o navegador não fala com a Asaas.

```bash
npm install
npm start
```

Abre em http://127.0.0.1:4300 e usa a API em `http://127.0.0.1:3000` (`public/config.js`).

```bash
npm test   # Vitest + cobertura; falha se statements/branches/functions/lines ficarem abaixo de 95%
```

## Deploy HML (KAN-133)

`scripts/deploy-painel.sh` publica em `painel.mayahtrip.com` de forma atómica:

- Releases em `/var/www/painel-releases/releases/<id>` + symlink `current` (`ln -sfn` + `mv -T`); DocumentRoot aponta para `current`.
- `/var/www/painel` (DocumentRoot antigo) não é apagado; não há `rsync --delete` no DocumentRoot vivo.
- Apache só faz `configtest` + `reload` se o vhost gerado diferir (`cmp`), no máximo uma vez por deploy.
- Cabeçalhos de cache (`index.html` / `config.js` sem cache; assets com hash com cache longo) só se `mod_headers` já estiver activo — o script nunca corre `a2enmod`.
- Rollback: `./scripts/rollback-painel.sh` (aponta `current` para a release anterior).
- Simulação local: `bash scripts/simulate-deploy-painel.sh`.
