// Catálogo do livro. Primeira compra: sempre o preço máximo. Depois, o preço se negocia entre o mínimo e o máximo (pág. 56).
// Linha: nome|preço mínimo-máximo (ou um só)|espaço (linhas da mochila; 0 = não ocupa; 1/3 = cabem 3 por linha)|o que é, em poucas palavras. Farmácia usa REMEDIOS, e Proteções usa o que está no nome
// preco é o máximo e min é o mínimo
const lerPreco=t=>{const p=t.split('-').map(Number);return{min:p[0],preco:p.at(-1)}};
const grupo=(g,txt)=>txt.trim().split('\n').map(l=>{const [nome,preco,esp,oque]=l.split('|');const [x,y]=(esp||'0').split('/');return{g,nome,...lerPreco(preco),esp:y?x/y:+x,oque}});
const CATALOGO=[
...grupo('Armazém',`
Acordeão (sanfona)|30-50|1|Instrumento de fole e teclas, tocado no colo.
Alicate de arame|20-50|1|Corta e torce arame, como o de cercas.
Algemas|2-4|.5|Prendem os pulsos de alguém. Abrem com chave.
Arame (10m)|3-5|2|Fio de metal para cercas, amarras e armadilhas.
Banjo|50-100|1|Instrumento de cordas com corpo redondo de couro.
Baralho|0.50-2|0|Cartas para jogar e apostar.
Barraca|7-12|1|Tenda de lona para dormir ao ar livre.
Berimbau|1-2|1|Instrumento da capoeira: arco de madeira, um fio e uma cabaça.
Binóculo|25-40|.5|Para enxergar longe.
Brinquedo|10-20|.5|Boneca, carrinho ou outro presente de criança.
Bússola|1-5|0|Aponta o norte, para não se perder.
Cadeado|0.50-1|.5|Tranca portas, baús e correntes. Vem com chave.
Cantil|3-5|0|Garrafa de viagem para levar água.
Corrente (2m)|10-25|1|Corrente de ferro para prender ou puxar.
Corda (5m)|1-5|1|Para amarrar, escalar ou laçar.
Dados (3)|0.50-1|0|Três dados para jogos e apostas.
Detonador|3-5|1|Aparelho que faz explosivos explodirem de longe. Não é a bomba.
Foice|10-25|1|Ferramenta de lâmina curva para cortar mato e plantação.
Forcado|10-25|1|Garfo grande de cabo longo, para mexer feno e palha.
Fósforos|0.05-0.10|0|Para acender fogo.
Flauta|2-100|1|Instrumento de sopro, fino e leve.
Gaita (harmônica)|15-25|1|Instrumento de sopro pequeno, tocado com a boca.
Ganzá (chocalho)|5-10|1|Instrumento de percussão que se balança.
Gazuas (20)|0.50-1|1|Ferros finos para abrir fechaduras sem a chave.
Graxa (pote)|1-2|.5|Lubrifica rodas, armas e couro.
Isqueiro|5-30|0|Acende fogo e pode ser usado muitas vezes.
Lanterna|5-10|1|Lampião de mão. Queima óleo para iluminar.
Linha e agulha|0.50-1|0|Para costurar roupa, ou até um ferimento.
Lona (2m)|20-30|2|Tecido grosso que protege da chuva e cobre carga.
Machado|10-25|1|Ferramenta de cortar madeira. Para lutar, veja o Machado de lenha, em Armas.
Marreta|10-25|1|Martelo grande e pesado, para quebrar pedra e parede.
Óculos|20-50|.5|Óculos de grau, para enxergar melhor.
Óleo (lata)|1-2|1|Lata de óleo para lubrificar peças ou alimentar o fogo.
Pá|1-2|1|Para cavar buracos, covas e tesouros.
Pandeiro|60-80|1|Instrumento de percussão redondo, com platinelas.
Panela|3-10|1|Para cozinhar no acampamento.
Pavio (10m)|10-15|2|Cordão que queima devagar até o explosivo. Não é a bomba.
Pé de cabra|5-10|1|Barra de ferro para forçar portas, caixas e janelas.
Pregos (20)|0.50-1|1/20|Para pregar madeira. Use com um martelo.
Pederneira|0.50-1|.5|Pedra que solta faíscas para acender fogo.
Picareta|10-25|2|Ferramenta de ponta para quebrar pedra e minerar.
Relógio de bolso|25-50|.5|Relógio com tampa e corrente, para ver as horas.
Sabão (barra)|0.25-0.50|1/2|Para tomar banho e lavar roupa.
Saco de dormir|0.25-0.50|1|Cama de enrolar, para dormir no chão.
Tesourão|25-50|2|Tesoura grande de duas mãos, para cortar galhos e cercas.
Tamborim|10-20|1|Tambor pequeno, tocado com uma baqueta.
Vara de pescar|3-5|1|Para pescar em rios e lagos.
Viola|30-60|1|Viola caipira, de dez cordas.
Violão|30-60|1|Instrumento de seis cordas.
Violino|50-100|1|Instrumento de cordas tocado com um arco.
Zabumba|30-50|2|Tambor grande e grave, preso ao corpo.`),
...grupo('Comida e mercearia',`
Açúcar (½ kg)|1-2|.5|Para adoçar café e fazer doces.
Alcaçuz (doces)|0.50-1|0|Balas feitas de uma raiz doce.
Atum (lata)|0.10-0.50|.5|Peixe em lata, que não estraga na viagem.
Azeite (garrafa)|2|1|Óleo de oliva para cozinhar.
Biscoitos|0.50-1|0|Lanche seco para a viagem.
Carne seca (1kg)|1-2|1|Carne salgada que dura muitos dias sem estragar.
Café (lata)|0.50-1|1/3|Pó de café. Precisa de água quente.
Cenouras (5)|0.05-0.25|1|Comida para gente ou agrado para o cavalo.
Cerveja (garrafa)|0.25-1|1|Bebida alcoólica fraca.
Chocolate (barra)|1-4|0|Doce de cacau.
Conhaque fino (garrafa)|40-60|.5|Bebida alcoólica forte e cara, boa para dar de presente.
Ervilhas (lata)|3-15|.5|Legume em lata, que não estraga na viagem.
Erva medicinal (½ kg)|5-50|.5|Ervas para chás e curativos. O livro não diz quanto cura: combine com o Juiz.
Farinha (½ kg)|1-2|.5|Para fazer pão, bolo e pirão.
Feijão (lata)|0.50-2|1|Feijão em lata, a comida comum da estrada.
Folhas de chá (½ kg)|1-2|1|Para preparar chá com água quente.
Fósforos (10)|0.05-0.10|0|Caixinha com 10, para acender fogo.
Jornal|0.25|0|Notícias, boatos e anúncios da região.
Leite (½ litro)|3-5|1|Leite fresco. Estraga rápido.
Maçã (3)|0.10|0|Fruta para gente ou agrado para o cavalo.
Martelo|0.50-1|1|Ferramenta de pregar. Para lutar, veja o Martelo de mão, em Armas.
Milho (lata)|0.10-0.50|.5|Milho em lata, que não estraga na viagem.
Mochila|1|0|Bolsa de costas. A ficha já conta com uma, de 10 linhas: outra não aumenta o espaço.
Óleo (lanterna)|0.25-0.50|.5|Combustível para a Lanterna.
Ovos (6)|1-2.50|.5|Meia dúzia de ovos. Quebram fácil.
Paierinho (5)|0.50-1|0|Cigarros enrolados em palha de milho.
Pinga (garrafa)|0.25-1|1|Cachaça, bebida alcoólica forte de cana.
Pão de queijo (10)|1-2|.5|Dez pãezinhos mineiros de queijo.
Sardinha (lata)|0.10-0.25|.5|Peixe em lata, que não estraga na viagem.
Sabão (barra, mercearia)|0.10-0.25|.5|Sabão mais barato, para banho e roupa.
Sopa|0.50-2|.5|Uma refeição quente.
Queijo (½ kg)|3-6|.5|Queijo para comer na viagem.
Tabaco (½ kg)|2-5|.5|Fumo para cachimbo, cigarro ou mascar.
Tábua de lavar|1-3|1|Tábua com ondas, para esfregar roupa.
Tônico capilar (frasco)|10-15|.5|Loção que promete fazer crescer cabelo. Não cura Vida.
Vinho (garrafa)|5-10|1|Bebida alcoólica de uva.
Unguento (frasco)|5-10|1
Uísque (garrafa)|5-10|1|Bebida alcoólica forte de cereais.`),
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
Anel de latão|1|.5|Joia simples, de metal barato.
Anel de diamante|1500|.5|Joia de luxo, muito valiosa.
Avental de médico|2-5|.5|Protege a roupa de quem trata feridos.
Batina|1-2|.5|Roupa comprida de padre.
Bengala|1-2|.5|Bastão para apoiar o andar ou dar elegância.
Boina|0.50-1|.5|Chapéu mole, sem aba.
Bolsa de mão|10-20|.5|Bolsa pequena de sair. Não aumenta a Mochila.
Botas|5-10|.5|Calçado de cano alto, para montar e andar no mato.
Blusa de inverno|10-30|.5|Blusa grossa, para o frio.
Blusa de verão|1-5|.5|Blusa leve, para o calor.
Brincos de latão|5|.5|Par de brincos de metal barato.
Brincos de diamante|1500|.5|Par de brincos de luxo, muito valioso.
Broche de latão|2|.5|Enfeite barato de prender na roupa.
Broche de prata|500|.5|Enfeite valioso de prender na roupa.
Calça|2-8|.5|Calça comum, do dia a dia.
Camisa|2-5|.5|Camisa comum, do dia a dia.
Camisola|10-25|.5|Roupa de dormir comprida.
Cartola|15-20|.5|Chapéu alto e elegante.
Casaco|2-15|.5|Agasalho para o frio.
Ceroulas|1-2|.5|Roupa de baixo comprida.
Chapéu|5-100|.5|Chapéu de aba, que protege do sol.
Cinto|1-5|.5|Segura a calça. Não guarda arma nem bala: para isso, veja Coldre e Cinturão.
Colar de ferro|2|.5|Colar simples, de metal barato.
Colar de pérolas|2500|.5|Colar de luxo, muito valioso.
Colete|3-15|.5|Peça sem mangas, usada sobre a camisa. Não protege de tiro: para isso, veja Proteções.
Echarpe|1-2|.5|Faixa de tecido leve para o pescoço.
Estetoscópio|10-50|.5|Aparelho de médico para ouvir o coração.
Lenço de pescoço|0.50-1|.5|Pano que protege da poeira e esconde o rosto.
Leque|1-3|.5|Para se abanar no calor.
Lingerie|3-100|.5|Roupa de baixo fina.
Luvas|0.25-1|.5|Protegem as mãos do frio e do trabalho.
Gargantilha|0.50-1|.5|Colar curto, justo no pescoço.
Gravata|1-5|.5|Enfeite de pescoço para roupa social.
Jaqueta|10-300|.5|Casaco curto e resistente.
Óculos (moda)|5-25|.5|Óculos para enfeitar, e não para enxergar melhor.
Macacão jeans|0.50-3|.5|Roupa de trabalho inteiriça, com alças.
Meias|0.10-0.25|.5|Um par de meias.
Paletó|20-50|.5|Casaco social, para ocasiões formais.
Perneiras|10-15|.5|Capas de couro que protegem as pernas de quem cavalga.
Pijamas|1-30|.5|Roupa de dormir.
Poncho|1-50|.5|Manta com um furo para a cabeça. Protege do frio e da chuva.
Pulseira de lata|2|.5|Pulseira simples, de metal barato.
Pulseira de diamante|2000|.5|Pulseira de luxo, muito valiosa.
Saia|1-15|.5|Saia comum.
Sapatos|2-100|.5|Calçado social, para a cidade.
Sobretudo|10-200|.5|Casaco longo, para o frio. Não reduz dano: para isso, veja Proteções.
Sombrero|5-20|.5|Chapéu mexicano de aba bem larga.
Suspensórios|1-5|.5|Alças que seguram a calça pelos ombros.
Vestido de trabalho|2|.5|Vestido simples, do dia a dia.
Vestido de gala|150|.5|Vestido de luxo, para festas e bailes.
Tuxedo|10-50|.5|Traje de festa com paletó, o mesmo que smoking.
Xale de lã|1-2|.5|Manta para os ombros, contra o frio.`),
...grupo('Proteções',`
Proteção: sobretudo (reduz 1, limite 2; -1 Ação)|50-70|0
Proteção: colete de couro reforçado (reduz 1, limite 3; -1 Mov.)|100-200|0
Proteção: colete de couro e madeira (reduz 2, limite 4; -1 Ação, -1 Mov.)|150-250|0
Proteção: ombreiras de ferro (reduz 2, limite 4; -2 Mov.)|400-500|0
Proteção: placas de metal (reduz 3, limite 5; -2 Mov., -1 Ação)|100-400|0
Proteção: panelas chumbadas (reduz 3, limite 4; -1 Mov., -2 Ações)|200-400|0`),
...grupo('Acessórios e munição',`
Bainha|3-10|0|Guarda 1 arma branca, como faca ou sabre, sem ocupar a Mochila.
Bandoleira|5-20|0|Alça de ombro. Leva 1 fuzil, espingarda ou carabina e até 24 balas dessas armas, sem ocupar a Mochila. Use no máximo 2.
Coldre de revólver|4-15|0|Vai na cintura. Leva 1 revólver ou outra arma pequena de fogo, sem ocupar a Mochila.
Coldre de ombro|20|0|Vai debaixo do braço. Leva 1 revólver ou outra arma pequena de fogo, sem ocupar a Mochila.
Cinturão de bala|15|0|Leva até 36 balas de revólver, sem ocupar a Mochila. Não leva a arma.
Munição de revólver (12)|3-8|1|Caixa com 12 balas. Serve em revólver, garrucha e nas pistolas.
Munição de espingarda (6)|7-10|1|Caixa com 6 cartuchos. Serve nas duas espingardas.
Munição de fuzil (6)|6-12|1|Caixa com 6 balas. Serve em fuzil e carabina.`),
...grupo('Animais e montaria',`
Apicultura|5-10|0|Criação de abelhas, para ter mel e cera.
Bode ou cabra|10-100|0|Animal de criação, para leite e carne. Não serve de montaria.
Bolsa de montaria|2-10|0|Bolsa presa ao cavalo, com mais 10 linhas para itens. A ficha não soma esse espaço.
Bovino|10-300|0|Boi ou vaca, para leite, carne ou puxar carga.
Canoa|20-50|0|Barco pequeno a remo, para rios e lagos.
Carroça|15-30|0|Veículo coberto por lona, para viagens longas. Leva pessoas e até 30 linhas de itens, e precisa de animal para puxar.
Carro|1-25|0|Não é automóvel: é uma prancha de madeira com rodas, puxada por bois ou cavalos. Leva até 20 linhas de itens.
Cavalo|1-250|0|Animal de montaria. Não vai para a Mochila: depois da compra, a ficha pede o nome e os pontos dele.
Curral (dia ou semana)|1-2|0|Aluguel de um lugar que cuida da sua montaria, com banho e comida.
Galinhas|1-3|0|Aves de criação, para ovos e carne.
Mula ou burrico|1-100|0|Animal de montaria e de carga. Não vai para a Mochila: depois da compra, a ficha pede o nome e os pontos dele.
Ovelha ou cordeiro|5|0|Animal de criação, para lã e carne.
Sela|3-10|0|Assento de couro que vai no cavalo. O cavalo é vendido à parte.
Suíno|10-30|0|Porco de criação, para carne e banha.`)];

// armas: nome, preço mínimo-máximo, dano (Vida ou Dor), o que é
const ARMAS=`Revólver|15-25|1 Vida|Arma de fogo de uma mão, com tambor.
Fuzil|25-40|3 Vida|Arma longa, para tiros de longe.
Espingarda|25-40|1 Vida longe, 2 perto|Arma longa de dois canos, mais forte de perto.
Garrucha|10-20|2 Vida (só perto)|Pistola antiga e curta, de um tiro só.
Zarabatana|3-10|1 Dor + veneno|Tubo de soprar dardos com veneno.
Estilingue|1-5|2 Dor|Forquilha com elástico que atira pedras.
Boleadeira|1|3 Dor|Bolas presas por cordas, jogadas para enrolar o alvo.
Arco e flecha|25|1 Vida|Arma silenciosa, para atirar de longe.
Faca|1-5|3 Dor|Lâmina curta, para lutar de perto e para o dia a dia.
Faca de caça|3|3 Dor|Faca de caçador, para lutar de perto e limpar a caça.
Navalha|15|3 Dor|Lâmina dobrável de barbeiro, fácil de esconder.
Sabre|5-25|1 Vida|Espada de lâmina curva.
Lança|15-25|1 Vida|Haste comprida com ponta afiada.
Machadinha|5-10|1 Vida|Machado pequeno, de uma mão.
Machado de lenha|1-2|2 Vida|Machado grande e pesado.
Martelo de mão|5-10|1 Vida|Martelo usado como arma.
Pistola automática|1000-2000|1 Vida|Pistola moderna, que atira sem puxar o cão.
Magnum de cano alongado|2000-4000|2 Vida|Revólver grande, de tiro muito forte.
Mauser C69|2000-4000|1 Vida|Pistola robusta, com carregador para 15 balas.
Carabina de repetição|1000-2000|2 Vida|Arma longa de caça, para média e longa distância.
Derringer|300|1 Vida|Pistola minúscula, que se esconde na manga.
Espingarda de cano serrado|50-150|3 Vida|Espingarda curta, que cabe em uma mão.
Dinamite (unidade)|30|5 Vida|Banana explosiva. Acerta todos a até 1,5 m de onde cai.
Explosivos (TNT)|30-40|5 Vida|Bloco explosivo. Acerta todos a até 1,5 m de onde cai.`.split('\n').map(l=>{const [nome,preco,dano,oque]=l.split('|');return{nome,...lerPreco(preco),dano,oque}});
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
