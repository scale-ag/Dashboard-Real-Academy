# Alertas dos funis no ClickUp

`digest.js` resume os números das 3 dashs (Real Academy, Webinar Pompeu, SIP-L23) a partir do `data.js` que cada uma gera a cada 30 min.
Uma tarefa agendada do Claude roda às 00h, 9h e 15h (Brasília), lê esse resumo e posta uma Discussão por funil no canal **SQUAD ERICK ALERTAS** do ClickUp.

```
git clone --depth 1 https://github.com/scale-ag/Dashboard-Pompeu-webinar.git /tmp/wbn
node alertas/digest.js webinar /tmp/wbn            # 9h / 15h: hoje parcial
node alertas/digest.js webinar /tmp/wbn 2026-12-20 # 00h: dia que fechou
```
Funis: `webinar` (Dashboard-Pompeu-webinar), `l23` (Dashboard-Pompeu-L23), `ra` (Dashboard-Real-Academy).
