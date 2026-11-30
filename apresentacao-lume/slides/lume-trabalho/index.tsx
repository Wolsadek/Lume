import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import architecture from './assets/arquitetura.svg';
import dashboard from './assets/dashboard-grafana.png';
import catalog from './assets/catalogo-lume.png';

export const design: DesignSystem = {
  palette: { bg: '#332640', text: '#fbf6ee', accent: '#ffd76a' },
  fonts: {
    display: 'Georgia, "Times New Roman", serif',
    body: 'Inter, ui-sans-serif, system-ui, sans-serif',
  },
  typeScale: { hero: 156, body: 34 },
  radius: 20,
};

const coral = '#ff9f91';
const lavender = '#e5d7f0';
const muted = '#cabdcc';
const dark = '#332640';
const line = 'rgba(251,246,238,.22)';
const fill = { width: '100%', height: '100%', background: 'var(--osd-bg)', color: 'var(--osd-text)', fontFamily: 'var(--osd-font-body)', position: 'relative' as const, overflow: 'hidden' };
const title = { margin: 0, fontFamily: 'var(--osd-font-display)', fontWeight: 700, letterSpacing: '-.055em', lineHeight: 1.02 };

export const transition: SlideTransition = {
  duration: 260,
  exit: { duration: 260, keyframes: [{ opacity: 1 }, { opacity: 1 }] },
  enter: { duration: 260, easing: 'cubic-bezier(0, 0, .2, 1)', keyframes: [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }] },
};

const Shell = ({ section, children }: { section: string; children: React.ReactNode }) => <main style={{ ...fill, padding: '100px 128px' }}><div style={{ fontSize: 22, letterSpacing: '.16em', color: 'var(--osd-accent)', fontWeight: 800 }}>{section.toUpperCase()}</div>{children}<div style={{ position: 'absolute', right: 128, bottom: 72, color: muted, fontSize: 22 }}>LUME ✳</div></main>;
const Point = ({ children }: { children: React.ReactNode }) => <p style={{ fontSize: 38, lineHeight: 1.34, margin: '0 0 24px', paddingLeft: 34, borderLeft: `4px solid ${coral}`, maxWidth: 1430 }}>{children}</p>;
const Big = ({ children, color = 'var(--osd-text)' }: { children: React.ReactNode; color?: string }) => <h2 style={{ ...title, fontSize: 102, color, marginTop: 48 }}>{children}</h2>;

const Cover: Page = () => <main style={{ ...fill, padding: '86px 136px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}><div style={{ color: 'var(--osd-accent)', fontWeight: 800, letterSpacing: '.18em', fontSize: 26 }}>ARQUITETURA DE MICROSSERVIÇOS</div><div><div style={{ fontSize: 48, color: coral, marginBottom: 28 }}>✳ lume.</div><h1 style={{ ...title, fontSize: 142, lineHeight: .96, maxWidth: 1380 }}>A próxima oportunidade não devia depender de sorte.</h1><p style={{ fontSize: 36, color: lavender, maxWidth: 1040, lineHeight: 1.35, marginTop: 34 }}>Um radar de oportunidades para estudantes, com coleta assíncrona, dados persistentes e observabilidade.</p></div><div style={{ color: muted, fontSize: 28 }}>Apresentação acadêmica · 2026</div></main>;

const Problem: Page = () => <Shell section="01 · O problema"><Big>Onde estão as oportunidades que mudam uma trajetória?</Big><p style={{ fontSize: 44, lineHeight: 1.38, color: lavender, maxWidth: 1380, marginTop: 52 }}>Elas estão espalhadas entre sites, comunidades e processos diferentes. Quem não acompanha tudo pode simplesmente não encontrar a chance certa a tempo.</p><div style={{ position: 'absolute', left: 128, bottom: 130, fontSize: 34, color: coral }}>Bolsa · Hackathon · Programa · Vaga</div></Shell>;

const Solution: Page = () => <Shell section="02 · A proposta"><Big>O Lume transforma procura dispersa em descoberta.</Big><div style={{ marginTop: 68 }}><Point>Reúne oportunidades de fontes selecionadas em um catálogo com origem e data de consulta.</Point><Point>Processa coletas em segundo plano para que a interface continue simples para quem explora.</Point><Point>Deixa claro o que a fonte informou e o que ainda precisa de confirmação.</Point></div></Shell>;

const Layers: Page = () => <Shell section="03 · Três camadas"><Big>Uma aplicação, três responsabilidades.</Big><p style={{ fontSize: 32, color: coral, marginTop: 32 }}>Explorar catálogo → conhecer a fonte → acompanhar próximos passos</p><div style={{ marginTop: 54, display: 'flex', gap: 28 }}><div style={{ width: 450, borderTop: `5px solid ${coral}`, paddingTop: 26 }}><b style={{ fontSize: 38 }}>Frontend</b><p style={{ fontSize: 30, color: lavender }}>Next.js e React para explorar oportunidades e acompanhar a jornada.</p></div><div style={{ width: 450, borderTop: '5px solid var(--osd-accent)', paddingTop: 26 }}><b style={{ fontSize: 38 }}>Backend</b><p style={{ fontSize: 30, color: lavender }}>APIs, regras de coleta, autenticação, recomendações e métricas.</p></div><div style={{ width: 450, borderTop: `5px solid ${lavender}`, paddingTop: 26 }}><b style={{ fontSize: 38 }}>Dados</b><p style={{ fontSize: 30, color: lavender }}>PostgreSQL persiste catálogo, execuções, contas e histórico.</p></div></div></Shell>;

const Architecture: Page = () => <Shell section="05 · Arquitetura"><Big>Do clique até o catálogo.</Big><div style={{ width: 1330, height: 520, marginTop: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 18, background: '#fbf9f4' }}><img src={architecture} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /></div><p style={{ marginTop: 18, fontSize: 27, color: muted }}>Web é dona do catálogo. Worker é dono da coleta. Redis conecta os dois sem bloquear a interface.</p></Shell>;

const DataFlow: Page = () => <Shell section="06 · Fluxo técnico"><Big>Uma coleta vira uma execução rastreável.</Big><div style={{ marginTop: 58, fontSize: 36, lineHeight: 1.55, color: lavender }}><div><b style={{ color: coral }}>1.</b> A API cria uma execução no PostgreSQL com estado <code>queued</code>.</div><div><b style={{ color: 'var(--osd-accent)' }}>2.</b> BullMQ publica o job no Redis com tentativas e backoff.</div><div><b style={{ color: coral }}>3.</b> O worker consulta a fonte e envia o resultado à API interna autenticada.</div><div><b style={{ color: 'var(--osd-accent)' }}>4.</b> A API atualiza o catálogo e fecha a execução em transação.</div></div></Shell>;

const Messaging: Page = () => <Shell section="07 · Mensageria"><Big>A fila protege a experiência e o catálogo.</Big><p style={{ marginTop: 52, fontSize: 44, lineHeight: 1.36, maxWidth: 1340, color: lavender }}>Uma fonte externa pode demorar ou falhar. A pessoa recebe a confirmação da solicitação e o worker processa depois.</p><p style={{ fontSize: 34, color: coral, marginTop: 70 }}>Redis + BullMQ atendem ao requisito de mensageria.</p></Shell>;

const Reliability: Page = () => <Shell section="08 · Persistência"><Big>Repetir uma coleta não deve duplicar o catálogo.</Big><div style={{ marginTop: 64 }}><Point>Chave única por <code>source + source_id</code> atualiza o mesmo registro quando a fonte se repete.</Point><Point>Falhas em uma fonte não apagam oportunidades já salvas.</Point><Point>O worker pode parar e voltar sem perder a tarefa que aguarda na fila persistente.</Point></div></Shell>;

const Observability: Page = () => <Shell section="09 · Observabilidade"><Big>Não basta processar. Precisamos enxergar o estado.</Big><div style={{ display: 'flex', gap: 54, marginTop: 40, alignItems: 'center' }}><div style={{ width: 670, height: 390, overflow: 'hidden', borderRadius: 16, background: '#161b20' }}><img src={dashboard} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div><div style={{ fontSize: 31, lineHeight: 1.5, color: lavender }}>Prometheus coleta métricas da API a cada 5 segundos.<br /><br />Grafana mostra fila, execuções e itens no catálogo.<br /><br />Logs JSON do worker carregam o ID da execução.</div></div></Shell>;

const Infra: Page = () => <Shell section="10 · Infraestrutura"><Big>O ambiente também é código.</Big><div style={{ display: 'flex', gap: 50, marginTop: 52, alignItems: 'center' }}><div style={{ width: 590, height: 390, overflow: 'hidden', borderRadius: 18, background: '#fbf9f4' }}><img src={catalog} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div><div style={{ fontSize: 34, color: lavender, lineHeight: 1.45 }}>Docker Compose sobe web, worker, PostgreSQL, Redis, Prometheus e Grafana.<br /><br />Terraform descreve VCN, sub-rede, regras 80/443/22 e VM na Oracle.</div></div></Shell>;

const Scale: Page = () => <Shell section="10 · Evolução"><Big>O protótipo cabe em uma máquina. O plano de escala não.</Big><div style={{ marginTop: 64 }}><Point>Web e worker podem ganhar réplicas sem estado atrás de um balanceador.</Point><Point>PostgreSQL e Redis precisariam de failover, backups externos e testes de recuperação.</Point><Point>Métricas e alertas acompanham fila, erros e capacidade.</Point></div><p style={{ fontSize: 28, color: muted, marginTop: 42 }}>Hoje demonstramos o protótipo local; alta disponibilidade é proposta técnica, não promessa implementada.</p></Shell>;

const Demo: Page = () => <Shell section="11 · Demonstração"><Big>Vamos provar o fluxo ao vivo.</Big><div style={{ marginTop: 70, color: lavender, fontSize: 38, lineHeight: 1.55 }}>1. Parar o worker<br />2. Solicitar a coleta de demonstração<br />3. Ver a tarefa aguardando no Grafana<br />4. Religar o worker<br />5. Ver os itens aparecerem no catálogo</div><p style={{ fontSize: 30, color: coral, marginTop: 50 }}>Se a demo falhar, o vídeo de reserva segue exatamente este roteiro.</p></Shell>;

const Closing: Page = () => <main style={{ ...fill, padding: '118px 136px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}><div style={{ color: 'var(--osd-accent)', fontWeight: 800, letterSpacing: '.16em', fontSize: 24 }}>LUME ✳</div><h2 style={{ ...title, fontSize: 160, marginTop: 36, maxWidth: 1450 }}>Descobrir a próxima oportunidade pode ser mais simples.</h2><p style={{ fontSize: 44, color: coral, marginTop: 44 }}>E a infraestrutura também precisa mostrar que funciona.</p><p style={{ fontSize: 32, color: muted, marginTop: 86 }}>Obrigado. Vamos para a demonstração.</p></main>;

export const meta: SlideMeta = { title: 'Lume — apresentação acadêmica', createdAt: '2026-11-24T20:43:36.840Z' };
export const notes: (string | undefined)[] = [
  `Lorenzo Concato. Abertura: “Quem aqui já descobriu uma oportunidade boa tarde demais?” Pausa. O Lume nasceu desse problema. A pessoa não deixa de tentar por falta de interesse; ela perde chances porque a informação está fragmentada. Hoje mostramos a ideia do produto, o que já funciona e a arquitetura que permite ele crescer.`,
  `Lorenzo Concato. Uma oportunidade pode estar em uma página de empresa, em uma comunidade, em um programa acadêmico ou em uma plataforma de vagas. Cada fonte usa um formato e atualiza em ritmos diferentes. A consequência é prática: quem não acompanha tudo pode perder prazo ou não conhecer uma chance compatível.`,
  `Lorenzo Concato. Nossa resposta é um radar. O catálogo mostra a oportunidade, a fonte original e quando ela foi verificada. O Lume não inventa elegibilidade nem diz que uma vaga está aberta para todo mundo. Ele organiza a descoberta e manda a pessoa para a fonte oficial. O agente de pesquisa conversacional é a próxima etapa e ainda está em desenvolvimento.`,
  `Lorenzo. Aqui estão as três camadas exigidas. Frontend é a tela que a pessoa usa, feita com Next.js e React. Backend são as APIs que recebem pedidos, guardam dados e coordenam a coleta. Banco é o PostgreSQL, que preserva os dados mesmo se a aplicação reiniciar. Além dessas três camadas, temos serviços especializados que fazem o sistema trabalhar em segundo plano.`,
  `Lorenzo. Este é o desenho completo. A Web reúne interface e API. PostgreSQL guarda oportunidades, execuções e dados de conta. Redis é uma memória rápida usada aqui como base da fila. BullMQ é a biblioteca que transforma Redis numa fila confiável de trabalhos. O worker é outro processo: ele não atende a tela, ele pega tarefas e consulta fontes. Prometheus coleta números do sistema e Grafana transforma esses números em gráficos.`,
  `Lorenzo. Vamos seguir uma coleta real. Primeiro a pessoa pede uma atualização. A API cria uma execução com status queued no PostgreSQL. Depois ela publica um job no Redis. O worker consome o job quando estiver disponível, consulta a fonte e envia o resultado para uma rota interna autenticada. A API grava os itens e marca a execução como concluída. Assim temos um histórico para cada coleta.`,
  `Eduardo. Por que usar fila? Sem ela, a tela teria que esperar uma fonte externa responder. Se ela demorasse ou caísse, a experiência inteira falharia. Com Redis e BullMQ, a API responde rápido e o worker trabalha separado. Configuramos tentativas e espera progressiva entre elas, chamada backoff. Isso atende o requisito de mensageria e torna o fluxo mais resiliente.`,
  `Eduardo. Em mensageria, uma tarefa pode ser entregue mais de uma vez. Então precisamos evitar duplicata. Cada item tem a combinação source e source_id. Quando o mesmo item volta da mesma fonte, o banco atualiza o registro existente. Se uma fonte falha, não apagamos dados antigos. E se o worker estiver parado, o job espera no Redis até ele voltar.`,
  `Eduardo. Observabilidade responde uma pergunta simples: o sistema está funcionando agora? Prometheus acessa o endpoint de métricas a cada cinco segundos. Ele lê quantas tarefas aguardam, quantas execuções terminaram e o tamanho do catálogo. Grafana consulta o Prometheus e mostra este painel. Além dos gráficos, o worker produz logs estruturados de início, término e erro, com o identificador da execução.`,
  `Lorenzo Concato. Docker Compose é como o manual executável do ambiente local. Com um comando, sobe containers separados para web, worker, banco, Redis, Prometheus e Grafana. Terraform tem outro papel: ele descreve a infraestrutura da nuvem, como rede, sub-rede, regras de porta e VM na Oracle. Ou seja, Compose executa a aplicação; Terraform prepara a máquina onde ela pode rodar.`,
  `Lorenzo. Precisamos ser honestos sobre alta disponibilidade. Hoje demonstramos um protótipo em uma máquina, então não dizemos que já existe HA. Nosso plano é replicar web e worker atrás de um balanceador e usar banco e Redis com failover, backups externos e testes de recuperação. O valor deste desenho é já separar os componentes para permitir essa evolução.`,
  `Eduardo. Agora a demonstração. Vamos parar somente o worker. Em seguida, pedimos uma coleta de demonstração. A API registra a execução e o Grafana mostra uma tarefa waiting. Quando religamos o worker, ele consome a tarefa, envia o resultado e os itens aparecem no catálogo. Em poucos passos mostramos fila, processamento assíncrono, persistência e monitoramento.`,
  `Lorenzo Concato. Fechamento: o Lume começa simples para quem usa, mas foi desenhado para não esconder a complexidade do sistema. Já temos catálogo, fila, worker, banco e monitoramento funcionando. A próxima evolução é o agente de pesquisa, que vai ajudar a pessoa a investigar melhor as oportunidades encontradas. Obrigado, e agora abrimos para perguntas.`
];
export default [Cover, Problem, Solution, Layers, Architecture, DataFlow, Messaging, Reliability, Observability, Infra, Scale, Demo, Closing] satisfies Page[];
