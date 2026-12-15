# Real Academy · Painel de captação (Meta Ads)

Dashboard estática (GitHub Pages) no padrão visual Scale.

- `build.ps1`: baixa as planilhas (queries, leads, comercial), cruza tudo e gera o `data.js` só com números agregados. Mesmas regras da dash anterior, sem lead qualificado. Flow - Popup lido só nas colunas A..L.
- `index.html` + `ra.js` + `ra.css` (+ `hm.css`/`funil.css` da casca Scale): telas.
- `.github/workflows/refresh.yml`: roda o build no GitHub Actions (windows-latest) e commita o `data.js`. Disparo principal: cron-job.org a cada 30 min (workflow_dispatch); reserva: schedule a cada 3h.

Nenhum nome, e-mail ou telefone é publicado: o `data.js` tem só agregados.
