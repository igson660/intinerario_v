/** Atlas Cívico: rota estática individual para cada grupo beneficiário/processo da base. */
import { BeneficiaryDetail } from "@/components/BeneficiaryDetail";
import { beneficiarios } from "@/data/base";
import { beneficiarios2024 } from "@/data/base2024";
import { recordSlug } from "@/lib/recordIdentity";
import type { PactuacaoAno } from "@/lib/types";

export const dynamicParams = false;

const slugs2023 = new Set(beneficiarios.map((beneficiary) => recordSlug(beneficiary)));
const slugs2024 = new Set(beneficiarios2024.map((beneficiary) => recordSlug(beneficiary)));

export function generateStaticParams() {
  return [
    ...beneficiarios.map((beneficiary) => ({ cpf: recordSlug(beneficiary) })),
    ...beneficiarios2024.map((beneficiary) => ({ cpf: recordSlug(beneficiary) })),
  ];
}

export default async function BeneficiaryPage({ params }: { params: Promise<{ cpf: string }> }) {
  const { cpf: slug } = await params;
  const ano: PactuacaoAno = slugs2023.has(slug) ? 2023 : slugs2024.has(slug) ? 2024 : 2023;
  return <BeneficiaryDetail slug={slug} ano={ano} />;
}
