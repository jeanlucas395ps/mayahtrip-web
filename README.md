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
