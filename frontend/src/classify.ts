import rules from "./classificacao.json";
const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const aliases: Record<string, string> = {
  JavaScript: "java_script",
  TypeScript: "type_script",
  "DevOps e Infraestrutura": "dev_ops_e_infraestrutura",
  APIs: "ap_is",
  GraphQL: "graph_ql",
  NoSQL: "no_sql",
  MongoDB: "mongo_db",
  MySQL: "my_sql",
  PostgreSQL: "postgre_sql",
  OpenStack: "open_stack",
  OpenShift: "open_shift",
  "Git e GitHub": "git_e_git_hub",
  "C# e .NET": "csharp_e_dotnet",
  "C e C++": "c_e_cpp",
  "iOS e Swift": "i_os_e_swift",
  "Eletrônica e IoT": "eletronica_e_io_t",
  OCaml: "o_caml",
};
const snake = (s: string) =>
  fold(s)
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "sem_nome";
function inferredCategory(title: string, subject: string) {
  const text = fold(`${title} ${subject}`);
  const topics: [string, string][] = [
    ["history|historia|historical|civilizacao|civilization|guerra|war|politic|politica|democrac|comunismo|revolucao", "Conhecimentos Gerais/História e política"],
    ["religio|religion|biblia|bible|christian|teologia|theolog|devocional|spiritual", "Religião e Espiritualidade"],
    ["novel|romance|ficcao|fiction|poesia|poetry|literatura|literature|conto|poem", "Literatura/Ficção e poesia"],
    ["matemat|math|algebra|calculus|calculo|geometry|geometria", "Matemática e Estatística/Fundamentos"],
    ["biology|biologia|genetic|genetica|anatomy|anatomia|medicine|medicina|health|saude", "Ciências da Saúde e Biologia"],
    ["physics|fisica|chemistry|quimica|astronomy|astronomia|science|ciencia", "Ciências/Fundamentos"],
    ["econom|finance|financas|invest|business|negocio|management|gestao|marketing|sales|vendas", "Gestão e Negócios"],
    ["learn|learning|education|educacao|teaching|ensino|study|estudo|language|idioma|english|ingles", "Educação e Idiomas"],
    ["cook|cooking|culinaria|recipe|receita|food|comida", "Conhecimentos Gerais/Culinária"],
    ["music|musica|guitar|guitarra|piano|song|cancao", "Artes e Música"],
    ["psycholog|psicolog|relationship|relacionamento|parent|familia|mindfulness|habits|habitos", "Desenvolvimento Pessoal"],
    ["law|legal|direito|juridic|contrato|constitution|constituicao", "Direito"],
  ];
  const found = topics.find(([pattern]) => new RegExp(pattern).test(text));
  if (found) return found[1].split("/").map((part) => aliases[part] || snake(part)).join("/");
  const label = title.trim() || subject.trim();
  let leaf = snake(label).slice(0, 80).replace(/_+$/g, "") || "leitura";
  return `conhecimentos_gerais/${leaf}`;
}
// Rules and ordering mirror the desktop CategoryClassifier.
export function classify(
  title: string,
  subject: string,
  kind: "physical" | "digital" = "physical",
  filename = "",
) {
  const root = kind === "digital" ? "livros_digitais" : "livros_fisicos";
  const actual = fold(`${title} ${filename.replace(/_/g, " ")}`);
  let category = "";
  const extra = [
    ["\\brust\\b", "programacao/rust"],
    ["\\bkotlin\\b", "programacao/kotlin"],
    ["\\btauri\\b", "desenvolvimento_desktop/tauri"],
    ["\\babap\\b", "programacao/abap"],
    [
      "\\bterraform\\b",
      "dev_ops_e_infraestrutura/infraestrutura_como_codigo_e_automacao/terraform",
    ],
    ["\\bguitarra?\\b|\\bguitar\\b", "musica/guitarra"],
    ["\\bviolao\\b", "musica/violao"],
    [
      "\\barchimate\\b|\\btogaf\\b",
      "arquitetura_e_integracao/arquitetura_empresarial",
    ],
  ];
  for (const [pattern, destination] of extra)
    if (new RegExp(pattern).test(actual))
      return `${root}/${destination}`;
  if (actual.includes("cassandra"))
    return `${root}/dados_e_bancos_de_dados/no_sql/cassandra`;
  if (actual.includes("text adventure") && actual.includes("python"))
    return `${root}/desenvolvimento_de_jogos/python`;
  for (const text of [title, subject.replace(/_/g, " ")]) {
    const rule = rules.find(([pattern]) =>
      new RegExp(pattern).test(fold(text)),
    );
    if (rule) {
      category = rule[1];
      break;
    }
  }
  if (!category) {
    const sciences = [
      [
        "devotional|devociona|reflexoes diarias|meditacoes diarias",
        "Religião e Espiritualidade/Devocionais",
      ],
      [
        "biblia|biblical|bible|teologia|theolog|christian|cristian|espiritualidade",
        "Religião e Espiritualidade/Estudos bíblicos e teologia",
      ],
      ["astronom|astrophys|cosmolog", "Ciências/Astronomia"],
      ["quantum|quantica|quantico", "Ciências/Computação quântica"],
      ["fisica|physics", "Ciências/Física"],
      ["biolog|genetic|bioinform", "Ciências/Biologia"],
      ["quimica|chemistry", "Ciências/Química"],
      ["economics|economia", "Gestão e Negócios/Economia"],
      ["financ|investiment", "Gestão e Negócios/Finanças"],
      ["culinaria|cozinha|cooking", "Conhecimentos Gerais/Culinária"],
      [
        "dostoi|tolstoi|machado de assis|jane austen|literatura|romance|novel",
        "Literatura/Ficção e poesia",
      ],
    ];
    category =
      sciences.find(([pattern]) =>
        new RegExp(pattern).test(actual + " " + fold(subject)),
      )?.[1] || "";
    if (!category) {
      category =
        subject.length >= 3 &&
        subject.length <= 90 &&
        /^[\p{L}\p{N}\s,;&()\-]+$/u.test(subject) &&
        !/(www|http|allitebooks|ebooksworld|microsoft|powerpoint|untitled)/.test(
          fold(subject),
        )
          ? "Conhecimentos Gerais/" + subject.split(/[;,]/)[0]
          : inferredCategory(`${title} ${filename}`, subject);
    }
  }
  if (category === "Programação/Python" || category === "Programação/Java") {
    const topics = [
      [
        "concurr|parallel|performance|clustering|distributed",
        "Concorrência e desempenho",
      ],
      ["data.struct|algorithm|algoritmo", "Algoritmos e estruturas de dados"],
      [
        "design.pattern|object.oriented|orientacao|clean|best.practices",
        "Orientação a objetos e boas práticas",
      ],
      ["django|requests|scraping|scrapping|web", "Web e extração de dados"],
      ["gui|wxpython|graphics|javafx", "Interfaces gráficas"],
    ];
    category +=
      "/" +
      (topics.find(([p]) => new RegExp(p).test(actual))?.[1] ||
        "Fundamentos e referência");
  }
  return (
    root +
    "/" +
    category
      .split("/")
      .map((s) => aliases[s] || snake(s))
      .join("/")
  );
}
