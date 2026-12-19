export type Job = {
  company: string;
  period: string;
  role: string;
  summary: string;
};

// Newest first. The CV covers the same jobs up to 2024.
export const career: Job[] = [
  {
    company: "Itaú Unibanco",
    period: "Desde 2024",
    role: "Software Technical Leader",
    summary:
      "Hoje lidero em Pessoas, na plataforma IUConecta. Antes, Microcrédito (Comissão, Canal, Jornada e Vitrine), Consignado e Empréstimos.",
  },
  {
    company: "Mercado Livre",
    period: "2021 a 2024",
    role: "Senior Software Engineer",
    summary: "Funcionalidades de PIX e a primeira versão do Open Finance do Mercado Pago.",
  },
  {
    company: "FinanZero",
    period: "2020 a 2021",
    role: "Senior Full Stack Engineer",
    summary: "Serviços financeiros, landing pages, aplicativos, APIs e notificações.",
  },
  {
    company: "UOL",
    period: "2019 a 2020",
    role: "Senior Backend Engineer",
    summary: "Pesquisa e desenvolvimento no AdLab, com plataformas para grandes players.",
  },
  {
    company: "RLK Studios",
    period: "2018 a 2021",
    role: "Cofundador e desenvolvedor",
    summary: "Produtos sob demanda: arquitetura, layout, protótipos e controle de qualidade.",
  },
  {
    company: "Waybee",
    period: "2018 a 2019",
    role: "Full Stack Developer",
    summary: "Apps híbridos para o transporte escolar e plataformas de controle administrativo.",
  },
  {
    company: "Indigoway",
    period: "2016 a 2019",
    role: "Frontend Developer",
    summary: "Aplicações e serviços web e mobile sob demanda.",
  },
  {
    company: "Bradesco Seguros",
    period: "2015 a 2016",
    role: "Frontend Developer",
    summary: "Telas e landing pages para BI e diretoria, com relatórios automatizados.",
  },
  {
    company: "Dactar Warzone",
    period: "2013 a 2014",
    role: "Unity Developer",
    summary: "Design e protótipo de cenários, tilesets, colisores e animações.",
  },
];
