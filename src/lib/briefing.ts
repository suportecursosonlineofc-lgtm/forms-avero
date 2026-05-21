export type Field =
  | { type: "text"; name: string; label: string; placeholder?: string; hint?: string }
  | { type: "textarea"; name: string; label: string; placeholder?: string; hint?: string; rows?: number }
  | { type: "radio"; name: string; label: string; options: string[]; hint?: string }
  | { type: "checkbox"; name: string; label: string; options: string[]; hint?: string };

export type Track = "site" | "captacao";

export type Section = {
  id: string;
  number: string;
  title: string;
  kicker: string;
  intro?: string;
  tracks: Track[];
  fields: Field[];
};

export const sections: Section[] = [
  {
    id: "voce",
    number: "01",
    kicker: "Por onde começamos",
    title: "Sobre você",
    tracks: ["site", "captacao"],
    fields: [
      { type: "text", name: "nome", label: "Como podemos te chamar?", placeholder: "Seu nome" },
      { type: "text", name: "marca", label: "Nome da sua marca", placeholder: "Empresa ou projeto" },
      {
        type: "radio",
        name: "segmento",
        label: "Em qual área você atua?",
        options: [
          "Moda e beleza",
          "Saúde e bem-estar",
          "Alimentação",
          "Educação",
          "Serviços profissionais",
          "Tecnologia",
          "Imóveis",
          "Outro",
        ],
      },
      {
        type: "radio",
        name: "tempoMarca",
        label: "Há quanto tempo sua marca existe?",
        options: ["Começando agora", "Menos de 1 ano", "1 a 3 anos", "Mais de 3 anos"],
      },
      {
        type: "radio",
        name: "identidade",
        label: "Você já tem identidade visual?",
        options: ["Sim, completa", "Só logo", "Ainda não"],
      },
    ],
  },
  {
    id: "publico",
    number: "02",
    kicker: "Pra quem é tudo isso",
    title: "Seu público",
    tracks: ["site", "captacao"],
    fields: [
      {
        type: "checkbox",
        name: "publicoIdade",
        label: "Faixa etária do seu cliente ideal",
        options: ["18-24", "25-34", "35-44", "45-54", "55+"],
      },
      {
        type: "radio",
        name: "publicoGenero",
        label: "Gênero predominante",
        options: ["Mulheres", "Homens", "Ambos", "Não se aplica"],
      },
      {
        type: "checkbox",
        name: "publicoDores",
        label: "Quais dores seu cliente sente hoje?",
        options: [
          "Falta de tempo",
          "Falta de dinheiro",
          "Falta de confiança",
          "Falta de informação",
          "Insatisfação com resultados",
          "Não encontra quem confiar",
        ],
      },
    ],
  },
  {
    id: "site-objetivo",
    number: "03",
    kicker: "O que o site precisa fazer",
    title: "Objetivo do site",
    tracks: ["site"],
    fields: [
      {
        type: "radio",
        name: "objetivoSite",
        label: "Qual o objetivo principal do site?",
        options: [
          "Vender produtos ou serviços",
          "Captar contatos (leads)",
          "Apresentar a marca",
          "Agendamentos",
        ],
      },
      {
        type: "checkbox",
        name: "paginas",
        label: "Quais páginas o site precisa?",
        options: [
          "Home",
          "Sobre",
          "Serviços",
          "Portfólio",
          "Loja",
          "Blog",
          "Contato",
          "Agendamento",
        ],
      },
      {
        type: "radio",
        name: "textos",
        label: "Você já tem os textos do site?",
        options: ["Sim, prontos", "Tenho rascunhos", "Preciso de ajuda", "Ainda não"],
      },
      {
        type: "radio",
        name: "canalContato",
        label: "Canal principal de contato",
        options: ["WhatsApp", "Instagram", "E-mail", "Formulário", "Telefone"],
      },
    ],
  },
  {
    id: "site-visual",
    number: "04",
    kicker: "A alma visual",
    title: "Estilo do site",
    tracks: ["site"],
    fields: [
      {
        type: "checkbox",
        name: "sentimento",
        label: "Como o visitante deve se sentir?",
        options: [
          "Acolhido",
          "Inspirado",
          "Confiante",
          "Encantado",
          "Sofisticado",
          "Leve",
        ],
      },
      {
        type: "checkbox",
        name: "estilo",
        label: "Estilo visual preferido",
        options: [
          "Minimalista",
          "Sofisticado",
          "Colorido",
          "Elegante",
          "Moderno",
          "Orgânico",
        ],
      },
      {
        type: "radio",
        name: "paleta",
        label: "Paleta de cores",
        options: [
          "Neutra (preto, branco, bege)",
          "Quente (laranja, vermelho, amarelo)",
          "Fria (azul, verde, roxo)",
          "Pastel",
          "Vibrante",
          "Já tenho definida",
        ],
      },
      {
        type: "textarea",
        name: "inspiracoes",
        label: "Sites de referência (opcional)",
        placeholder: "Cole 1 ou 2 links que te inspiram",
        rows: 3,
      },
    ],
  },
  {
    id: "captacao-perfil",
    number: "05",
    kicker: "Sua presença em vídeo",
    title: "Conteúdo em vídeo",
    tracks: ["captacao"],
    fields: [
      {
        type: "checkbox",
        name: "plataforma",
        label: "Onde os vídeos serão publicados?",
        options: ["Instagram / Reels", "TikTok", "YouTube", "Site", "Anúncios"],
      },
      {
        type: "radio",
        name: "frequencia",
        label: "Quantos vídeos por mês?",
        options: ["4", "8", "12", "16+", "Não sei ainda"],
      },
      {
        type: "radio",
        name: "camera",
        label: "Você se sente à vontade na câmera?",
        options: ["Sim, à vontade", "Mais ou menos", "Não muito", "Ainda não sei"],
      },
      {
        type: "checkbox",
        name: "tipoConteudo",
        label: "Que tipo de conteúdo quer produzir?",
        options: [
          "Dicas e tutoriais",
          "Bastidores",
          "Mostrar produtos",
          "Portfólio",
          "Depoimentos",
          "Histórias pessoais",
        ],
      },
    ],
  },
  {
    id: "captacao-vibe",
    number: "06",
    kicker: "Direção criativa",
    title: "A vibe dos vídeos",
    tracks: ["captacao"],
    fields: [
      {
        type: "checkbox",
        name: "vibe",
        label: "Qual vibe os vídeos devem ter?",
        options: [
          "Leveza",
          "Sofisticado",
          "Próximo / íntimo",
          "Credibilidade",
          "Energético",
          "Acolhedor",
        ],
      },
      {
        type: "radio",
        name: "ritmo",
        label: "Ritmo de edição",
        options: ["Calmo e contemplativo", "Equilibrado", "Dinâmico", "Acelerado"],
      },
      {
        type: "radio",
        name: "local",
        label: "Onde costuma gravar?",
        options: ["Em casa", "Em estúdio próprio", "Em locação externa", "Variado"],
      },
      {
        type: "textarea",
        name: "naoVideo",
        label: "Algo que NÃO quer nos vídeos? (opcional)",
        placeholder: "Ex: músicas agitadas, tom muito vendedor…",
        rows: 3,
      },
    ],
  },
  {
    id: "fechamento",
    number: "07",
    kicker: "Pra fechar com chave de ouro",
    title: "Investimento e prazo",
    tracks: ["site", "captacao"],
    fields: [
      {
        type: "radio",
        name: "prazo",
        label: "Quando precisa estar pronto?",
        options: [
          "Em até 1 mês",
          "Em 1 a 2 meses",
          "Em 2 a 3 meses",
          "Sem pressa",
        ],
      },
      {
        type: "radio",
        name: "investimento",
        label: "Faixa de investimento prevista",
        options: [
          "Até R$ 2 mil",
          "R$ 2 a 5 mil",
          "R$ 5 a 10 mil",
          "Acima de R$ 10 mil",
          "Quero uma sugestão",
        ],
      },
      {
        type: "textarea",
        name: "observacoes",
        label: "Algo mais que queira nos contar? (opcional)",
        placeholder: "Uma dúvida, um sonho, uma referência importante…",
        rows: 4,
      },
    ],
  },
];

export function getSectionsForTrack(choice: "site" | "captacao" | "both"): Section[] {
  return sections.filter((s) => {
    if (choice === "both") return true;
    return s.tracks.includes(choice);
  });
}
