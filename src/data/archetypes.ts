import type { ArchetypeDefinition, ArchetypeId } from '../types/laudo';

export const ARCHETYPES: Record<ArchetypeId, ArchetypeDefinition> = {
  'masoquista-gourmet': {
    id: 'masoquista-gourmet',
    name: 'O Masoquista Gourmet',
    cidCode: 'CID-G 66.6 — Sofrimento Voluntário de Alto Padrão',
    stamp: 'CASO CRÔNICO',
    tagline: 'Você não tem hobbies. Tem provações.',
    coreRoast:
      'Você não joga para se divertir; você precisa transformar entretenimento em penitência medieval para justificar sua falta de conquistas na vida real. Acredita firmemente que um jogo só presta quando exige três guias abertos e algum trauma neurológico na barra de estamina.',
    secondaryBridge:
      'Como agravante, carrega um quadro secundário de {SECONDARY} — isto é, consegue sofrer em dobro sem sequer cobrar adicional de insalubridade.',
    prescription:
      'Jogar Kirby em dificuldade padrão sem consultar nenhuma wiki, build ou vídeo de "10 erros que você cometeu no tutorial".',
  },
  'depressivo-orquestrado': {
    id: 'depressivo-orquestrado',
    name: 'O Depressivo Orquestrado',
    cidCode: 'CID-G 42.0 — Melancolia Sinfônica em Turnos',
    stamp: 'ALTO RISCO EMOCIONAL',
    tagline: 'Oitenta horas de choro com coral em latim.',
    coreRoast:
      'Você precisa de 80 horas de sofrimento existencial, diálogos melodramáticos e uma trilha sonora orquestrada japonesa para processar sentimentos que uma conversa honesta de cinco minutos resolveria. Já chorou por personagem poligonal enquanto ignorava mensagens reais no WhatsApp.',
    secondaryBridge:
      'Seu prontuário ainda registra sintomas de {SECONDARY}, provando que você consegue transformar até mecânicas paralelas em gatilho emocional.',
    prescription:
      'Terapia presencial com ser humano não-dublado e proibição de ouvir trilhas sonoras tristes na chuva por 14 dias.',
  },
  'insalubre-social': {
    id: 'insalubre-social',
    name: 'O Insalubre Social',
    cidCode: 'CID-G 99.1 — Toxicidade Recreativa em Fila Ranqueada',
    stamp: 'ISOLAMENTO PREVENTIVO',
    tagline: 'Você chama discussão com adolescente de "lazer".',
    coreRoast:
      'Você passa suas preciosas horas livres tomando esporro de desconhecidos, culpando o time inteiro pelo próprio posicionamento e chamando isso de passatempo. O setor de RH deveria estudar seu histórico de chat como caso de risco psicossocial.',
    secondaryBridge:
      'Somado ao traço de {SECONDARY}, seu quadro explica por que você trata até momentos de descanso como disputa de ego.',
    prescription:
      'Desativar o chat de voz, sair da fila ranqueada e conversar com alguém fora do Discord sem usar a expressão "diff".',
  },
  'assinante-de-boleto': {
    id: 'assinante-de-boleto',
    name: 'O Assinante de Boleto',
    cidCode: 'CID-G 19.9 — Fidelidade Compulsória a Atualização de Elenco',
    stamp: 'INAPTO PARA CRITICAR',
    tagline: 'Você é o modelo de negócios da indústria.',
    coreRoast:
      'Você compra rigorosamente o mesmo jogo todo santo ano a preço cheio, cai no mesmo golpe de microtransação e ainda tem a audácia de dizer na roda de amigos que "a indústria perdeu a criatividade". Os acionistas agradecem sua contribuição mensal.',
    secondaryBridge:
      'Com traços paralelos de {SECONDARY}, você oscila entre pagar caro pelo mesmo pacote e justificar o gasto como "investimento em diversão".',
    prescription:
      'Ficar um ciclo anual inteiro sem comprar lançamento numerado e olhar o extrato bancário antes de abrir qualquer loja digital.',
  },
  'clt-voluntario': {
    id: 'clt-voluntario',
    name: 'O CLT Voluntário',
    cidCode: 'CID-G 08.5 — Jornada Dupla Sem FGTS',
    stamp: 'EXPLORAÇÃO CONSENTIDA',
    tagline: 'Bate o ponto no trabalho real para ir regar nabo virtual.',
    coreRoast:
      'Você chega exausto do trabalho real, abre o videogame e imediatamente começa a pagar dívida de guaxinim, gerenciar estoque em planilha mental, organizar linha de produção e limpar casa fictícia. Seu conceito de relaxamento é uma segunda carteira assinada sem décimo terceiro.',
    secondaryBridge:
      'A presença secundária de {SECONDARY} revela que até seu escapismo precisa de metas, prazos e otimização obsessiva.',
    prescription:
      'Largar o jogo de fazendinha às 22h, lavar a louça de verdade e aceitar que seu quarto real também merece decoração.',
  },
  'procrastinador-medieval': {
    id: 'procrastinador-medieval',
    name: 'O Procrastinador Medieval',
    cidCode: 'CID-G 30.4 — Alergia Crônica à Missão Principal',
    stamp: 'PROGNÓSTICO INDEFINIDO',
    tagline: 'Trezentas horas no mapa e zero ideia de quem é o vilão.',
    coreRoast:
      'Você tem centenas de horas registradas, 47 missões secundárias de entregar queijo abertas, sabe a história de cada taberna e ainda não avançou no segundo ato da campanha principal. Se o mundo acabar enquanto você caça colecionável, você morre feliz no mapa.',
    secondaryBridge:
      'Seu perfil secundário de {SECONDARY} agrava a dispersão: cada distração no mapa vira uma nova obsessão paralela.',
    prescription:
      'Desligar todos os marcadores do minimapa, ir direto ao objetivo principal e aceitar que aquele baú atrás da cachoeira pode ficar fechado.',
  },
  'viuvo-da-industria': {
    id: 'viuvo-da-industria',
    name: 'O Viúvo da Indústria',
    cidCode: 'CID-G 19.4 — Saudosismo Terminal de Tubo CRT',
    stamp: 'PRESO EM 1997',
    tagline: 'Tudo era melhor antes, exceto sua lombar.',
    coreRoast:
      'Para você, os videogames atingiram o auge antes da invenção do controle analógico e tudo depois disso é "filme interativo sem alma". Curiosamente, tudo o que era melhor antigamente coincide com a época em que sua coluna não estalava ao levantar da cadeira.',
    secondaryBridge:
      'Com um pé em {SECONDARY}, você oscila entre o culto ao passado e raros lapsos de modernidade que prefere não admitir em público.',
    prescription:
      'Experimentar um jogo lançado nesta década sem começar nenhuma frase com "na minha época" ou "hoje em dia só tem patch".',
  },
  'sommelier-de-pixels': {
    id: 'sommelier-de-pixels',
    name: 'O Sommelier de Pixels',
    cidCode: 'CID-G 77.2 — Pedantismo Crítico de Escopo Independente',
    stamp: 'INAPTO PARA OPINAR',
    tagline: 'Você não recomenda jogos. Dá palestras.',
    coreRoast:
      'Você não consegue apenas dizer que gostou de um jogo; precisa dar uma palestra não solicitada de vinte minutos explicando como uma metáfora sobre luto em pixel art "desafia os paradigmas da indústria AAA". Já usou a expressão "design narrativo" num churrasco.',
    secondaryBridge:
      'Misturado a traços de {SECONDARY}, seu discurso ganha ares ainda mais esnobes sobre o que merece ou não ser chamado de arte.',
    prescription:
      'Jogar um blockbuster genérico de explosões sem fazer análise semiótica da interface nem publicar thread no X.',
  },
  'ansioso-recreativo': {
    id: 'ansioso-recreativo',
    name: 'O Ansioso Recreativo',
    cidCode: 'CID-G 51.8 — Adrenalina Traumática por Escolha Própria',
    stamp: 'TAQUICARDIA LÚDICA',
    tagline: 'Paga caro para sentir falta de ar no escuro.',
    coreRoast:
      'Enquanto pessoas comuns procuram descanso no fim de semana, você apaga todas as luzes, coloca fone no máximo e vai contar munição em corredor mofado para testar o limite do próprio sistema nervoso. Chama pânico generalizado de "imersão atmosférica".',
    secondaryBridge:
      'O traço secundário de {SECONDARY} confirma que você também gosta de transformar pressão psicológica em rotina de conforto.',
    prescription:
      'Acender a luz do quarto, beber um copo de água e jogar algo com cores saturadas antes de dormir.',
  },
  'ditador-de-apartamento': {
    id: 'ditador-de-apartamento',
    name: 'O Ditador de Apartamento',
    cidCode: 'CID-G 88.0 — Megalomania Doméstica por Turnos',
    stamp: 'RISCO GEOPOLÍTICO',
    tagline: '"Só mais um turno" às quatro da manhã de terça.',
    coreRoast:
      'Você se convence de que está exercitando raciocínio estratégico elevado, mas na prática está cometendo crimes de guerra contra vizinhos virtuais ou trancando bonecos numa piscina sem escada porque "atrapalharam a logística". Perdeu a noção do horário solar em 2014.',
    secondaryBridge:
      'Em combinação com {SECONDARY}, sua necessidade de controle absoluto transborda até para escolhas que deveriam ser espontâneas.',
    prescription:
      'Definir alarme real no celular, fechar a aba de árvore tecnológica e lembrar que seu prefeito local não aceita palpites seus.',
  },
  'piloto-de-sofa': {
    id: 'piloto-de-sofa',
    name: 'O Piloto de Sofá',
    cidCode: 'CID-G 24.7 — Velocidade Virtual sem CNH Emocional',
    stamp: 'EXCESSO DE ROTAÇÃO',
    tagline: 'Sabe todas as curvas de Spa, mas raspa a roda no shopping.',
    coreRoast:
      'Você ajusta cambagem, discute física de pneu na chuva e memoriza atalhos de pista com precisão cirúrgica, mas continua achando que jogo bom é aquele com barra de nitro e trilha de rock dos anos 2000. Tem opinião forte demais sobre direção assistida.',
    secondaryBridge:
      'Seu perfil secundário de {SECONDARY} mostra que você trata cada hobby como campeonato oficial com pódio imaginário.',
    prescription:
      'Respeitar o limite de 40 km/h da vida real e aceitar que o controle não precisa vibrar a cada lombada.',
  },
  'turista-de-tutorial': {
    id: 'turista-de-tutorial',
    name: 'O Turista de Tutorial',
    cidCode: 'CID-G 00.1 — Exposição Superficial com Alta Opinião',
    stamp: 'LAUDO INCONCLUSIVO',
    tagline: 'Três horas de catálogo, trinta opiniões categóricas.',
    coreRoast:
      'Seu histórico indica passagem meteórica pelos menus iniciais, abandono precoce após o primeiro chefe ou consumo compulsivo de vídeos de review no YouTube no lugar de jogar de fato. Tem postura de especialista para quem raramente vê os créditos subirem.',
    secondaryBridge:
      'Mesmo com exposição tímida, já exibe sinais claros de {SECONDARY}, sugerindo que o problema não é falta de tempo — é falta de foco.',
    prescription:
      'Escolher um único jogo curto da sua biblioteca, silenciar podcasts de opinião e chegar pelo menos até a tela de créditos.',
  },
};
