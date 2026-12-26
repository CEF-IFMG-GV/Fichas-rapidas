# Fichas-rapidas
Site focado na criação de fichas de RPG's conhecidos. Objetivo do site é fazer os RPG's de mesa mais interessantes e menos assustadores para iniciantes

## Testes
A pasta `testes` tem os testes do site, que rodam sozinhos no GitHub a cada envio (`.github/workflows/testes.yml`). Para rodar antes de publicar: `npm install --no-save playwright && npx playwright install chromium && node testes/rodar.js`. Eles usam um banco de teste e nunca mexem nas mesas de verdade.
