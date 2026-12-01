import { baseMetadata, beneficiarios } from "@/data/base";
import { baseMetadata2024, beneficiarios2024 } from "@/data/base2024";
import type { Beneficiario, PactuacaoAno } from "@/lib/types";

/**
 * Conjuntos iniciais disponíveis por ano de Pactuação.
 * 2023: 6 relatórios SICAF (pagamentos 2023–2026), conciliado com a planilha de cursos.
 * 2024: 3 relatórios SICAF (pagamentos 2024–2026), conferido contra a planilha OFERTA 2024.
 * 2025 e 2026 permanecem vazios até que seus relatórios sejam incorporados.
 */
export const dadosIniciaisPorPactuacao: Record<PactuacaoAno, Beneficiario[]> = {
  2023: beneficiarios,
  2024: beneficiarios2024,
  2025: [],
  2026: [],
};

/** Metadados das bases oficiais, usados nos cartões "Páginas de origem" e "Data de geração". */
export const metadadosPorPactuacao: Partial<Record<PactuacaoAno, typeof baseMetadata | typeof baseMetadata2024>> = {
  2023: baseMetadata,
  2024: baseMetadata2024,
};
