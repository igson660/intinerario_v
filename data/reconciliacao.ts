/**
 * Lançamentos extraídos dos relatórios SICAF que ESTÃO em data/base.ts (total de R$ 3.481.332,00)
 * mas que a planilha consolidada de execução de cursos não soma — ela fecha em R$ 3.476.174,00.
 * Servem de trilha de auditoria para explicar a diferença de R$ 5.158,00 entre as duas fontes.
 */
export interface LancamentoReconciliado {
  notaPagamento: string;
  dataPagamento: string;
  nome: string;
  curso: string;
  valor: number;
  motivo: string;
}

export const lancamentosForaDaPlanilha: LancamentoReconciliado[] = [
  {
    notaPagamento: "7172126185/2023",
    dataPagamento: "27/12/2023",
    nome: "AYAN CAVALEIRO DE LIMA",
    curso: "Técnico em Confeitaria",
    valor: 100.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
  {
    notaPagamento: "7172126183/2023",
    dataPagamento: "27/12/2023",
    nome: "ANTONIO SAMUEL VIANA DA SILVA",
    curso: "Técnico em Administração",
    valor: 164.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
  {
    notaPagamento: "7172126184/2023",
    dataPagamento: "27/12/2023",
    nome: "CAMILA FERREIRA DE CARVALHO",
    curso: "Técnico em Veterinária",
    valor: 220.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
  {
    notaPagamento: "7172120806/2024",
    dataPagamento: "27/03/2024",
    nome: "EDUARDO DE CARVALHO FELIX",
    curso: "Técnico em Marketing",
    valor: 230.0,
    motivo: "Pagamento existe no SICAF mas não na planilha",
  },
  {
    notaPagamento: "7172121692/2024",
    dataPagamento: "19/04/2024",
    nome: "DANIEL OLIVEIRA DOS SANTOS",
    curso: "Qualificação Profissional em Auxiliar de Laboratório de Saúde",
    valor: 280.0,
    motivo: "Planilha não atribui o lançamento ao aluno (CPF ausente na base anterior)",
  },
  {
    notaPagamento: "7172122483/2024",
    dataPagamento: "14/05/2024",
    nome: "VITOR DE MESQUISTA CANDIDO",
    curso: "Qualificação Profissional em Auxiliar em Agropecuária",
    valor: 170.0,
    motivo: "Pagamento existe no SICAF mas não na planilha",
  },
  {
    notaPagamento: "7172125855/2024",
    dataPagamento: "17/09/2024",
    nome: "ANA CLARA DA SILVA",
    curso: "Técnico em Enfermagem",
    valor: 464.0,
    motivo: "Planilha não atribui o lançamento ao aluno (CPF ausente na base anterior)",
  },
  {
    notaPagamento: "7172126845/2024",
    dataPagamento: "10/10/2024",
    nome: "ANA CLARA DA SILVA",
    curso: "Técnico em Enfermagem",
    valor: 922.0,
    motivo: "Planilha não atribui o lançamento ao aluno (CPF ausente na base anterior)",
  },
  {
    notaPagamento: "7172127132/2024",
    dataPagamento: "17/10/2024",
    nome: "EDUARDO DE CARVALHO FELIX",
    curso: "Técnico em Marketing",
    valor: 240.0,
    motivo: "Pagamento existe no SICAF mas não na planilha",
  },
  {
    notaPagamento: "7172132459/2025",
    dataPagamento: "24/11/2025",
    nome: "ANA CLARA DA SILVA",
    curso: "Técnico em Enfermagem",
    valor: 1320.0,
    motivo: "Planilha não atribui o lançamento ao aluno (CPF ausente na base anterior)",
  },
  {
    notaPagamento: "7172120636/2026",
    dataPagamento: "10/02/2026",
    nome: "HELLEN NANDA SILVA RODRIGUES",
    curso: "Qualificação Profissional em Auxiliar de Laboratório de Saúde",
    valor: 130.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
  {
    notaPagamento: "7172121973/2026",
    dataPagamento: "03/03/2026",
    nome: "JOÃO LUCAS DE SOUZA FERREIRA",
    curso: "Técnico em Farmácia",
    valor: 384.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
  {
    notaPagamento: "7172129738/2026",
    dataPagamento: "25/06/2026",
    nome: "FLÁVIA BEZERRA DE LIMA",
    curso: "Técnico em Recursos Humanos",
    valor: 310.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
  {
    notaPagamento: "7172129728/2026",
    dataPagamento: "25/06/2026",
    nome: "DAVI DA SILVA COSTA",
    curso: "Técnico em Enfermagem",
    valor: 224.0,
    motivo: "Nota não incluída na planilha consolidada",
  },
];
