// Practical driving test content (car, category B), in English and Brazilian Portuguese.
// Facts checked on 30 December 2026 against the RSA's Standard Procedures for Conducting Driving Tests, Marking Guidelines
// (August 2026), Checklist for your practical driving test (July 2026) and Rules of the Road. Answers are in our own words.
(function () {
  window.PRACTICAL = {
    // The ten technical checks. The tester picks any three at random.
    checks: [
      { id: "vc-tyres", icon: "⚫", en: ["How do you check the tyres?", "Look at every tyre, including the inner side, for cuts, bulges or uneven wear. The tread must be at least 1.6 mm deep across the main grooves. Check the pressure with a gauge when the tyres are cold, against the figure in the handbook or on the door sticker."],
        pt: ["Como você verifica os pneus?", "Olhe todos os pneus, inclusive a parte de dentro, procurando cortes, bolhas ou desgaste irregular. Os sulcos principais precisam ter pelo menos 1,6 mm de profundidade. Confira a pressão com um calibrador, com os pneus frios, comparando com o valor do manual ou do adesivo da porta."] },
      { id: "vc-lights", icon: "💡", en: ["How do you check the lights?", "Turn on the ignition if needed, switch on the side lights, dipped and full beam, and fog lights, and walk around the car to see that each one works and is clean. For the brake lights, ask someone to stand behind, or look for the reflection in a wall or window."],
        pt: ["Como você verifica as luzes?", "Ligue a ignição se for preciso, acenda as lanternas, o farol baixo, o farol alto e as luzes de neblina, e dê a volta no carro para ver se todas funcionam e estão limpas. Para as luzes de freio, peça para alguém olhar atrás ou veja o reflexo em uma parede ou vitrine."] },
      { id: "vc-reflectors", icon: "🔴", en: ["How do you check the reflectors?", "Find the red reflectors at the back of the car. Make sure they are there, clean and not cracked or covered."],
        pt: ["Como você verifica os refletores?", "Localize os refletores vermelhos na traseira do carro. Veja se estão no lugar, limpos e sem rachaduras ou nada cobrindo."] },
      { id: "vc-indicators", icon: "↔️", en: ["How do you check the indicators?", "With the ignition on, signal left and then right, or switch on the hazard lights, and walk around the car. The front, side and rear indicators should all flash at a steady rate. Very fast flashing usually means a bulb has gone."],
        pt: ["Como você verifica as setas?", "Com a ignição ligada, acione a seta para a esquerda e depois para a direita, ou ligue o pisca-alerta, e dê a volta no carro. As setas da frente, da lateral e de trás devem piscar em ritmo constante. Se piscar muito rápido, normalmente há uma lâmpada queimada."] },
      { id: "vc-oil", icon: "🛢️", en: ["How do you check the engine oil?", "With the car on level ground and the engine off for a few minutes, open the bonnet and pull out the dipstick. Wipe it, push it fully in, pull it out again and read the level. It should be between the minimum and maximum marks. Top up with the right oil through the oil filler cap if it's low."],
        pt: ["Como você verifica o óleo do motor?", "Com o carro em lugar plano e o motor desligado há alguns minutos, abra o capô e puxe a vareta. Limpe, coloque de volta até o fim, puxe de novo e leia o nível. Ele deve estar entre as marcas de mínimo e máximo. Se estiver baixo, complete com o óleo certo pela tampa de abastecimento."] },
      { id: "vc-coolant", icon: "🌡️", en: ["How do you check the coolant?", "With the engine cold, find the coolant tank under the bonnet. The level should be between the minimum and maximum marks on the side. Top up with the right mix of coolant and water. Never open the cap when the engine is hot: it can burn you."],
        pt: ["Como você verifica o líquido de arrefecimento?", "Com o motor frio, localize o reservatório embaixo do capô. O nível deve estar entre as marcas de mínimo e máximo na lateral. Complete com a mistura certa de aditivo e água. Nunca abra a tampa com o motor quente: você pode se queimar."] },
      { id: "vc-wipers", icon: "🌧️", en: ["How do you check the wipers and washer fluid?", "Look at the wiper blades for splits or wear, then spray the washers and run the wipers. They should clear the glass without smearing. The washer bottle is under the bonnet: top it up with screenwash, not engine coolant or antifreeze."],
        pt: ["Como você verifica os limpadores e a água do para-brisa?", "Veja se as palhetas estão rasgadas ou gastas, depois esguiche água e ligue os limpadores. Eles devem limpar o vidro sem deixar borrões. O reservatório fica embaixo do capô: complete com o líquido próprio para o vidro, nunca com o aditivo do motor."] },
      { id: "vc-steering", icon: "🔄", en: ["How do you check the steering and power steering?", "Turn the wheel gently: there should be very little free movement before the front wheels start to turn. To check the power steering, press lightly on the wheel as you start the engine. It should give a little as the power assistance starts. If the car has a power steering fluid tank, the level should be between the marks."],
        pt: ["Como você verifica a direção e a direção assistida?", "Gire o volante de leve: quase não deve haver folga antes de as rodas da frente começarem a virar. Para testar a assistência, faça uma leve pressão no volante enquanto liga o motor. Ele deve ceder um pouco quando a assistência entra. Se o carro tiver reservatório de fluido da direção, o nível deve estar entre as marcas."] },
      { id: "vc-brakes", icon: "🛑", en: ["How do you check the brakes and brake fluid?", "Press the brake pedal: it should feel firm, not spongy, and not sink to the floor. The brake fluid tank is under the bonnet and the level should be between the marks. A low level can mean a leak or worn pads, so have it checked. Test the brakes gently soon after you move off."],
        pt: ["Como você verifica os freios e o fluido de freio?", "Pise no pedal: ele deve estar firme, sem ficar esponjoso nem afundar até o chão. O reservatório do fluido fica embaixo do capô e o nível deve estar entre as marcas. Nível baixo pode indicar vazamento ou pastilhas gastas, então mande verificar. Teste os freios de leve logo depois de sair."] },
      { id: "vc-horn", icon: "📯", en: ["How do you check the horn?", "Press it briefly and listen for a clear sound. Don't do this late at night: in a built-up area the horn must not be used between 11.30 pm and 7 am, except in a traffic emergency."],
        pt: ["Como você verifica a buzina?", "Aperte rapidamente e veja se o som sai claro. Não faça isso tarde da noite: em área urbana é proibido buzinar entre 23h30 e 7h, a não ser em uma emergência no trânsito."] }
    ],
    // must: subjects the tester has to cover (crossings, traffic lights, headlights, markings, right of way, safety glance, road position, skidding).
    oral: [
      { id: "or-crossing", must: 1, en: ["What do you do when you come to a zebra crossing?", "Slow down and be ready to stop. Stop behind the line and let anyone who is crossing, or waiting to cross, go. Don't overtake near the crossing and don't park within 15 metres before it or 5 metres after it."],
        pt: ["O que você faz ao chegar a uma faixa de pedestres (zebra crossing)?", "Reduza e esteja pronto para parar. Pare antes da linha e deixe passar quem está atravessando ou esperando para atravessar. Não ultrapasse perto da faixa e não estacione a menos de 15 metros antes ou 5 metros depois dela."] },
      { id: "or-flashing", must: 1, en: ["What does a flashing amber light at a pelican crossing mean?", "It comes after the red light. Give way to pedestrians who are still on the crossing. If it's clear, you may drive on."],
        pt: ["O que significa a luz amarela piscando em um pelican crossing?", "Ela aparece depois do vermelho. Dê passagem aos pedestres que ainda estão na faixa. Se estiver livre, você pode seguir."] },
      { id: "or-lights", must: 1, en: ["What is the order of the traffic lights in Ireland, and what does amber mean?", "Red, green, amber, then red again. There is no red-and-amber together. Amber means stop at the line, unless you are so close when it appears that stopping would be dangerous."],
        pt: ["Qual é a ordem do semáforo na Irlanda e o que significa o amarelo?", "Vermelho, verde, amarelo e vermelho de novo. Não existe vermelho junto com amarelo. Amarelo significa parar na linha, a não ser que você esteja tão perto quando ele acende que parar seria perigoso."] },
      { id: "or-arrow", must: 1, en: ["What does a green arrow (filter light) mean?", "You may go in the direction of the arrow if it's safe and the way is clear, even if the red light is also showing."],
        pt: ["O que significa uma seta verde no semáforo?", "Você pode seguir na direção da seta se for seguro e o caminho estiver livre, mesmo que a luz vermelha também esteja acesa."] },
      { id: "or-dip", must: 1, en: ["When must you dip your headlights?", "When meeting other traffic, when following another vehicle, on roads with good street lighting, when you are stopped in traffic, and in fog, falling snow or heavy rain. Dip them too whenever they could dazzle someone."],
        pt: ["Quando você deve usar o farol baixo?", "Ao cruzar com outros veículos, ao seguir outro veículo, em vias bem iluminadas, quando estiver parado no trânsito e com neblina, neve ou chuva forte. Use também sempre que o farol alto puder ofuscar alguém."] },
      { id: "or-white", must: 1, en: ["What does a single or double continuous white line in the centre of the road mean?", "Keep to the left of it. You may not cross it, except in an emergency or to get in or out of a property. You also can't park where it runs along the centre of the road."],
        pt: ["O que significa uma linha branca contínua, simples ou dupla, no centro da via?", "Fique à esquerda dela. Você não pode cruzá-la, a não ser em emergência ou para entrar ou sair de um imóvel. Também é proibido estacionar onde ela existe."] },
      { id: "or-yellow", must: 1, en: ["What do yellow lines at the side of the road mean?", "Double yellow lines mean no parking at any time. A single yellow line means no parking during the times shown on the sign nearby."],
        pt: ["O que significam as linhas amarelas na beira da via?", "Linha amarela dupla: proibido estacionar a qualquer hora. Linha amarela simples: proibido estacionar nos horários indicados na placa próxima."] },
      { id: "or-box", must: 1, en: ["What is the rule for a yellow box junction?", "Don't enter it unless you can clear it without stopping. The exception is turning right: you may wait in the box for a gap in oncoming traffic, as long as you don't block other traffic that has right of way."],
        pt: ["Qual é a regra do cruzamento com quadrado amarelo (yellow box)?", "Não entre se não puder sair sem parar. A exceção é virar à direita: você pode esperar dentro do quadrado por um espaço no trânsito contrário, desde que não bloqueie quem tem a preferência."] },
      { id: "or-equal", must: 1, en: ["Who has right of way where two roads of equal importance meet?", "Traffic coming from your right. Let it pass before you go. Right of way is never absolute, so always check that it's safe."],
        pt: ["Quem tem a preferência no cruzamento de duas vias de igual importância?", "Quem vem da sua direita. Deixe passar antes de seguir. A preferência nunca é absoluta, então sempre confira se é seguro."] },
      { id: "or-right", must: 1, en: ["You are turning right at a junction. Who goes first?", "Oncoming traffic going straight ahead goes first. An oncoming vehicle turning left into the same road also goes before you."],
        pt: ["Você vai virar à direita em um cruzamento. Quem passa primeiro?", "Primeiro passa quem vem em sentido contrário e segue em frente. Quem vem em sentido contrário e vira à esquerda para a mesma rua também passa antes de você."] },
      { id: "or-roundabout", must: 1, en: ["Who has right of way at a roundabout, and which lane do you use?", "Give way to traffic from the right and traffic already on the roundabout. In general, use the left lane for exits up to straight ahead (12 o'clock) and the right lane for exits after that. Road markings and signs come first."],
        pt: ["Quem tem a preferência na rotatória e qual faixa usar?", "Dê passagem a quem vem da direita e a quem já está na rotatória. Em geral, use a faixa da esquerda para saídas até seguir em frente (12 horas) e a da direita para as saídas depois disso. A sinalização da via vale mais que essa regra."] },
      { id: "or-glance", must: 1, en: ["What is a safety glance and when do you do it?", "It's a last quick look over your shoulder to cover the blind spot that the mirrors don't show. Do it just before you move off, change lane, turn left or right, overtake, and at roundabouts when needed."],
        pt: ["O que é o safety glance e quando se faz?", "É uma última olhada rápida por cima do ombro para cobrir o ponto cego que os retrovisores não mostram. Faça logo antes de sair, trocar de faixa, virar à esquerda ou à direita, ultrapassar e, quando necessário, nas rotatórias."] },
      { id: "or-position", must: 1, en: ["What is the correct position on the road for driving straight, turning left and turning right?", "Driving straight: keep left, but clear of the kerb and parked cars. Turning left: stay near the left. Turning right: move to just left of the centre line, or into the right-turn lane if there is one."],
        pt: ["Qual é a posição certa na via para seguir em frente, virar à esquerda e virar à direita?", "Seguindo em frente: mantenha a esquerda, sem encostar no meio-fio nem nos carros estacionados. Virando à esquerda: fique perto da esquerda. Virando à direita: posicione-se logo à esquerda da linha central, ou na faixa de conversão à direita, se houver."] },
      { id: "or-skid", must: 1, en: ["What causes a skid and what do you do?", "Too much braking, steering or acceleration for the conditions. Remove the cause: ease off the accelerator and steer gently in the same direction as the skid. Don't over-correct, and be ready for a second skid. If the car is aquaplaning, keep the wheels straight, ease off and don't brake."],
        pt: ["O que causa uma derrapagem e o que você faz?", "Frear, virar ou acelerar demais para as condições da pista. Elimine a causa: tire o pé do acelerador e vire o volante com suavidade para o mesmo lado da derrapagem. Não corrija demais e espere uma segunda derrapagem. Se for aquaplanagem, mantenha as rodas retas, tire o pé e não freie."] },
      { id: "or-two", en: ["What is the two-second rule?", "When the vehicle ahead passes a fixed point, count two seconds. If you reach the point sooner, you're too close. In wet weather, double it to four seconds. Leave even more in snow or ice."],
        pt: ["O que é a regra dos dois segundos?", "Quando o veículo da frente passar por um ponto fixo, conte dois segundos. Se você chegar ao ponto antes, está perto demais. Com chuva, dobre para quatro segundos. Deixe ainda mais espaço com neve ou gelo."] },
      { id: "or-park", en: ["Name places where you must not park.", "Within 5 metres of a junction (unless spaces are marked), 15 metres before or 5 metres after a pedestrian crossing or traffic lights, on zig-zag lines, on a footpath or cycle track, at a bus stop or taxi rank, near a fire, ambulance or Garda station entrance, at a school entrance marked to be kept clear, and where there is a continuous white centre line."],
        pt: ["Cite lugares onde é proibido estacionar.", "A menos de 5 metros de um cruzamento (salvo vagas marcadas), 15 metros antes ou 5 metros depois de faixa de pedestres ou semáforo, nas linhas em zigue-zague, na calçada ou ciclovia, em ponto de ônibus ou de táxi, perto da entrada de bombeiros, ambulância ou Garda, na entrada de escola sinalizada e onde há linha branca contínua no centro."] },
      { id: "or-overtake", en: ["Where must you not overtake?", "At or near a pedestrian crossing, when approaching a junction, on the approach to a corner, bend, dip, hump-back bridge or the brow of a hill, on a narrow road, and wherever a sign or a continuous white line forbids it."],
        pt: ["Onde é proibido ultrapassar?", "Em faixas de pedestres ou perto delas, ao chegar a um cruzamento, antes de esquinas, curvas, depressões, pontes em lombada ou no alto de uma subida, em via estreita e onde uma placa ou linha branca contínua proíbe."] },
      { id: "or-left", en: ["When may you overtake on the left?", "When the driver ahead has signalled and moved out to turn right and you're going straight on, when you have signalled to turn left, or when traffic is moving slowly in queues and the left lane is moving faster than the right."],
        pt: ["Quando você pode ultrapassar pela esquerda?", "Quando o motorista da frente sinalizou e se posicionou para virar à direita e você vai em frente, quando você sinalizou para virar à esquerda, ou quando o trânsito está lento em filas e a faixa da esquerda anda mais rápido que a da direita."] },
      { id: "or-stopdist", en: ["What is the minimum stopping distance at 50 km/h on a dry road?", "25 metres: about 10 metres to react and 15 metres to brake. At 100 km/h it's 70 metres. It's longer on wet roads, with worn tyres, or when you're tired."],
        pt: ["Qual é a distância mínima de parada a 50 km/h em pista seca?", "25 metros: cerca de 10 metros para reagir e 15 metros para frear. A 100 km/h são 70 metros. É maior com pista molhada, pneus gastos ou cansaço."] },
      { id: "or-cyclist", en: ["How much space do you give a cyclist when overtaking?", "At least 1 metre on roads up to 50 km/h and at least 1.5 metres where the limit is higher. If you can't give that space, wait behind."],
        pt: ["Quanto espaço você deixa ao ultrapassar um ciclista?", "Pelo menos 1 metro em vias de até 50 km/h e pelo menos 1,5 metro onde o limite é maior. Se não puder deixar esse espaço, espere atrás."] },
      { id: "or-clearway", en: ["What is a clearway?", "A stretch of road that must be kept clear for moving traffic during the times shown on the plate under the sign. You can't stop or park there at those times, except when waiting in a line of traffic."],
        pt: ["O que é uma clearway?", "Um trecho que precisa ficar livre para o trânsito nos horários indicados na placa. Nesses horários você não pode parar nem estacionar, a não ser que esteja esperando em uma fila de carros."] },
      { id: "or-horn", en: ["When must you not use the horn?", "In a built-up area between 11.30 pm and 7 am, unless there is a traffic emergency. The horn is only to warn others and never gives you right of way."],
        pt: ["Quando é proibido usar a buzina?", "Em área urbana entre 23h30 e 7h, a não ser em uma emergência no trânsito. A buzina serve só para avisar e nunca dá preferência."] },
      { id: "or-learner", en: ["What are the main rules for a learner driver of a car?", "Carry your learner permit, show L plates front and rear, always have someone with you who has held a full licence for that category for at least two years, stay off motorways, and keep under the lower alcohol limit of 20 mg."],
        pt: ["Quais são as principais regras para quem dirige carro com learner permit?", "Levar o learner permit, usar as placas L na frente e atrás, estar sempre acompanhado de alguém com carteira definitiva da categoria há pelo menos dois anos, não entrar em autoestradas (motorways) e respeitar o limite de álcool mais baixo, de 20 mg."] }
    ],
    hand: [
      { id: "hs-right", en: ["Traffic behind you: show that you're moving out or turning right.", "Stretch your right arm straight out of the window and hold it still."],
        pt: ["Para quem está atrás: mostre que vai sair para o lado ou virar à direita.", "Estique o braço direito para fora da janela, reto, e mantenha parado."] },
      { id: "hs-left", en: ["Traffic behind you: show that you're turning left.", "Put your right arm out of the window and move your arm and hand in an anti-clockwise circle."],
        pt: ["Para quem está atrás: mostre que vai virar à esquerda.", "Coloque o braço direito para fora da janela e gire o braço e a mão em círculo, no sentido anti-horário."] },
      { id: "hs-slow", en: ["Traffic behind you: show that you're slowing down or stopping.", "Put your right arm out of the window and move it up and down."],
        pt: ["Para quem está atrás: mostre que vai reduzir ou parar.", "Coloque o braço direito para fora da janela e mova para cima e para baixo."] },
      { id: "hs-pright", en: ["To a Garda directing traffic: show that you want to turn right.", "Stretch your right arm out of the window to the right, where the Garda can see it."],
        pt: ["Para o Garda que orienta o trânsito: mostre que quer virar à direita.", "Estique o braço direito para fora da janela, para a direita, onde o Garda possa ver."] },
      { id: "hs-pleft", en: ["To a Garda directing traffic: show that you want to turn left.", "Inside the car, point your right forearm and hand to the left, with the fingers extended."],
        pt: ["Para o Garda que orienta o trânsito: mostre que quer virar à esquerda.", "Dentro do carro, aponte o antebraço e a mão direita para a esquerda, com os dedos esticados."] },
      { id: "hs-pstraight", en: ["To a Garda directing traffic: show that you want to go straight on.", "Inside the car, raise your right hand, with the palm facing forward."],
        pt: ["Para o Garda que orienta o trânsito: mostre que quer seguir em frente.", "Dentro do carro, levante a mão direita com a palma virada para a frente."] }
    ],
    // Practice drive sheet: the headings of the RSA Marking Guidelines, with aspects in short form [en, pt].
    sheet: [
      { k: "position", en: "Position", pt: "Posição na via", a: [["On the straight", "Em linha reta"], ["On bends", "Em curvas"], ["In traffic lanes", "Nas faixas"], ["Crossing junctions", "Ao cruzar cruzamentos"], ["At roundabouts", "Em rotatórias"], ["Turning right", "Ao virar à direita"], ["Turning left", "Ao virar à esquerda"], ["Stopping", "Ao parar"], ["Following traffic", "Distância do carro da frente"]] },
      { k: "observation", en: "Observation", pt: "Observação", a: null },
      { k: "hazards", en: "Reacting to hazards", pt: "Reação a perigos", a: [["Reacting in time", "Reagir a tempo"], ["Anticipating others", "Prever os outros"]] },
      { k: "mirrors", en: "Mirrors", pt: "Retrovisores", a: null },
      { k: "clearance", en: "Clearance and overtaking", pt: "Distância lateral e ultrapassagem", a: [["Too close when passing", "Perto demais ao passar"], ["Unsafe overtaking", "Ultrapassagem insegura"]] },
      { k: "signals", en: "Signals", pt: "Sinalização (setas)", a: null },
      { k: "progress", en: "Progress", pt: "Ritmo", a: [["Too slow or hesitant", "Lento ou hesitante"], ["At traffic lights", "Nos semáforos"]] },
      { k: "controls", en: "Vehicle controls", pt: "Controles do carro", a: [["Accelerator", "Acelerador"], ["Clutch", "Embreagem"], ["Gears", "Marchas"], ["Brakes", "Freios"], ["Steering", "Volante"], ["Secondary controls", "Outros controles"]] },
      { k: "speed", en: "Speed", pt: "Velocidade", a: [["Over the limit", "Acima do limite"], ["Too fast for conditions", "Rápido demais para as condições"], ["Approaching junctions", "Ao chegar a cruzamentos"]] },
      { k: "traffic", en: "Traffic controls", pt: "Sinalização da via", a: [["Traffic lights", "Semáforos"], ["Signs", "Placas"], ["Road markings", "Marcações da via"], ["Pedestrian crossings", "Faixas de pedestres"], ["School wardens and Gardaí", "Guardas escolares e Gardaí"], ["Bus and cycle lanes", "Faixas de ônibus e ciclovias"]] },
      { k: "rightofway", en: "Right of way", pt: "Preferência", a: [["Moving off", "Ao sair"], ["At junctions", "Em cruzamentos"], ["At roundabouts", "Em rotatórias"], ["Turning right", "Ao virar à direita"]] },
      { k: "reverse", en: "Reverse", pt: "Marcha à ré", a: [["Control", "Controle"], ["Observation", "Observação"], ["Right of way", "Preferência"]] },
      { k: "turnabout", en: "Turnabout", pt: "Inversão de sentido (turnabout)", a: [["Control", "Controle"], ["Observation", "Observação"], ["Right of way", "Preferência"]] },
      { k: "parking", en: "Parking", pt: "Estacionar", a: [["Position or place", "Posição ou local"]] },
      { k: "courtesy", en: "Courtesy and getting out", pt: "Cortesia e saída do carro", a: [["Courtesy", "Cortesia"], ["Alighting safely", "Sair do carro com segurança"]] }
    ]
  };
  var MOVES = [["Moving off", "Ao sair"], ["Changing lane", "Ao trocar de faixa"], ["Overtaking", "Ao ultrapassar"], ["At junctions", "Em cruzamentos"], ["At roundabouts", "Em rotatórias"], ["Turning right", "Ao virar à direita"], ["Turning left", "Ao virar à esquerda"]];
  window.PRACTICAL.sheet.forEach(function (g) { if (!g.a) g.a = MOVES; });

  // RSA fail rules: 1 Grade 3, or 4 of the same Grade 2 for one aspect, or 6 Grade 2 under one heading, or 9 Grade 2 in total.
  // log = [[heading, aspect index, grade], ...]
  window.driveVerdict = function (log) {
    var g2 = 0, g3 = 0, head = {}, asp = {}, v = { fail: false };
    log.forEach(function (f) {
      if (f[2] === 3) { g3++; return; }
      g2++; head[f[0]] = (head[f[0]] || 0) + 1; var k = f[0] + "|" + f[1]; asp[k] = (asp[k] || 0) + 1;
    });
    v.g2 = g2; v.g3 = g3;
    var a = Object.keys(asp).filter(function (k) { return asp[k] >= 4; })[0], h = Object.keys(head).filter(function (k) { return head[k] >= 6; })[0];
    if (g3) { v.fail = true; v.why = "g3"; }
    else if (a) { v.fail = true; v.why = "aspect"; v.key = a.split("|")[0]; v.i = +a.split("|")[1]; }
    else if (h) { v.fail = true; v.why = "heading"; v.key = h; }
    else if (g2 >= 9) { v.fail = true; v.why = "total"; }
    return v;
  };
})();
