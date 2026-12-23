# -*- coding: utf-8 -*-
"""
Brazilian Portuguese text for the Citizenship app (tavion.ie/citizenship/pt/).
Used by tools/build_citizenship.py. When an English fact changes there, change it here too.
Official English terms (reckonable residence, Stamp 1G, IRP, scorecard...) stay in English, with an explanation.
"""
CHECKED = "novembro de 2026"
WP = "../../work-permit/"

# slug: (short, work, what, who, conditions, counts, tips)
STAMPS = {
"stamp-0": dict(short="Estadia temporária para quem tem renda própria", work="Não, a menos que sua carta de permissão autorize.",
    what="O Stamp 0 é uma permissão temporária para morar na Irlanda sem trabalhar. É para quem consegue se sustentar totalmente, ou é totalmente sustentado por um responsável que mora na Irlanda.",
    who=["Pessoas que se aposentam na Irlanda ou vivem aqui com renda própria", "Acadêmicos visitantes em universidades ou faculdades irlandesas",
         "Parentes idosos dependentes de um cidadão irlandês, ou de alguém de fora da UE/EEE que mora na Irlanda"],
    conditions=["Você (ou seu responsável) precisa ser totalmente autossuficiente financeiramente", "Sem benefícios sociais nem serviços públicos, como tratamento em hospital público",
                "É obrigatório ter plano de saúde privado", "Nada de trabalho ou negócio, a menos que a carta de permissão autorize", "É preciso solicitar o Stamp 0 e ser aprovado antes de registrá-lo"],
    counts="O Stamp 0 não está entre as permissões da calculadora de residência do próprio ISD, então o tempo em Stamp 0 geralmente não é tratado como reckonable residence (residência que conta para a cidadania). Se depois você mudar para uma permissão que conta, como o Stamp 4, só o tempo a partir daí é contado. Se o seu caso for incomum, pergunte ao ISD.",
    tips=["Se a cidadania é seu objetivo, veja se você pode obter uma permissão que conta", "Mantenha o Stamp 0 registrado e renovado em dia – intervalos atrapalham qualquer solicitação futura"]),
"stamp-1": dict(short="Permissão para trabalhar ou ter um negócio", work="Sim – de acordo com seu employment permit ou com a carta do ISD.",
    what="O Stamp 1 é a permissão para trabalhar na Irlanda (ou ter um negócio) por um período definido. Normalmente é preciso ter um employment permit (autorização de trabalho) válido, ou uma carta do ISD dizendo que você pode trabalhar sem ele.",
    who=["Quem tem employment permit, como o General Employment Permit ou o Critical Skills Employment Permit (CSEP)", "Pessoas autorizadas a ter um negócio na Irlanda",
         "Pessoas com Working Holiday Authorisation (essa permissão não pode ser renovada nem alterada)"],
    conditions=["Não comece um emprego sem ter o employment permit para ele, a menos que sua carta diga que não precisa", "Nada de negócio, comércio ou profissão por conta própria sem autorização na carta do ISD",
                "Peça a renovação da permissão e do registro antes do vencimento"],
    counts="Sim. O ISD confirma que o Stamp 1 é reckonable residence (residência que conta) para a cidadania por naturalização. Cada dia coberto por um Stamp 1 válido e registrado conta para os 1.826 dias necessários.",
    tips=["Depois de 2 anos com Critical Skills Employment Permit, ou 5 anos com outros employment permits, talvez você possa mudar para o Stamp 4",
          "Renove antes de o IRP vencer – um intervalo entre permissões não conta e quebra o ano contínuo antes da solicitação",
          "Guarde holerites (payslips), P60 / employment detail summary e extratos bancários de cada ano – serão suas provas de residência",
          f"Vai renovar o employment permit? Seu salário precisa atingir o novo mínimo desde 1º de março de 2026 (€36.605 no General Employment Permit) – <a href='{WP}' data-track='cross_app' data-label='permit_from_citizenship_pt'>confira seu salário (em inglês)</a>"]),
"stamp-1a": dict(short="Contadores em formação (trainee accountants)", work="Só no seu treinamento em contabilidade.",
    what="O Stamp 1A é a permissão para fazer treinamento remunerado em contabilidade, em tempo integral, com contrato de treinamento em uma empresa daqui, por um período definido.",
    who=["Trainee accountants de fora da UE/EEE em treinamento remunerado e em tempo integral, conforme as regras de imigração para essa categoria"],
    conditions=["Nenhum outro negócio, comércio ou profissão sem autorização na carta do ISD", "A permissão tem prazo – o curso de contabilidade precisa ser concluído em até 4 anos",
                "Renove antes do vencimento ou solicite outra permissão, como um employment permit"],
    counts="Sim. O Stamp 1A é uma das permissões que contam na calculadora de residência do ISD, então o tempo em Stamp 1A conta para a cidadania.",
    tips=["Planeje a próxima permissão antes de o Stamp 1A acabar, para não haver intervalo", "Guarde provas de residência de todos os anos (por exemplo, resumos de emprego e extratos bancários)"]),
"stamp-1g": dict(short="Recém-formados e cônjuges de quem tem Critical Skills permit", work="Sim, em tempo integral e sem employment permit (mas não como autônomo).",
    what="O Stamp 1G é dado em duas situações: a estudantes de fora da UE/EEE que concluíram um curso elegível na Irlanda e procuram trabalho (Third Level Graduate Programme), e a cônjuges ou companheiros (de facto partners) de quem tem Critical Skills Employment Permit ou de pesquisadores com Hosting Agreement.",
    who=["Formados no Third Level Graduate Programme – normalmente 12 meses, com possíveis 12 meses extras para quem fez mestrado (sujeito a condições)",
         "Cônjuges ou companheiros de quem tem Critical Skills Employment Permit", "Cônjuges ou companheiros de pesquisadores na Irlanda com Hosting Agreement"],
    conditions=["Você pode trabalhar em tempo integral sem employment permit", "Não pode ter negócio nem trabalhar como autônomo", "Formados: as demais condições continuam iguais às do Stamp 2",
                "Cônjuges/companheiros: renovação todo ano; depois de 5 anos de Stamp 1G é possível solicitar o Stamp 4"],
    counts="Sim. O ISD diz que o tempo em Stamp 1G – tanto como formado quanto como cônjuge ou companheiro de quem tem CSEP ou de pesquisador – é reckonable residence (conta) para a cidadania. Na calculadora do próprio ISD, o Stamp 1G é informado como Stamp 1.",
    tips=["Seus anos anteriores de Stamp 2 não contam, mas o tempo de Stamp 1G conta – o relógio começa no primeiro Stamp 1G",
          f"Consiga o employment permit antes de o Stamp 1G acabar, para não haver intervalo – recém-formados têm salário mínimo menor (<a href='{WP}graduate-rates.html' data-track='cross_app' data-label='permit_from_citizenship_pt'>valores para formados, em inglês</a>)",
          "Cônjuges: renovem sempre em dia – o ano contínuo antes da solicitação não pode ter intervalos"]),
"stamp-1h": dict(short="Médicos hospitalares (NCHD) com permit multi-site", work="Sim, como NCHD, dentro do seu permit.",
    what="O Stamp 1H é para médicos com General Employment Permit multi-site de dois anos para trabalhar como Non-Consultant Hospital Doctor (NCHD, médico hospitalar que não é consultor) em hospitais ou unidades públicas de saúde.",
    who=["NCHDs com General Employment Permit multi-site de dois anos"],
    conditions=["O empregador precisa avisar o Department of Enterprise, Trade and Employment sobre mudanças de local ou de contrato antes que aconteçam",
                "Você pode mudar para outro hospital do grupo HSE ao fim do contrato inicial, com um contrato válido",
                "Valem condições parecidas com as do Critical Skills Employment Permit, inclusive para cônjuge e família"],
    counts="Sim. O ISD confirma que o Stamp 1H é reckonable residence (conta) para a cidadania por naturalização.",
    tips=["Médicos podem usar o Medical Practitioner Employment History Summary como prova de residência", "Renove em dia para não haver intervalos entre permissões"]),
"stamp-2": dict(short="Estudantes em tempo integral em curso da ILEP", work="Só trabalho casual: até 20 horas por semana nas aulas e 40 nas férias.",
    what="O Stamp 2 é a permissão para estudar em tempo integral em um curso da Interim List of Eligible Programmes (ILEP, a lista oficial de cursos elegíveis) por um período definido.",
    who=["Estudantes de inglês, higher diploma, graduação, mestrado e doutorado em cursos da ILEP"],
    conditions=["Só trabalho casual: até 20 horas por semana durante as aulas e 40 horas por semana nas férias", "Sem benefícios sociais nem serviços públicos (a menos que você tenha direito por outro motivo)",
                "A permissão de estudante é limitada a 7 anos no total", "Curso de inglês: no máximo três cursos de 25 semanas e pelo menos 85% de presença", "É preciso mostrar progressão nos estudos a cada ano"],
    counts="Não. O ISD afirma que o Stamp 2 não é reckonable residence. Os anos de estudo em Stamp 2 não contam para os 1.826 dias da cidadania.",
    tips=["Depois de se formar, o Stamp 1G (Third Level Graduate Programme) conta – é aí que o relógio da cidadania costuma começar", "Mantenha a permissão de estudante válida até mudar para o próximo stamp"]),
"stamp-2a": dict(short="Estudo em tempo integral em curso fora da ILEP", work="Não.",
    what="O Stamp 2A é a permissão para estudar em tempo integral em um curso que não está na Interim List of Eligible Programmes (ILEP).",
    who=["Estudantes de intercâmbio semestral em universidade ou faculdade irlandesa", "Alunos de escolas secundárias particulares", "Em casos limitados, cônjuges de estudantes financeiramente independentes"],
    conditions=["Nada de trabalho, negócio, comércio ou profissão", "Sem benefícios sociais nem serviços públicos", "É obrigatório ter plano de saúde privado"],
    counts="Não. O ISD afirma que o Stamp 2A não é reckonable residence para a cidadania por naturalização.",
    tips=["Só conta o tempo em uma permissão que é reckonable (como Stamp 1, 1G, 3 ou 4) – planeje bem a próxima permissão"]),
"stamp-3": dict(short="Voluntários, religiosos e família de quem tem work permit", work="Não.",
    what="O Stamp 3 é a permissão para ficar na Irlanda por um período definido sem trabalhar. É comum para familiares que vêm morar com alguém que tem employment permit.",
    who=["Voluntários (por exemplo, em uma instituição de caridade ou organização sem fins lucrativos)", "Ministros religiosos",
         "Cônjuges, parceiros civis ou familiares de alguém de fora da UE/EEE que está aqui com employment permit"],
    conditions=["Você não pode trabalhar nem ter negócio, comércio ou profissão", "Renove a permissão e o registro antes do vencimento"],
    counts="Sim. O ISD confirma que o Stamp 3 é reckonable residence (conta) para a cidadania por naturalização, mesmo sem poder trabalhar.",
    tips=["Cônjuges em Stamp 3 acumulam tempo de cidadania por conta própria – guarde provas de residência (contas, extratos, cartas) no seu nome", "Mantenha o Stamp 3 renovado, sem intervalos"]),
"stamp-4": dict(short="Longo prazo, cônjuges de irlandeses, refugiados e outros", work="Sim, sem employment permit, e você pode ter um negócio.",
    what="O Stamp 4 é a permissão para ficar na Irlanda por um período definido, com direito a trabalhar sem employment permit e a abrir um negócio. É um dos caminhos mais comuns para a cidadania.",
    who=["Quem teve Critical Skills Employment Permit por 2 anos, outro employment permit por 5 anos, ou foi pesquisador com Hosting Agreement por 2 anos",
         "Cônjuges, parceiros civis ou companheiros (de facto partners) de cidadãos irlandeses", "Refugiados reconhecidos, pessoas com proteção subsidiária e familiares que se juntam a elas",
         "Pais de criança com cidadania irlandesa", "Participantes dos programas de investidor e de empreendedor e suas famílias", "Quem tem long-term residence (residência de longo prazo)"],
    conditions=["Você pode trabalhar sem employment permit e exercer uma profissão (conforme as regras do conselho profissional)", "Pode abrir e tocar um negócio",
                "Pode acessar fundos e serviços públicos, conforme definido pelos departamentos do governo", "Renove a permissão e o registro antes do vencimento"],
    counts="Sim. O ISD confirma que o Stamp 4 é reckonable residence (conta) para a cidadania por naturalização.",
    tips=["Cônjuges de irlandeses podem cumprir a exigência com 3 anos de residência (e 3 anos de casamento) – escolha a rota de cônjuge na calculadora",
          "Refugiados podem solicitar 5 anos após a data exata em que a proteção internacional foi concedida", "Renove sempre em dia – um intervalo quebra o ano contínuo antes da solicitação"]),
"stamp-4d": dict(short="Familiares de cidadãos britânicos, de fora da UE", work="Sim – parecido com o Stamp 4.",
    what="O Stamp 4D é para familiares elegíveis, de fora da UE/EEE, de cidadãos britânicos que vieram morar na Irlanda depois de 1º de janeiro de 2021 (após o Brexit).",
    who=["Cônjuges, companheiros e familiares, de fora do EEE, de cidadãos britânicos que moram na Irlanda"],
    conditions=["As condições estão na política do ISD sobre o Brexit para familiares de cidadãos britânicos", "Renove a permissão e o registro antes do vencimento"],
    counts="O Stamp 4D não aparece separado na calculadora do ISD. Normalmente é informado como Stamp 4 (que conta), e nossa calculadora faz o mesmo – mas confirme com o ISD antes de se basear nisso.",
    tips=["Guarde uma cópia da carta de permissão com o tipo e as datas", "Guarde provas de residência no seu nome, de todos os anos"]),
"stamp-4-eu-fam": dict(short="Familiares de cidadãos da UE/EEE/Suíça", work="Sim.",
    what="Familiares de cidadãos da UE, do EEE ou da Suíça que exercem seus EU Treaty Rights (direitos de livre circulação) na Irlanda podem obter um cartão de residência, conhecido como Stamp 4 EU FAM.",
    who=["Cônjuges, parceiros civis, filhos e alguns parentes dependentes, de fora da UE, de cidadãos da UE/EEE/Suíça que moram e trabalham na Irlanda"],
    conditions=["Seu familiar europeu precisa estar exercendo os Treaty Rights na Irlanda (por exemplo, empregado, autônomo ou estudando com recursos próprios)",
                "O cartão costuma valer 5 anos; depois é possível solicitar a residência permanente"],
    counts="O tempo como familiar de um cidadão da UE que exerce Treaty Rights é residência legal e geralmente é contado. Nossa calculadora conta esse tempo, mas confirme o seu caso com o ISD.",
    tips=["Guarde provas de que seu familiar europeu exercia os Treaty Rights no período que você quer contar", "Mantenha o cartão de residência renovado, sem intervalos"]),
"stamp-5": dict(short="Permissão sem limite de tempo", work="Sim.",
    what="O Stamp 5 significa que você pode ficar na Irlanda “without condition as to time” (WCATT, sem limite de tempo). Ele vale até a data de validade do passaporte.",
    who=["Pessoas que receberam permissão sem limite de tempo depois de um longo período de residência legal"],
    conditions=["É preciso solicitar o Stamp 5 e ser aprovado antes de registrá-lo", "Vale até o passaporte vencer – transfira para o passaporte novo"],
    counts="Sim. O ISD confirma que o Stamp 5 é reckonable residence (conta) para a cidadania por naturalização.",
    tips=["Ao renovar o passaporte, garanta que o Stamp 5 seja transferido, para não haver intervalo"]),
"stamp-6": dict(short="Cidadãos irlandeses com dupla cidadania", work="Sim – você é cidadão irlandês.",
    what="O Stamp 6 é colocado no passaporte estrangeiro de quem é cidadão irlandês com dupla cidadania. Mostra que a pessoa não precisa de permissão de imigração.",
    who=["Cidadãos irlandeses que têm outra nacionalidade e viajam com o passaporte não irlandês"],
    conditions=["Você não precisa se registrar na imigração – você é cidadão"],
    counts="Não se aplica – quem tem Stamp 6 já é cidadão irlandês e não precisa solicitar a naturalização.",
    tips=["Você pode solicitar o passaporte irlandês"]),
}
RECK = {"yes": ("Conta para a cidadania", "yes"), "no": ("Não conta", "no"), "check": ("Geralmente conta – confirme com o ISD", "yes"), "na": ("Não se aplica", "")}

FAQ = [
("Quantos dias preciso para solicitar a cidadania irlandesa?",
 "<p>Na rota padrão são <strong>5 anos (1.825 ou 1.826 dias) de reckonable residence</strong> (residência que conta) nos 9 anos antes da solicitação. Isso inclui <strong>1 ano completo de residência contínua</strong> imediatamente antes de solicitar, e 4 anos no total nos 8 anos anteriores a esse ano. Nossa calculadora usa 1.826 dias por segurança.</p>"),
("O que é reckonable residence?",
 "<p>É o tempo que você morou legalmente na Irlanda com uma permissão que conta para a cidadania. Contam os Stamps 1, 1A, 1G, 1H, 3, 4 e 5. Não contam os Stamps 2 e 2A (estudante), o tempo como solicitante de proteção internacional, nem qualquer período sem permissão válida e registrada. Veja <a href=\"stamps.html\">todos os stamps explicados</a>.</p>"),
("O tempo com visto de estudante (Stamp 2) conta?",
 "<p>Não. Stamp 2 e Stamp 2A não contam. O tempo em <a href=\"stamp-1g.html\">Stamp 1G</a>, depois de se formar, conta.</p>"),
("Quanto tempo posso ficar fora da Irlanda no ano antes de solicitar?",
 "<p>Até <strong>70 dias</strong> no total no ano anterior à solicitação, mais até <strong>30 dias extras</strong> se o Ministro aceitar que houve circunstâncias excepcionais (por exemplo família, motivos pessoais ou de saúde, trabalho, estudo ou trabalho humanitário). A regra vale desde 31 de julho de 2023. Os dias de viagem contam como dias na Irlanda – só dias completos fora são ausências.</p>"),
("As ausências nos anos anteriores me prejudicam?",
 "<p>A calculadora do ISD conta os dias cobertos pelas suas permissões, mas a lei fala em residência na Irlanda. Se você passou longos períodos fora, o ISD pede o máximo de detalhes na solicitação. Nossa calculadora mostra os dois números para você ver a diferença.</p>"),
("Posso solicitar com o IRP ou a permissão vencida?",
 "<p>Não – o ISD espera que você solicite com a permissão atual válida e mantenha o registro sem intervalos. Falhas no registro podem tornar a solicitação inelegível. (IRP é a carteirinha de registro de imigração.)</p>"),
("E se houve um intervalo entre duas permissões?",
 "<p>Os dias do intervalo não contam. Um intervalo dentro do último ano também quebra a residência contínua, e você precisa esperar até completar de novo um ano inteiro sem interrupção. A calculadora aponta os intervalos.</p>"),
("Sou casado(a) com um cidadão irlandês. Quais são as regras?",
 "<p>É preciso estar casado(a) ou em civil partnership (parceria civil) com um cidadão irlandês há <strong>pelo menos 3 anos</strong>, morar junto na data da solicitação e na data da concessão, e ter morado na ilha da Irlanda por <strong>3 dos últimos 5 anos</strong> (1.095 ou 1.096 dias), incluindo 1 ano contínuo imediatamente antes de solicitar. Também são necessárias provas de residência do cônjuge e uma statutory declaration (declaração juramentada). Escolha a rota de cônjuge na <a href=\"./\">calculadora</a>.</p>"),
("Sou refugiado(a). Quando posso solicitar?",
 "<p>Refugiados podem solicitar <strong>5 anos após a data exata em que a proteção internacional foi concedida</strong>. Não há taxa de certificação para refugiados reconhecidos, e existem regras especiais para provar a identidade sem passaporte. Veja <a href=\"requirements.html#refugees\">requisitos para refugiados</a>.</p>"),
("Tenho passaporte europeu, britânico ou suíço. Uso esta calculadora?",
 "<p>Não. Você não tem stamps de imigração, então prova a residência com documentos. É preciso ter a nacionalidade da UE/EEE, britânica ou suíça há mais de 5 anos – caso contrário, a solicitação é feita como pessoa de fora da UE. Isso vale também para brasileiros com cidadania italiana ou portuguesa recente. Veja <a href=\"requirements.html#eu\">requisitos para cidadãos da UE, do Reino Unido e da Suíça</a>.</p>"),
("Quanto custa a cidadania irlandesa?",
 "<p>A taxa de solicitação é de <strong>€175</strong>. Se aprovado, a taxa de certificação é de <strong>€950</strong> para adultos, <strong>€200</strong> para menores e para viúvo(a) ou parceiro civil sobrevivente de cidadão irlandês, e <strong>€0</strong> para refugiados reconhecidos e apátridas.</p>"),
("Quais documentos preciso?",
 "<p>Provas de identidade que somem <strong>150 pontos</strong> (uma cópia colorida autenticada da página da foto do passaporte vale 150 sozinha) e provas de residência que somem <strong>150 pontos por ano</strong> declarado – normalmente um documento Type A (100 pontos) e um Type B (50 pontos) por ano. As cópias precisam ser autenticadas. Veja <a href=\"requirements.html#proofs\">documentos e o scorecard</a>.</p>"),
("Quanto tempo demora o processo?",
 "<p>O ISD diz que a maioria das solicitações é processada em até <strong>12 meses</strong>. Algumas demoram mais. Use nosso <a href=\"tracker.html\">acompanhamento do pedido</a> para ver em que etapa você está.</p>"),
("Existe prova de cidadania ou de inglês?",
 "<p>Hoje, não. A Irlanda não tem atualmente prova de conhecimentos nem de inglês para a naturalização. É preciso ter bom caráter, ter a intenção de continuar morando na Irlanda e participar da cerimônia. Um projeto de lei propõe criar essas exigências – veja <a href=\"whats-changing.html\">o que pode mudar</a>.</p>"),
("Sou obrigado(a) a ir à cerimônia de cidadania?",
 "<p>Sim. É obrigatória para aprovados com 18 anos ou mais. Você faz uma declaração de fidelidade à nação e lealdade ao Estado, e o certificado de naturalização chega pelo correio nas semanas seguintes. Crianças não participam.</p>"),
("Quando posso tirar o passaporte irlandês?",
 "<p>Depois de receber o certificado de naturalização pelo correio, você pode solicitar o passaporte irlandês.</p>"),
("Meu pedido pode ser recusado?",
 "<p>Sim. O Ministro da Justiça tem poder de decisão absoluto. Em caso de recusa você recebe o motivo, mas não existe recurso – é possível solicitar de novo. Motivos comuns incluem não atingir 150 pontos no scorecard sem um affidavit explicando, formulários incompletos e documentos de má qualidade. A taxa de solicitação não é devolvida.</p>"),
("O Stamp 1G conta para a cidadania?",
 "<p>Sim. O ISD confirma que o Stamp 1G conta, tanto para formados quanto para cônjuges ou companheiros de quem tem Critical Skills permit e de pesquisadores. Veja <a href=\"stamp-1g.html\">Stamp 1G explicado</a>.</p>"),
("O Stamp 3 conta para a cidadania?",
 "<p>Sim. Mesmo sem poder trabalhar no Stamp 3, o ISD confirma que o tempo conta. Veja <a href=\"stamp-3.html\">Stamp 3 explicado</a>.</p>"),
("Posso solicitar para meus filhos?",
 "<p>Um menor não solicita sozinho – o pai, a mãe ou o responsável solicita por ele. Quem se naturalizou pode solicitar para o filho; o Ministro também pode conceder a cidadania a crianças de ascendência ou associação irlandesa; e crianças nascidas na Irlanda a partir de 1º de janeiro de 2005 que não eram cidadãs ao nascer podem solicitar após 1 ano de residência contínua mais 2 anos nos 8 anos anteriores. Veja <a href=\"requirements.html#minors\">solicitação para crianças</a>.</p>"),
("O que é a solicitação de dependant young adult?",
 "<p>Se você tem de 18 a 23 anos, veio legalmente para a Irlanda com a família, está no ensino secundário aqui (ou foi direto dele para o ensino superior aqui) e ainda depende dos pais, pode solicitar como dependant young adult (jovem adulto dependente). As exigências de residência de adulto continuam valendo.</p>"),
("Posso manter a cidadania brasileira?",
 "<p>A Irlanda permite a dupla cidadania. A perda ou manutenção da nacionalidade brasileira depende da lei do Brasil: confirme com o Consulado-Geral ou a Embaixada do Brasil antes de decidir.</p>"),
("Esta calculadora é oficial?",
 "<p>Não. É uma ferramenta gratuita e independente da Tavion, que segue o mesmo método de contagem da calculadora do ISD, mais as regras de ausência do último ano. A sua reckonable residence oficial é avaliada pelo ISD quando você solicita.</p>"),
]

INDEX = dict(
title="Calculadora de Cidadania Irlandesa 2026 – Quando Você Pode Solicitar", h1="Calculadora de Cidadania Irlandesa",
desc="Calculadora gratuita em português: informe seus stamps do IRP e viagens e descubra quantos dias contam e a primeira data para pedir a cidadania irlandesa.",
share="Calculadora gratuita de cidadania irlandesa em português 🇮🇪 Informe seus stamps e veja a data em que você pode solicitar:",
body="""<p class="lead">Descubra quantos dias de residência contam e a primeira data em que você pode pedir a cidadania irlandesa por naturalização. Grátis, sem cadastro, e suas datas não saem do seu celular.</p>
<ul class="facts"><li>1.826 dias em 9 anos</li><li>1 ano sem interrupção antes de solicitar</li><li>Máx. 70 dias fora nesse ano</li></ul>
<p class="updated">Regras conferidas com as orientações oficiais do ISD (o serviço de imigração da Irlanda): {CHECKED}</p>
{BANNER}

<form id="calc" class="card" novalidate>
  <fieldset>
    <legend>1. Qual é a sua rota?</legend>
    <label class="radio"><input type="radio" name="route" value="standard" checked><span>Residência – 5 anos<small>A maioria das pessoas: 1.826 dias que contam nos últimos 9 anos</small></span></label>
    <label class="radio"><input type="radio" name="route" value="spouse"><span>Casado(a) / em parceria civil com cidadão irlandês – 3 anos<small>1.096 dias nos últimos 5 anos, 3+ anos de casamento e morando juntos</small></span></label>
    <p class="muted small">É refugiado, tem passaporte europeu ou britânico, ou vai solicitar para uma criança? Veja os <a href="requirements.html">requisitos de cada rota</a>.</p>
  </fieldset>
  <fieldset>
    <legend>2. Quando você quer solicitar?</legend>
    <label for="appDate">Data da solicitação</label>
    <input type="date" id="appDate">
  </fieldset>
  <fieldset>
    <legend>3. Suas permissões de imigração (stamps do IRP)</legend>
    <p class="muted small">Adicione cada permissão, da mais antiga à mais nova, com as datas do cartão IRP (Irish Residence Permit) ou das cartas de permissão. Inclua também os stamps de estudante – mostramos quais contam.</p>
    <div id="stamps"></div>
    <button type="button" class="btn block" id="addStamp" style="margin-top:10px">+ Adicionar outra permissão</button>
    <label class="check" style="margin-top:14px"><input type="checkbox" id="assume" checked><span>Minha permissão atual será renovada sem intervalos (usado para prever datas futuras)</span></label>
  </fieldset>
  <fieldset>
    <legend>4. Tempo fora da Irlanda</legend>
    <p class="muted small">Adicione férias e viagens ao Brasil ou a outros países, principalmente nos últimos 12 meses. Os dias de viagem contam como dias na Irlanda.</p>
    <div id="trips"></div>
    <button type="button" class="btn block" id="addTrip" style="margin-top:10px">+ Adicionar uma viagem</button>
  </fieldset>
  <div class="btn-row">
    <button type="submit" class="btn primary">Calcular minha data</button>
    <button type="button" class="btn" id="clearAll">Limpar tudo</button>
  </div>
  <p class="muted small">🔒 Suas datas ficam salvas só neste aparelho, para você voltar e atualizar. Nada é enviado para nós.</p>
</form>

<div id="result" aria-live="polite"></div>

<h2>Como a calculadora funciona</h2>
<div class="card"><ol class="steps">
  <li><strong>Dias que contam (reckonable days).</strong> Contamos cada dia coberto por uma permissão que conta, nos 9 anos (ou 5, para cônjuges) até a data da solicitação. Permissões sobrepostas são contadas uma só vez, como na calculadora do ISD.</li>
  <li><strong>Ano contínuo.</strong> Suas permissões precisam cobrir o ano inteiro antes da solicitação, sem intervalos.</li>
  <li><strong>Ausências.</strong> Você pode ficar fora até 70 dias completos nesse último ano (até 100 se o ISD aceitar circunstâncias excepcionais).</li>
  <li><strong>Primeira data.</strong> Verificamos dia a dia até achar a primeira data em que as três condições são cumpridas.</li>
  <li><strong>Segunda data, só como proposta.</strong> Fazemos a mesma conta com os prazos do projeto de lei de 2026, que ainda não é lei. <a href="whats-changing.html">Veja o que pode mudar</a>.</li>
</ol></div>

<h2>Quais stamps contam?</h2>
<div class="table-wrap"><table><thead><tr><th>Stamp</th><th>Para quem é</th><th>Cidadania</th></tr></thead><tbody>{ROWS}</tbody></table></div>
<p class="muted small">Não conta o tempo como solicitante de proteção internacional ou sem permissão válida e registrada. <a href="stamps.html">Leia sobre cada stamp →</a></p>

<div class="cta"><h2>Já solicitou?</h2><p>Acompanhe há quanto tempo seu pedido está com o ISD e o que vem depois.</p><a class="btn" href="tracker.html">Abrir o acompanhamento</a></div>
""")

TRACKER = dict(
title="Acompanhar o Pedido de Cidadania Irlandesa – Prazos e Próximas Etapas", h1="Acompanhe seu pedido de cidadania",
desc="Já pediu a cidadania irlandesa? Veja há quanto tempo o pedido está com o ISD, compare com o prazo de 12 meses e saiba qual é a próxima etapa.",
share="Esperando a cidadania irlandesa? Este acompanhamento gratuito mostra há quanto tempo você espera e o que vem depois:",
# (English text in the tracker page, Portuguese text); applied in order, every one must be found
text=[
("Already applied for citizenship? Enter your dates to see how long you've been waiting, where you are in the process and what comes next.", "Já solicitou a cidadania? Informe suas datas para ver há quanto tempo está esperando, em que etapa está e o que vem depois."),
("ISD says most applications are processed within 12 months. Some take longer.", "O ISD diz que a maioria dos pedidos é processada em até 12 meses. Alguns demoram mais."),
("Date you submitted your application *", "Data em que você enviou a solicitação *"),
("Optional – add any of these when they happen:", "Opcional – adicione conforme for acontecendo:"),
("Application number / e-vetting link received", "Número do pedido / link do e-vetting recebido"),
("Extra documents requested<input", "Documentos extras solicitados<input"),
("Approval letter (pay certification fee)", "Carta de aprovação (pagar taxa de certificação)"),
("Ceremony date", "Data da cerimônia"), ("Certificate received<input", "Certificado recebido<input"),
("Show my progress", "Ver meu progresso"), (">Clear<", ">Limpar<"), ("Saved only on this device.", "Salvo só neste aparelho."),
("The stages of a citizenship application", "As etapas do pedido de cidadania"),
("<strong>Apply online and pay €175.</strong> Upload certified copies of your identity (150 points) and residence proofs (150 points per year).", "<strong>Solicite online e pague €175.</strong> Envie cópias autenticadas das provas de identidade (150 pontos) e de residência (150 pontos por ano)."),
("<strong>Application number and e-vetting link.</strong> You get an application number and a link to complete Garda e-vetting.", "<strong>Número do pedido e link do e-vetting.</strong> Você recebe um número e um link para o Garda e-vetting (verificação de antecedentes feita pela polícia irlandesa)."),
("<strong>Checks and possible requests.</strong> ISD may ask for more documents or ask you to explain information in your application.", "<strong>Análise e possíveis exigências.</strong> O ISD pode pedir mais documentos ou explicações."),
("<strong>Approval letter.</strong> ISD tells you the Minister intends to grant a certificate of naturalisation. You pay the certification fee (€950 for adults) and upload a copy of your IRP and travel document if you're from outside the EEA, Switzerland and the UK.", "<strong>Carta de aprovação.</strong> O ISD informa que o Ministro pretende conceder o certificado de naturalização. Você paga a taxa de certificação (€950 para adultos) e envia cópia do IRP e do documento de viagem, se for de fora do EEE, da Suíça e do Reino Unido."),
("<strong>Citizenship ceremony.</strong> You're invited to a ceremony to make your declaration of fidelity. It's mandatory for adults.", "<strong>Cerimônia de cidadania.</strong> Você é convidado para a cerimônia, onde faz a declaração de fidelidade. É obrigatória para adultos."),
("<strong>Certificate by post.</strong> Your certificate of naturalisation arrives in the weeks after the ceremony – then you can apply for an Irish passport.", "<strong>Certificado pelo correio.</strong> O certificado de naturalização chega nas semanas após a cerimônia – aí você pode solicitar o passaporte irlandês."),
("If your address or email changes during the process, you must tell ISD's Citizenship Division and give proof of the new address.", "Se seu endereço ou e-mail mudar durante o processo, avise a Citizenship Division do ISD e envie comprovante do novo endereço."),
('"Application submitted"', '"Solicitação enviada"'), ('"Application number & e-vetting link"', '"Número do pedido e link do e-vetting"'),
('"Extra documents requested (if any)"', '"Documentos extras solicitados (se houver)"'), ('"Approval letter – pay certification fee"', '"Carta de aprovação – pagar taxa de certificação"'),
('"Citizenship ceremony"', '"Cerimônia de cidadania"'), ('"Certificate received – apply for passport"', '"Certificado recebido – solicitar passaporte"'),
('toLocaleDateString("en-IE"', 'toLocaleDateString("pt-BR"'), ('toLocaleString("en-IE")', 'toLocaleString("pt-BR")'),
("Enter the date you submitted your application.", "Informe a data em que você enviou a solicitação."),
("Congratulations – you\\'re an Irish citizen!", "Parabéns – você é cidadão irlandês!"),
("'You\\'ve been waiting '+months.toFixed(1)+' months'", "'Você está esperando há '+months.toFixed(1).replace('.',',')+' meses'"),
("' days since you applied on '", "' dias desde a solicitação em '"),
("Compared with ISD\\'s 12-month guide", "Comparado com o prazo de 12 meses do ISD"),
("'12-month mark: <strong>'", "'Marca de 12 meses: <strong>'"), ("' days to go).'", "' dias restantes).'"),
("'You passed the 12-month mark on <strong>'", "'Você passou da marca de 12 meses em <strong>'"),
("'</strong>. Many applications take longer – you can ask ISD for an update through its Customer Service Portal.'", "'</strong>. Muitos pedidos demoram mais – você pode pedir uma atualização ao ISD pelo Customer Service Portal.'"),
("n===1?'1 month':n+' months'", "n===1?'1 mês':n+' meses'"), ("Your timeline", "Sua linha do tempo"), ("' after applying'", "' após solicitar'"),
("'Next step'", "'Próxima etapa'"), ("'Only if ISD asks'", "'Só se o ISD pedir'"), ("'Not yet'", "'Ainda não'"),
("Next: pay the certification fee (€950 adult, €200 minor or surviving spouse/civil partner, €0 refugees and stateless people) and watch for your ceremony invitation.", "Agora: pague a taxa de certificação (€950 adulto, €200 menor ou cônjuge/parceiro civil sobrevivente, €0 refugiados e apátridas) e aguarde o convite para a cerimônia."),
])

STAMPS_PAGE = dict(
title="Stamps de Imigração da Irlanda Explicados (0, 1, 1G, 2, 3, 4, 5) – Quais Contam?", h1="Stamps de imigração da Irlanda explicados",
desc="Todos os stamps da Irlanda em português: Stamp 0, 1, 1A, 1G, 1H, 2, 2A, 3, 4, 4D, 4 EU FAM, 5 e 6 – quem recebe, condições e quais contam para a cidadania.",
body="""<p class="lead">Cada stamp de imigração irlandês explicado em português simples: quem recebe, o que você pode fazer e se conta para a cidadania por naturalização.</p>
<p class="updated">Conferido com as orientações do ISD: {CHECKED}</p>
<div class="stamp-grid">{CARDS}</div>
<h2>O que não conta como reckonable residence</h2>
<div class="card"><ul><li>Tempo em Stamp 2 ou Stamp 2A (estudantes)</li><li>Tempo em Stamp 0 (não está na calculadora de residência do ISD)</li><li>Tempo como solicitante de proteção internacional (asilo) – refugiados podem solicitar 5 anos após a data em que a proteção foi concedida</li><li>Qualquer período sem permissão válida e registrada – por exemplo, demorar para renovar</li><li>Tempo em situação irregular na Irlanda</li></ul></div>
<div class="callout">Mantenha a permissão registrada e sem intervalos. O ISD avisa que falhas no registro podem tornar o pedido de cidadania inelegível.</div>
<div class="cta"><h2>Conte seus dias</h2><p>Informe seus stamps e datas para descobrir quando você pode solicitar.</p><a class="btn" href="./">Abrir a calculadora</a></div>""")

REQ = dict(
title="Requisitos da Cidadania Irlandesa 2026 – Regras, Documentos e Taxas", h1="Requisitos para a cidadania irlandesa",
desc="Requisitos da cidadania irlandesa por naturalização em português: 5 anos, cônjuges, refugiados, filhos, regra dos 70 dias, 150 pontos e taxas de €175 e €950.",
share="Tudo o que você precisa para pedir a cidadania irlandesa – regras, documentos e taxas em português:",
body="""<p class="lead">Tudo o que você precisa para pedir a cidadania irlandesa por naturalização: quem pode, regras de residência de cada rota, documentos, taxas e o que acontece depois.</p>
<p class="updated">Conferido com as orientações do ISD: {CHECKED}</p>
<div class="card"><strong>Nesta página:</strong> <a href="#residence">5 anos de residência</a> · <a href="#spouse">Cônjuge de irlandês</a> · <a href="#refugees">Refugiados</a> · <a href="#minors">Crianças</a> · <a href="#young-adults">Jovens adultos</a> · <a href="#eu">UE/Reino Unido/Suíça</a> · <a href="#conditions">Todas as condições</a> · <a href="#proofs">Documentos</a> · <a href="#fees">Taxas</a> · <a href="#apply">Como solicitar</a> · <a href="#after">Depois de solicitar</a> · <a href="#refused">Se for recusado</a></div>

<h2 id="residence">1. Adultos que moraram 5 anos na Irlanda</h2>
<ul><li>Ter <strong>18 anos ou mais</strong> e conseguir provar a identidade</li>
<li><strong>1 ano de residência contínua</strong> na Irlanda imediatamente antes de solicitar – você pode ficar fora até <strong>70 dias</strong> nesse ano, mais até <strong>30</strong> em circunstâncias excepcionais, a critério do Ministro</li>
<li>Nos <strong>8 anos antes desse ano</strong>, um total de <strong>4 anos</strong> de residência</li>
<li>Quem é de fora da UE/EEE/Suíça: <strong>1.825 ou 1.826 dias de reckonable residence</strong> (residência que conta) com base nos stamps, incluindo 365 ou 366 dias contínuos imediatamente antes de solicitar</li>
<li>Prova de residência de <strong>cada ano</strong> declarado</li>
<li>Ter a <strong>intenção de continuar morando na Irlanda</strong>, participar da <strong>cerimônia de cidadania</strong>, fazer a declaração de fidelidade e ter <strong>bom caráter</strong> (good character)</li></ul>
<div class="callout">Se você tinha permissão para morar aqui mas passou longos períodos fora, o ISD pede o máximo de detalhes na solicitação.</div>

<h2 id="spouse">2. Casado(a) ou em parceria civil com cidadão irlandês</h2>
<ul><li>Ter 18 anos ou mais e conseguir provar a identidade</li><li>Estar casado(a) ou em civil partnership com cidadão irlandês há <strong>3 anos ou mais</strong> – a relação precisa ser genuína e duradoura</li>
<li><strong>Morar com o cônjuge ou parceiro civil</strong> na data da solicitação e na data da concessão</li>
<li>Ter morado legalmente na <strong>ilha da Irlanda por 3 dos últimos 5 anos</strong> (1.095 ou 1.096 dias que contam), incluindo 1 ano contínuo imediatamente antes de solicitar – também com até 70 dias fora (+30 excepcionais)</li>
<li>Prova de residência de cada ano – mais a prova de residência do cônjuge ou parceiro civil irlandês</li><li>Uma <strong>statutory declaration</strong> (declaração juramentada) assinada diante de solicitor, Commissioner for Oaths, Peace Commissioner ou Notary Public</li>
<li>Ter a intenção de continuar morando na Irlanda, participar da cerimônia e ter bom caráter</li></ul>

<h2 id="refugees">3. Refugiados</h2>
<ul><li>Ter 18 anos ou mais e a declaração de refugiado do Ministro da Justiça</li><li>É possível solicitar <strong>5 anos após a data exata em que a proteção internacional foi concedida</strong></li>
<li>Prova de residência dos últimos cinco anos, com a permissão registrada e sem intervalos</li>
<li>Sem passaporte, é possível provar a identidade com cópia autenticada do travel document irlandês, carta que confirma o status de refugiado e um passport affidavit (com nome completo, data de nascimento, por que o passaporte não pode ser obtido e como você chegou à Irlanda)</li>
<li><strong>Sem taxa de certificação</strong> para refugiados reconhecidos e apátridas</li></ul>

<h2 id="minors">4. Solicitação para uma criança (menor de 18)</h2>
<p>Uma criança não pode solicitar sozinha – o pai, a mãe, o responsável legal ou quem age <em>in loco parentis</em> (no lugar dos pais) solicita por ela.</p>
<ul><li><strong>Filho de pai ou mãe naturalizado:</strong> o pai ou a mãe é cidadão irlandês por naturalização e a criança cumpre as condições de residência</li>
<li><strong>Ascendência ou associação irlandesa:</strong> o Ministro pode conceder a cidadania a uma criança com parentesco de sangue ou adoção com cidadão irlandês (ou com quem tem direito a ser). Decidido caso a caso</li>
<li><strong>Nascida na Irlanda a partir de 1º de janeiro de 2005</strong>, mas sem cidadania ao nascer: 1 ano de residência contínua imediatamente antes, mais 2 anos nos 8 anos anteriores. Residência na Irlanda do Norte não conta neste caso</li>
<li>Os documentos incluem passaporte e certidão de nascimento da criança e cartas originais da escola dos 3 anos anteriores</li></ul>

<h2 id="young-adults">5. Jovens adultos dependentes (18–23)</h2>
<p>Você pode solicitar como dependant young adult se cumpre as exigências de adulto e tem de 18 a 23 anos, entrou legalmente na Irlanda com a família, está no ensino secundário aqui (ou foi direto dele para o ensino superior aqui) e ainda depende financeiramente dos pais. Uma carta da escola ou faculdade pode ser uma das provas de residência.</p>

<h2 id="eu">6. Cidadãos da UE, do EEE, do Reino Unido e da Suíça</h2>
<p>Você não tem stamps de imigração, então não use a calculadora de stamps. Em vez disso, envie documentos que provem há quanto tempo mora na Irlanda. É preciso ter a nacionalidade da UE/EEE, britânica ou suíça há <strong>mais de 5 anos</strong> – caso contrário, a solicitação é como pessoa de fora da UE/EEE.</p>

<h2 id="conditions">Lista: todas as condições</h2>
<div class="table-wrap"><table><thead><tr><th>Condição</th><th>Padrão (5 anos)</th><th>Cônjuge de irlandês</th></tr></thead><tbody>
<tr><td>Idade mínima</td><td>18</td><td>18</td></tr>
<tr><td>Reckonable residence</td><td>1.825/1.826 dias em 9 anos</td><td>1.095/1.096 dias em 5 anos (ilha da Irlanda)</td></tr>
<tr><td>Ano contínuo antes de solicitar</td><td>Sim</td><td>Sim</td></tr>
<tr><td>Ausências permitidas nesse ano</td><td>70 dias (+30 excepcionais)</td><td>70 dias (+30 excepcionais)</td></tr>
<tr><td>Casamento / parceria civil</td><td>–</td><td>3+ anos, morando juntos</td></tr>
<tr><td>Prova de identidade</td><td>150 pontos</td><td>150 pontos</td></tr>
<tr><td>Prova de residência</td><td>150 pontos por ano</td><td>150 pontos por ano + provas do cônjuge</td></tr>
<tr><td>Bom caráter e Garda vetting</td><td>Sim</td><td>Sim</td></tr>
<tr><td>Intenção de continuar na Irlanda</td><td>Sim</td><td>Sim</td></tr>
<tr><td>Cerimônia de cidadania</td><td>Sim (adultos)</td><td>Sim</td></tr>
<tr><td>Prova de cidadania ou de idioma</td><td>Não existe hoje</td><td>Não existe hoje</td></tr>
</tbody></table></div>

<h2 id="proofs">Documentos: o citizenship scorecard</h2>
<p>O scorecard é a tabela de pontos que o ISD usa para avaliar seus documentos.</p>
<h3>Prova de identidade – 150 pontos (uma vez)</h3>
<p>Envie um ou mais documentos do scorecard de identidade do ISD que somem 150 pontos. Uma cópia colorida autenticada da página da foto do passaporte válido do seu país vale 150 pontos sozinha. Outros documentos incluem o cartão IRP e a carteira de motorista. Os passaportes passam por verificação antifraude e o ISD pode pedir o original.</p>
<h3>Prova de residência – 150 pontos por ano</h3>
<ul><li>Documentos <strong>Type A</strong> valem 100 pontos e <strong>Type B</strong> valem 50 – envie um de cada para cada ano declarado</li>
<li>Cada documento precisa mostrar <strong>nome, endereço residencial e data</strong></li>
<li>Exemplos: employment detail summary (no seu nome), extrato de contribuições ou pagamentos do Department of Social Protection, extratos bancários com pelo menos três meses seguidos de compras em lojas na Irlanda em cada ano, contas da casa (gás, luz, telefone, lixo, TV licence), cartas do RTB, cartas de consulta hospitalar, correspondência de Local Property Tax ou de benefícios sociais</li>
<li>Só o Child Benefit não serve como prova de residência</li><li>Médicos do HSE ou de hospitais voluntários podem usar o Medical Practitioner Employment History Summary</li>
<li>Todas as cópias precisam ser <strong>autenticadas</strong> (certified) por solicitor, Commissioner for Oaths, Peace Commissioner ou Notary Public</li></ul>
<div class="callout warn">Se não atingir 150 pontos em algum ano, inclua um affidavit (declaração juramentada) explicando o motivo. Não atingir a pontuação sem isso é um motivo comum de recusa – e a taxa não é devolvida.</div>
<p class="muted small">Scorecard completo: <a href="{ISD_PROOFS}" rel="noopener">ISD – proofs of identity and residence (em inglês)</a>.</p>

<h2 id="fees">Taxas</h2>
<div class="table-wrap"><table><thead><tr><th>Taxa</th><th>Valor</th></tr></thead><tbody>
<tr><td>Solicitação (paga online ao solicitar)</td><td><strong>€175</strong></td></tr><tr><td>Certificação – adulto</td><td><strong>€950</strong></td></tr><tr><td>Certificação – menor</td><td>€200</td></tr>
<tr><td>Certificação – viúvo(a) ou parceiro civil sobrevivente de cidadão irlandês</td><td>€200</td></tr><tr><td>Certificação – refugiado reconhecido ou apátrida</td><td>€0</td></tr>
</tbody></table></div>
<p class="muted small">A taxa de certificação só é paga depois da aprovação. Solicitações em papel pagam os €175 por bank draft (cheque bancário).</p>

<h2 id="apply">Como solicitar</h2>
<ol class="steps">
<li><strong>Confira se você cumpre os requisitos</strong> – use a <a href="./">calculadora</a> para confirmar os dias que contam e o ano contínuo.</li>
<li><strong>Junte as provas</strong> – 150 pontos de identidade e 150 pontos de residência por ano, tudo autenticado.</li>
<li><strong>Preencha a solicitação online</strong> no portal do ISD e marque a statutory declaration. Cônjuges de irlandeses incluem também a declaração juramentada própria.</li>
<li><strong>Pague a taxa de €175</strong> online – o pedido só é aceito depois do pagamento.</li>
<li><strong>Mantenha a permissão de imigração válida e registrada</strong> enquanto espera, e avise o ISD se o endereço ou e-mail mudar.</li></ol>
<p class="muted small">Formulários em papel (Form 8 para adultos, Forms 9–11 para menores) só são fornecidos a pedido, pelo Customer Service Portal do ISD, se você não puder solicitar online.</p>

<h2 id="after">O que acontece depois</h2>
<p>O ISD diz que a maioria dos pedidos é processada em até 12 meses. Você recebe um número e um link do Garda e-vetting; o ISD pode pedir mais documentos. Se aprovado, você paga a taxa de certificação, envia cópia do IRP (quem é de fora do EEE) e é convidado para a cerimônia. O certificado chega pelo correio nas semanas seguintes, e aí você pode solicitar o passaporte irlandês. <a href="tracker.html">Acompanhe seu pedido →</a></p>

<h2 id="refused">Se o pedido for recusado</h2>
<p>O Ministro da Justiça tem poder de decisão absoluto. Você é informado do motivo, mas não existe recurso – é possível solicitar de novo. Motivos comuns incluem não atingir 150 pontos sem um affidavit explicando e, em papel, formulários incompletos, páginas ou declarações faltando e cópias de má qualidade.</p>
<p class="muted small">Fonte oficial: <a href="{ISD}" rel="noopener">ISD – become an Irish citizen by naturalisation (em inglês)</a>.</p>""")

FAQ_PAGE = dict(title="Perguntas Frequentes sobre a Cidadania Irlandesa 2026", h1="Cidadania irlandesa: perguntas frequentes",
desc="Dúvidas sobre a cidadania irlandesa em português: quantos dias, quais stamps contam, regra dos 70 dias, cônjuges, refugiados, taxas, documentos e prazos.",
share="Dúvidas sobre a cidadania irlandesa respondidas em português – dias, stamps, taxas e mais:")

BANNER = ('<div class="callout warn"><strong>Projeto de lei: 8 anos em vez de 5. Ainda não é lei.</strong> As regras de hoje continuam valendo. O projeto também passaria a rota de cônjuge de 3 para 5 anos. '
          '<a href="whats-changing.html" data-track="whats_changing_click" data-label="banner_pt">Veja o que pode mudar</a></div>')

CHANGES = dict(
title="Cidadania Irlandesa: O Que Pode Mudar (5 para 8 Anos)", h1="Cidadania irlandesa: o que pode mudar",
desc="Regras atuais e propostas da cidadania irlandesa lado a lado: 8 anos em vez de 5, 2 anos contínuos, idioma e autossuficiência. Projeto de lei, ainda não é lei.",
share="Cidadania irlandesa de 5 para 8 anos: o que vale hoje e o que é só proposta, em português:",
body="""<p class="lead">O governo irlandês quer aumentar o tempo de residência para a cidadania de 5 para 8 anos. É um projeto de lei: <strong>ainda não é lei, e as regras de hoje continuam valendo.</strong></p>
<p class="updated">Etapa conferida em {LAST}</p>
<div class="card"><h2 style="margin-top:0">Em que etapa está</h2><p>{STAGE}</p><p style="margin-bottom:0"><strong>O que falta:</strong> {NEXT}</p></div>

<h2>Regras atuais e propostas</h2>
<div class="table-wrap compare"><table><thead><tr><th></th><th>Hoje (lei)</th><th>Proposta (não é lei)</th></tr></thead><tbody>
<tr><td><strong>Rota padrão</strong></td><td>5 anos: 1 ano contínuo + 4 anos nos 8 anteriores</td><td>8 anos: 2 anos contínuos + 6 anos nos 10 anteriores</td></tr>
<tr><td><strong>Cônjuge ou parceiro civil de irlandês</strong></td><td>3 anos de casamento e 3 de residência: 1 ano contínuo + 2 nos 4 anteriores, na ilha da Irlanda</td><td>5 anos de casamento e 5 de residência: 2 anos contínuos + 3 nos 5 anteriores, na ilha da Irlanda</td></tr>
<tr><td><strong>Dias fora</strong></td><td>70 dias no ano contínuo, +30 em circunstâncias excepcionais</td><td>O projeto não muda esses números, mas passa a aplicá-los ao período de 2 anos</td></tr>
<tr><td><strong>Idioma</strong></td><td>Sem exigência</td><td>Proficiência adequada em irlandês ou inglês. Pode haver regras próprias para quem usa língua de sinais</td></tr>
<tr><td><strong>Conhecimentos cívicos</strong></td><td>Sem exigência</td><td>Conhecer o Estado, as instituições, os valores democráticos e os direitos e deveres do cidadão</td></tr>
<tr><td><strong>Autossuficiência</strong> (rota padrão)</td><td>Não está na lista de condições da lei</td><td>Recursos suficientes para não ser um peso excessivo para a assistência social</td></tr>
<tr><td><strong>Dívidas e multas</strong> (rota padrão)</td><td>Não está na lista de condições da lei</td><td>Sem dívida com um Ministro do governo e sem multas judiciais em aberto</td></tr>
<tr><td><strong>Histórico de imigração</strong></td><td>Não está na lista de condições da lei</td><td>Precisa ser satisfatório</td></tr>
</tbody></table></div>
<div class="cta"><h2>Veja suas duas datas</h2><p>A calculadora mostra a primeira data pelas regras de hoje e, separada, a data se o projeto passar como publicado.</p><a class="btn" href="./">Abrir a calculadora</a></div>

<h2>Quando as novas regras começariam</h2>
<p>Pelo texto publicado (seção 11), os novos prazos de residência valeriam <strong>assim que o projeto virasse lei</strong>. As exigências de idioma, conhecimentos cívicos, autossuficiência e dívidas só começariam em datas definidas depois pelo Ministro. Nenhuma data foi publicada.</p>

<h2>Já solicitei. O que acontece?</h2>
<p>O Ministro Jim O'Callaghan disse no Dáil, em 16 de dezembro de 2026, que os pedidos de quem já tiver solicitado quando a lei entrar em vigor serão analisados pelo sistema antigo, com a regra dos 5 anos. <strong>Isso foi uma declaração: o texto publicado do projeto não traz essa garantia.</strong></p>

<h2>Benefícios sociais e moradia</h2>
<p>Na rota padrão, o Ministro poderia considerar se você recebe, ou recebeu nos 2 anos antes de solicitar, certos benefícios sociais ou apoios de moradia, e se atinge uma renda mínima. Para apoios que já terminaram, também se olharia se duraram no máximo 6 meses. <strong>A lista de benefícios e o valor da renda ainda não foram publicados.</strong> O Ministro poderia dispensar essa condição em casos específicos.</p>

<h2>Permissões que não contariam</h2>
<p>O projeto diz que não contam a proteção temporária (Temporary Protection), certos períodos ligados a pedidos de EU Treaty Rights recusados ou fraudulentos, e outras permissões temporárias que o Ministro venha a listar. O Stamp 2 já não conta hoje.</p>

<h2>O que ainda não se sabe</h2>
<ul><li>Se haverá transição para quem já mora aqui mas ainda não solicitou. Os Ministros disseram que vão refletir sobre isso</li><li>Como ficam os refugiados: o projeto não traz um prazo de residência próprio para eles</li>
<li>Como serão as provas de idioma e de conhecimentos cívicos, e quem ficará isento</li><li>Quais benefícios sociais e apoios de moradia seriam considerados</li><li>Como o ISD aplicaria na prática o limite de 70 dias a dois anos</li><li>Quando, ou se, o projeto será aprovado, e com quais mudanças</li></ul>

<h2>O que fazer agora</h2>
<ul><li>Use as regras de hoje para ver se você cumpre os <a href="requirements.html">requisitos</a>.</li><li>Mantenha sua permissão renovada e sem intervalos. Isso conta nos dois conjuntos de regras.</li>
<li>Guarde provas de residência de todos os anos e anote suas viagens.</li><li>Para decidir sobre o seu caso, consulte o ISD ou um immigration solicitor (advogado de imigração).</li></ul>

<h2>Fontes oficiais (em inglês)</h2>{SOURCES}
<p class="muted small">A Tavion é independente, sem ligação com o Department of Justice ou o ISD. Informação geral, não é aconselhamento jurídico. Detalhes do debate: <a href="../update-citizenship-bill-2026-eight-year-residence.html" hreflang="en">atualização sobre o projeto (em inglês)</a>.</p>""")
