// Catálogo do livro. Primeira compra: sempre o preço máximo. Depois, o preço se negocia entre o mínimo e o máximo (pág. 56).
// Linha: nome|preço mínimo-máximo (ou um só)|espaço (linhas da mochila; 0 = não ocupa; 1/3 = cabem 3 por linha)
// preco é o máximo e min é o mínimo
const lerPreco=t=>{const p=t.split('-').map(Number);return{min:p[0],preco:p.at(-1)}};
const grupo=(g,txt)=>txt.trim().split('\n').map(l=>{const [nome,preco,esp]=l.split('|');const [x,y]=(esp||'0').split('/');return{g,nome,...lerPreco(preco),esp:y?x/y:+x}});
const CATALOGO=[
...grupo('Armazém',`
Acordeão (sanfona)|30-50|1
Alicate de arame|20-50|1
Algemas|2-4|.5
Arame (10m)|3-5|2
Banjo|50-100|1
Baralho|0.50-2|0
Barraca|7-12|1
Berimbau|1-2|1
Binóculo|25-40|.5
Brinquedo|10-20|.5
Bússola|1-5|0
Cadeado|0.50-1|.5
Cantil|3-5|0
Corrente (2m)|10-25|1
Corda (5m)|1-5|1
Dados (3)|0.50-1|0
Detonador|3-5|1
Foice|10-25|1
Forcado|10-25|1
Fósforos|0.05-0.10|0
Flauta|2-100|1
Gaita (harmônica)|15-25|1
Ganzá (chocalho)|5-10|1
Gazuas (20)|0.50-1|1
Graxa (pote)|1-2|.5
Isqueiro|5-30|0
Lanterna|5-10|1
Linha e agulha|0.50-1|0
Lona (2m)|20-30|2
Machado|10-25|1
Marreta|10-25|1
Óculos|20-50|.5
Óleo (lata)|1-2|1
Pá|1-2|1
Pandeiro|60-80|1
Panela|3-10|1
Pavio (10m)|10-15|2
Pé de cabra|5-10|1
Pregos (20)|0.50-1|1/20
Pederneira|0.50-1|.5
Picareta|10-25|2
Relógio de bolso|25-50|.5
Sabão (barra)|0.25-0.50|1/2
Saco de dormir|0.25-0.50|1
Tesourão|25-50|2
Tamborim|10-20|1
Vara de pescar|3-5|1
Viola|30-60|1
Violão|30-60|1
Violino|50-100|1
Zabumba|30-50|2`),
...grupo('Comida e mercearia',`
Açúcar (½ kg)|1-2|.5
Alcaçuz (doces)|0.50-1|0
Atum (lata)|0.10-0.50|.5
Azeite (garrafa)|2|1
Biscoitos|0.50-1|0
Carne seca (1kg)|1-2|1
Café (lata)|0.50-1|1/3
Cenouras (5)|0.05-0.25|1
Cerveja (garrafa)|0.25-1|1
Chocolate (barra)|1-4|0
Conhaque fino (garrafa)|40-60|.5
Ervilhas (lata)|3-15|.5
Erva medicinal (½ kg)|5-50|.5
Farinha (½ kg)|1-2|.5
Feijão (lata)|0.50-2|1
Folhas de chá (½ kg)|1-2|1
Fósforos (10)|0.05-0.10|0
Jornal|0.25|0
Leite (½ litro)|3-5|1
Maçã (3)|0.10|0
Martelo|0.50-1|1
Milho (lata)|0.10-0.50|.5
Mochila|1|0
Óleo (lanterna)|0.25-0.50|.5
Ovos (6)|1-2.50|.5
Paierinho (5)|0.50-1|0
Pinga (garrafa)|0.25-1|1
Pão de queijo (10)|1-2|.5
Sardinha (lata)|0.10-0.25|.5
Sabão (barra, mercearia)|0.10-0.25|.5
Sopa|0.50-2|.5
Queijo (½ kg)|3-6|.5
Tabaco (½ kg)|2-5|.5
Tábua de lavar|1-3|1
Tônico capilar (frasco)|10-15|.5
Vinho (garrafa)|5-10|1
Unguento (frasco)|5-10|1
Uísque (garrafa)|5-10|1`),
...grupo('Farmácia',`
Adrenalina (seringa)|400-500|.5
Álcool (frasco)|3-5|.5
Arsênico (frasco)|2-4|.5
Babosa (erva)|2|.5
Boldo (erva)|2|.5
Cavalinha (erva)|2|.5
Cânfora (pasta)|10-30|.5
Erva-doce (erva)|2|.5
Folha de salgueiro (erva)|3|.5
Gengibre (raiz)|2|.5
Laxante (frasco)|5-10|.5
Mil-folhas (erva)|2|.5
Morfina (ampola)|50-100|.5
Pomada de cavalo (pasta)|5-10|.5
Tônico milagroso (frasco)|10-50|.5
Unguento (pasta)|5-10|.5
Unguento Cura Tudo (cura +1 Vida)|10|.5
Xarope de tosse (frasco)|2-5|.5`),
// roupas: ocupam ½ linha só se não estiverem vestidas
...grupo('Roupas',`
Anel de latão|1|.5
Anel de diamante|1500|.5
Avental de médico|2-5|.5
Batina|1-2|.5
Bengala|1-2|.5
Boina|0.50-1|.5
Bolsa de mão|10-20|.5
Botas|5-10|.5
Blusa de inverno|10-30|.5
Blusa de verão|1-5|.5
Brincos de latão|5|.5
Brincos de diamante|1500|.5
Broche de latão|2|.5
Broche de prata|500|.5
Calça|2-8|.5
Camisa|2-5|.5
Camisola|10-25|.5
Cartola|15-20|.5
Casaco|2-15|.5
Ceroulas|1-2|.5
Chapéu|5-100|.5
Cinto|1-5|.5
Colar de ferro|2|.5
Colar de pérolas|2500|.5
Colete|3-15|.5
Echarpe|1-2|.5
Estetoscópio|10-50|.5
Lenço de pescoço|0.50-1|.5
Leque|1-3|.5
Lingerie|3-100|.5
Luvas|0.25-1|.5
Gargantilha|0.50-1|.5
Gravata|1-5|.5
Jaqueta|10-300|.5
Óculos (moda)|5-25|.5
Macacão jeans|0.50-3|.5
Meias|0.10-0.25|.5
Paletó|20-50|.5
Perneiras|10-15|.5
Pijamas|1-30|.5
Poncho|1-50|.5
Pulseira de lata|2|.5
Pulseira de diamante|2000|.5
Saia|1-15|.5
Sapatos|2-100|.5
Sobretudo|10-200|.5
Sombrero|5-20|.5
Suspensórios|1-5|.5
Vestido de trabalho|2|.5
Vestido de gala|150|.5
Tuxedo|10-50|.5
Xale de lã|1-2|.5`),
...grupo('Proteções',`
Proteção: sobretudo (reduz 1, limite 2; -1 Ação)|50-70|0
Proteção: colete de couro reforçado (reduz 1, limite 3; -1 Mov.)|100-200|0
Proteção: colete de couro e madeira (reduz 2, limite 4; -1 Ação, -1 Mov.)|150-250|0
Proteção: ombreiras de ferro (reduz 2, limite 4; -2 Mov.)|400-500|0
Proteção: placas de metal (reduz 3, limite 5; -2 Mov., -1 Ação)|100-400|0
Proteção: panelas chumbadas (reduz 3, limite 4; -1 Mov., -2 Ações)|200-400|0`),
...grupo('Acessórios e munição',`
Bainha|3-10|0
Bandoleira|5-20|0
Coldre de revólver|4-15|0
Coldre de ombro|20|0
Cinturão de bala|15|0
Munição de revólver (12)|3-8|1
Munição de espingarda (6)|7-10|1
Munição de fuzil (6)|6-12|1`),
...grupo('Animais e montaria',`
Apicultura|5-10|0
Bode ou cabra|10-100|0
Bolsa de montaria|2-10|0
Bovino|10-300|0
Canoa|20-50|0
Carroça|15-30|0
Carro|1-25|0
Cavalo|1-250|0
Curral (dia ou semana)|1-2|0
Galinhas|1-3|0
Mula ou burrico|1-100|0
Ovelha ou cordeiro|5|0
Sela|3-10|0
Suíno|10-30|0`)];

// armas: nome, preço mínimo-máximo, dano (Vida ou Dor)
const ARMAS=`Revólver|15-25|1 Vida
Fuzil|25-40|3 Vida
Espingarda|25-40|1 Vida longe, 2 perto
Garrucha|10-20|2 Vida (só perto)
Zarabatana|3-10|1 Dor + veneno
Estilingue|1-5|2 Dor
Boleadeira|1|3 Dor
Arco e flecha|25|1 Vida
Faca|1-5|3 Dor
Faca de caça|3|3 Dor
Navalha|15|3 Dor
Sabre|5-25|1 Vida
Lança|15-25|1 Vida
Machadinha|5-10|1 Vida
Machado de lenha|1-2|2 Vida
Martelo de mão|5-10|1 Vida
Pistola automática|1000-2000|1 Vida
Magnum de cano alongado|2000-4000|2 Vida
Mauser C69|2000-4000|1 Vida
Carabina de repetição|1000-2000|2 Vida
Derringer|300|1 Vida
Espingarda de cano serrado|50-150|3 Vida
Dinamite (unidade)|30|5 Vida
Explosivos (TNT)|30-40|5 Vida`.split('\n').map(l=>{const [nome,preco,dano]=l.split('|');return{nome,...lerPreco(preco),dano}});
// balas que cada arma de fogo comporta; vem carregada na compra
const BALAS={'Revólver':6,'Fuzil':5,'Espingarda':2,'Garrucha':1,'Pistola automática':11,'Magnum de cano alongado':6,'Mauser C69':15,'Carabina de repetição':7,'Derringer':2,'Espingarda de cano serrado':2};
// Ações de Combate para recarregar (pág. 56 e 58): são as mesmas para uma bala ou para todas
const RECARGA={'Revólver':2,'Fuzil':2,'Espingarda':1,'Garrucha':2,'Pistola automática':2,'Magnum de cano alongado':2,'Mauser C69':1,'Carabina de repetição':2,'Derringer':1,'Espingarda de cano serrado':2};
// descrição curta na loja: o que cada remédio cura e quantas Ações gasta (pág. 64 e 65). Quem cura também está em CURAS, no ficha-pronta.js
const REMEDIOS={
  'Adrenalina (seringa)':'Cura 3 de Vida. Usar: 1 Ação.',
  'Álcool (frasco)':'Não cura Vida. Limpa feridas.',
  'Arsênico (frasco)':'Não cura Vida. Diminui o efeito de venenos.',
  'Babosa (erva)':'Não cura Vida. Para dores musculares e limpar feridas.',
  'Boldo (erva)':'Não cura Vida. Para dor de cabeça, dor muscular e insolação.',
  'Cavalinha (erva)':'Não cura Vida. Para venenos e indigestão.',
  'Cânfora (pasta)':'Cura 1 de Vida. Usar: 1 Ação.',
  'Erva-doce (erva)':'Não cura Vida. Para prisão de ventre.',
  'Folha de salgueiro (erva)':'Não cura Vida. Para febre alta e dor de cabeça.',
  'Gengibre (raiz)':'Não cura Vida. Para tosse, resfriado e febre.',
  'Laxante (frasco)':'Não cura Vida. Para prisão de ventre e inchaço.',
  'Mil-folhas (erva)':'Não cura Vida. Para nariz entupido.',
  'Morfina (ampola)':'Não cura Vida. Anestésico para cirurgias, dá sono.',
  'Pomada de cavalo (pasta)':'Cura 3 de Vida da montaria. Usar: só na Fase de Bando.',
  'Tônico milagroso (frasco)':'Puxe uma carta: preta cura 3 de Vida, vermelha envenena. Usar: sem gastar Ação.',
  'Unguento (pasta)':'Cura 1 de Vida. Usar: só na Fase de Bando.',
  'Unguento (frasco)':'Cura 1 de Vida. Usar: só na Fase de Bando.',
  'Unguento Cura Tudo (cura +1 Vida)':'Cura 1 de Vida. Usar: só na Fase de Bando.',
  'Xarope de tosse (frasco)':'Não cura Vida. Para tosse.'};
// o que cada arma especial faz além do dano (pág. 58)
const PODER_ARMA={
  'Pistola automática':'Poder: dá 1 tiro a mais em cada Ação de Combate.',
  'Carabina de repetição':'Poder: na primeira Ação de Combate do turno, pode dar 1 tiro a mais, com −1 no Teste de Violência.',
  'Derringer':'Poder: fica escondida na manga e aproveita os bônus da Habilidade Ataque sacana.',
  'Espingarda de cano serrado':'Poder: cabe em uma mão e no coldre da cintura, mas alcança menos que a espingarda comum.'};
// importadas (pág. 56 e 58): bloqueadas na criação, só vendidas nestas cidades. O preço está em ARMAS
const CIDADES=['Belo Horizonte','Sacramento'];
const ESPECIAIS=['Pistola automática','Magnum de cano alongado','Mauser C69','Carabina de repetição','Derringer','Espingarda de cano serrado'];
