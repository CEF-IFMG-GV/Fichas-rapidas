// Catálogo do livro. Primeira compra: sempre o preço máximo.
// Linha: nome|preço|espaço (linhas da mochila; 0 = não ocupa; 1/3 = cabem 3 por linha)
const grupo=(g,txt)=>txt.trim().split('\n').map(l=>{const [nome,preco,esp]=l.split('|');const [x,y]=(esp||'0').split('/');return{g,nome,preco:+preco,esp:y?x/y:+x}});
const CATALOGO=[
...grupo('Armazém',`
Acordeão (sanfona)|50|1
Alicate de arame|50|1
Algemas|4|.5
Arame (10m)|5|2
Banjo|100|1
Baralho|2|0
Barraca|12|1
Berimbau|2|1
Binóculo|40|.5
Brinquedo|20|.5
Bússola|5|0
Cadeado|1|.5
Cantil|5|0
Corrente (2m)|25|1
Corda (5m)|5|1
Dados (3)|1|0
Detonador|5|1
Foice|25|1
Forcado|25|1
Fósforos|0.10|0
Flauta|100|1
Gaita (harmônica)|25|1
Ganzá (chocalho)|10|1
Gazuas (20)|1|1
Graxa (pote)|2|.5
Isqueiro|30|0
Lanterna|10|1
Linha e agulha|1|0
Lona (2m)|30|2
Machado|25|1
Marreta|25|1
Óculos|50|.5
Óleo (lata)|2|1
Pá|2|1
Pandeiro|80|1
Panela|10|1
Pavio (10m)|15|2
Pé de cabra|10|1
Pregos (20)|1|1/20
Pederneira|1|.5
Picareta|25|2
Relógio de bolso|50|.5
Sabão (barra)|0.50|1/2
Saco de dormir|0.50|1
Tesourão|50|2
Tamborim|20|1
Vara de pescar|5|1
Viola|60|1
Violão|60|1
Violino|100|1
Zabumba|50|2`),
...grupo('Comida e mercearia',`
Açúcar (½ kg)|2|.5
Alcaçuz (doces)|1|0
Atum (lata)|0.50|.5
Azeite (garrafa)|2|1
Biscoitos|1|0
Carne seca (1kg)|2|1
Café (lata)|1|1/3
Cenouras (5)|0.25|1
Cerveja (garrafa)|1|1
Chocolate (barra)|4|0
Conhaque fino (garrafa)|60|.5
Ervilhas (lata)|15|.5
Erva medicinal (½ kg)|50|.5
Farinha (½ kg)|2|.5
Feijão (lata)|2|1
Folhas de chá (½ kg)|2|1
Fósforos (10)|0.10|0
Jornal|0.25|0
Leite (½ litro)|5|1
Maçã (3)|0.10|0
Martelo|1|1
Milho (lata)|0.50|.5
Mochila|1|0
Óleo (lanterna)|0.50|.5
Ovos (6)|2.50|.5
Paierinho (5)|1|0
Pinga (garrafa)|1|1
Pão de queijo (10)|2|.5
Sardinha (lata)|0.25|.5
Sabão (barra, mercearia)|0.25|.5
Sopa|2|.5
Queijo (½ kg)|6|.5
Tabaco (½ kg)|5|.5
Tábua de lavar|3|1
Tônico capilar (frasco)|15|.5
Vinho (garrafa)|10|1
Unguento (frasco)|10|1
Uísque (garrafa)|10|1`),
...grupo('Farmácia',`
Adrenalina (seringa)|500|.5
Álcool (frasco)|5|.5
Arsênico (frasco)|4|.5
Babosa (erva)|2|.5
Boldo (erva)|2|.5
Cavalinha (erva)|2|.5
Cânfora (pasta)|30|.5
Erva-doce (erva)|2|.5
Folha de salgueiro (erva)|3|.5
Gengibre (raiz)|2|.5
Laxante (frasco)|10|.5
Mil-folhas (erva)|2|.5
Morfina (ampola)|100|.5
Pomada de cavalo (pasta)|10|.5
Tônico milagroso (frasco)|50|.5
Unguento (pasta)|10|.5
Unguento Cura Tudo (cura +1 Vida)|10|.5
Xarope de tosse (frasco)|5|.5`),
// roupas: ocupam ½ linha só se não estiverem vestidas
...grupo('Roupas',`
Anel de latão|1|.5
Anel de diamante|1500|.5
Avental de médico|5|.5
Batina|2|.5
Bengala|2|.5
Boina|1|.5
Bolsa de mão|20|.5
Botas|10|.5
Blusa de inverno|30|.5
Blusa de verão|5|.5
Brincos de latão|5|.5
Brincos de diamante|1500|.5
Broche de latão|2|.5
Broche de prata|500|.5
Calça|8|.5
Camisa|5|.5
Camisola|25|.5
Cartola|20|.5
Casaco|15|.5
Ceroulas|2|.5
Chapéu|100|.5
Cinto|5|.5
Colar de ferro|2|.5
Colar de pérolas|2500|.5
Colete|15|.5
Echarpe|2|.5
Estetoscópio|50|.5
Lenço de pescoço|1|.5
Leque|3|.5
Lingerie|100|.5
Luvas|1|.5
Gargantilha|1|.5
Gravata|5|.5
Jaqueta|300|.5
Óculos (moda)|25|.5
Macacão jeans|3|.5
Meias|0.25|.5
Paletó|50|.5
Perneiras|15|.5
Pijamas|30|.5
Poncho|50|.5
Pulseira de lata|2|.5
Pulseira de diamante|2000|.5
Saia|15|.5
Sapatos|100|.5
Sobretudo|200|.5
Sombrero|20|.5
Suspensórios|5|.5
Vestido de trabalho|2|.5
Vestido de gala|150|.5
Tuxedo|50|.5
Xale de lã|2|.5`),
...grupo('Proteções',`
Proteção: sobretudo (reduz 1, limite 2; -1 Ação)|70|0
Proteção: colete de couro reforçado (reduz 1, limite 3; -1 Mov.)|200|0
Proteção: colete de couro e madeira (reduz 2, limite 4; -1 Ação, -1 Mov.)|250|0
Proteção: ombreiras de ferro (reduz 2, limite 4; -2 Mov.)|500|0
Proteção: placas de metal (reduz 3, limite 5; -2 Mov., -1 Ação)|400|0
Proteção: panelas chumbadas (reduz 3, limite 4; -1 Mov., -2 Ações)|400|0`),
...grupo('Acessórios e munição',`
Bainha|10|0
Bandoleira|20|0
Coldre de revólver|15|0
Coldre de ombro|20|0
Cinturão de bala|15|0
Munição de revólver (12)|8|1
Munição de espingarda (6)|10|1
Munição de fuzil (6)|12|1`),
...grupo('Animais e montaria',`
Apicultura|10|0
Bode ou cabra|100|0
Bolsa de montaria|10|0
Bovino|300|0
Canoa|50|0
Carroça|30|0
Carro|25|0
Cavalo|250|0
Curral (dia ou semana)|2|0
Galinhas|3|0
Mula ou burrico|100|0
Ovelha ou cordeiro|5|0
Sela|10|0
Suíno|30|0`)];

// armas: nome, preço máximo, dano (Vida ou Dor)
const ARMAS=`Revólver|25|1 Vida
Fuzil|40|3 Vida
Espingarda|40|1 Vida longe, 2 perto
Garrucha|20|2 Vida (só perto)
Zarabatana|10|1 Dor + veneno
Estilingue|5|2 Dor
Boleadeira|1|3 Dor
Arco e flecha|25|1 Vida
Faca|5|3 Dor
Faca de caça|3|3 Dor
Navalha|15|3 Dor
Sabre|25|1 Vida
Lança|25|1 Vida
Machadinha|10|1 Vida
Machado de lenha|2|2 Vida
Martelo de mão|10|1 Vida
Pistola automática|2000|1 Vida
Magnum de cano alongado|4000|2 Vida
Mauser C69|4000|1 Vida
Carabina de repetição|2000|2 Vida
Derringer|300|1 Vida
Espingarda de cano serrado|150|3 Vida
Dinamite (unidade)|30|5 Vida
Explosivos (TNT)|40|5 Vida`.split('\n').map(l=>{const [nome,preco,dano]=l.split('|');return{nome,preco:+preco,dano}});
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
// importadas (pág. 56 e 58): bloqueadas na criação, só vendidas nestas cidades. O preço máximo está em ARMAS
const CIDADES=['Belo Horizonte','Sacramento'];
const PRECO_MIN={'Pistola automática':1000,'Magnum de cano alongado':2000,'Mauser C69':2000,'Carabina de repetição':1000,'Derringer':300,'Espingarda de cano serrado':50};
const ESPECIAIS=Object.keys(PRECO_MIN);
