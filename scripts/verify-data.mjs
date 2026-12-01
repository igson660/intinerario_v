/** Validação determinística das bases iniciais, com saída de diagnóstico sem dados pessoais. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";

function literalValue(node) {
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node))
    return literalValue(node.expression);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literalValue);
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(
      node.properties.map(property => {
        if (!ts.isPropertyAssignment(property))
          throw new Error(
            "A base contém uma propriedade não suportada pelo validador."
          );
        const key =
          ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)
            ? property.name.text
            : undefined;
        if (key === undefined)
          throw new Error(
            "A base contém uma chave não suportada pelo validador."
          );
        return [key, literalValue(property.initializer)];
      })
    );
  }
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  throw new Error(
    "A base contém um valor TypeScript não suportado pelo validador."
  );
}

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

function hash32(value, seed) {
  let hash = seed >>> 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return (hash >>> 0).toString(36);
}

function recordSlug(record) {
  const identity = [
    String(record.cpf || "").replace(/\D/g, ""),
    normalize(record.processoSei),
    normalize(record.curso),
    record.pagamentos
      .map(payment => normalize(payment.notaPagamento))
      .filter(Boolean)
      .sort()
      .join("|"),
    normalize(record.nome),
  ].join("\u001f");
  return `bg-${hash32(identity, 2166136261)}-${hash32(identity, 2654435769)}`;
}

function loadBase(file, arrayName) {
  const source = readFileSync(
    new URL(`../data/${file}`, import.meta.url),
    "utf8"
  );
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const declaration = sourceFile.statements
    .filter(ts.isVariableStatement)
    .flatMap(statement => statement.declarationList.declarations)
    .find(item => ts.isIdentifier(item.name) && item.name.text === arrayName);
  if (!declaration?.initializer)
    throw new Error(`A declaração ${arrayName} não foi encontrada em ${file}.`);
  return {
    records: literalValue(declaration.initializer),
    metadata: {
      anoPactuacao: Number(source.match(/anoPactuacao:\s*(\d+)/)?.[1]),
      totalRelatorio: Number(
        source.match(/["']?totalRelatorio["']?:\s*([0-9.]+)/)?.[1]
      ),
      quantidadeRelatorio: Number(
        source.match(/["']?quantidadeRelatorio["']?:\s*(\d+)/)?.[1]
      ),
      paginas: Number(source.match(/["']?paginas["']?:\s*(\d+)/)?.[1]),
    },
  };
}

function validate(base, expected) {
  const { records, metadata } = base;
  const payments = records.flatMap(record => record.pagamentos);
  const calculatedTotal = payments.reduce(
    (sum, payment) => sum + payment.valor,
    0
  );
  const paymentNotes = new Set();
  const routeSlugs = new Set();
  const issues = [];
  const warnings = [];

  if (metadata.anoPactuacao !== expected.anoPactuacao)
    issues.push(
      `A base deve estar vinculada à Pactuação ${expected.anoPactuacao}.`
    );
  if (records.length !== expected.grupos)
    issues.push(
      `Esperados ${expected.grupos} grupos; encontrados ${records.length}.`
    );
  if (payments.length !== expected.pagamentos)
    issues.push(
      `Esperados ${expected.pagamentos} pagamentos; encontrados ${payments.length}.`
    );
  if (Math.abs(calculatedTotal - expected.total) > 0.001)
    issues.push(
      `Total esperado ${expected.total}; encontrado ${calculatedTotal}.`
    );
  if (metadata.quantidadeRelatorio !== payments.length)
    issues.push("Quantidade calculada diverge dos metadados.");
  if (Math.abs(metadata.totalRelatorio - calculatedTotal) > 0.001)
    issues.push("Total calculado diverge dos metadados.");
  if (metadata.paginas !== expected.paginas)
    issues.push(
      `Esperadas ${expected.paginas} páginas; encontradas ${metadata.paginas}.`
    );

  const byPaymentYear = {};
  for (const payment of payments) {
    const year = Number(String(payment.dataPagamento).slice(-4));
    byPaymentYear[year] ??= { count: 0, total: 0 };
    byPaymentYear[year].count += 1;
    byPaymentYear[year].total += payment.valor;
  }
  for (const [year, expectedYear] of Object.entries(expected.byYear)) {
    const actual = byPaymentYear[year] ?? { count: 0, total: 0 };
    if (actual.count !== expectedYear.count)
      issues.push(
        `Ano de pagamento ${year}: esperados ${expectedYear.count} pagamentos; encontrados ${actual.count}.`
      );
    if (Math.abs(actual.total - expectedYear.total) > 0.001)
      issues.push(
        `Ano de pagamento ${year}: esperado ${expectedYear.total}; encontrado ${actual.total}.`
      );
  }

  for (const [recordIndex, record] of records.entries()) {
    const slug = recordSlug(record);
    if (routeSlugs.has(slug))
      issues.push(
        `Identificador de rota repetido no grupo ${recordIndex + 1}.`
      );
    routeSlugs.add(slug);

    if (!record.nome?.trim() || !/^\d{11}$/.test(record.cpf || "")) {
      warnings.push(
        `Grupo ${recordIndex + 1} possui campos de identidade incompletos.`
      );
    }
    if (!record.curso?.trim())
      issues.push(`Curso ausente no grupo ${recordIndex + 1}.`);
    if (record.quantidadePagamentos !== record.pagamentos.length) {
      issues.push(
        `Quantidade de pagamentos inconsistente no grupo ${recordIndex + 1}.`
      );
    }
    const recordTotal = record.pagamentos.reduce(
      (sum, payment) => sum + payment.valor,
      0
    );
    if (Math.abs(recordTotal - record.valorTotalRecebido) > 0.001) {
      issues.push(`Valor total inconsistente no grupo ${recordIndex + 1}.`);
    }
    for (const [paymentIndex, payment] of record.pagamentos.entries()) {
      if (paymentNotes.has(payment.notaPagamento))
        issues.push(`Nota de pagamento repetida no grupo ${recordIndex + 1}.`);
      paymentNotes.add(payment.notaPagamento);
      if (!/^\d{2}\/\d{2}\/\d{4}$/.test(payment.dataPagamento)) {
        issues.push(
          `Data inválida no grupo ${recordIndex + 1}, pagamento ${paymentIndex + 1}.`
        );
      }
      for (const field of [
        "notaPagamento",
        "liquidacao",
        "empenho",
        "contaFinanceira",
        "despesa",
        "fonte",
      ]) {
        if (!String(payment[field] ?? "").trim()) {
          issues.push(
            `Campo ${field} ausente no grupo ${recordIndex + 1}, pagamento ${paymentIndex + 1}.`
          );
        }
      }
      if (!(payment.valor > 0))
        issues.push(
          `Valor não positivo no grupo ${recordIndex + 1}, pagamento ${paymentIndex + 1}.`
        );
    }
  }

  return {
    status: issues.length ? "falhou" : "passou",
    anoPactuacao: metadata.anoPactuacao,
    grupos: records.length,
    pagamentos: payments.length,
    cpfsUnicosComValor: new Set(
      records.map(record => record.cpf).filter(Boolean)
    ).size,
    identificadoresDeRotaUnicos: routeSlugs.size,
    notasDePagamentoUnicas: paymentNotes.size,
    totalCalculado: calculatedTotal,
    totalMetadados: metadata.totalRelatorio,
    quantidadeMetadados: metadata.quantidadeRelatorio,
    paginas: metadata.paginas,
    porAnoPagamento: byPaymentYear,
    cursosDistintos: new Set(records.map(record => record.curso)).size,
    identidadesIncompletas: warnings.length,
    menorPagamento: Math.min(...payments.map(payment => payment.valor)),
    maiorPagamento: Math.max(...payments.map(payment => payment.valor)),
    issues,
    warnings,
  };
}

const base2023 = validate(loadBase("base.ts", "beneficiarios"), {
  anoPactuacao: 2023,
  grupos: 2773,
  pagamentos: 6196,
  total: 3476174,
  paginas: 856,
  byYear: {
    2023: { count: 399, total: 88610 },
    2024: { count: 2894, total: 1218776 },
    2025: { count: 2550, total: 1855674 },
    2026: { count: 353, total: 313114 },
  },
});

const base2024 = validate(loadBase("base2024.ts", "beneficiarios2024"), {
  anoPactuacao: 2024,
  grupos: 2682,
  pagamentos: 4657,
  total: 2363882,
  paginas: 813,
  byYear: {
    2024: { count: 989, total: 183252 },
    2025: { count: 1767, total: 650822 },
    2026: { count: 1901, total: 1529808 },
  },
});

const report = {
  status:
    base2023.issues.length || base2024.issues.length ? "falhou" : "passou",
  pactuacoes: { 2023: base2023, 2024: base2024 },
  ...base2023,
  issues: [
    ...base2023.issues,
    ...base2024.issues.map(issue => `Pactuação 2024: ${issue}`),
  ],
  warnings: [
    ...base2023.warnings,
    ...base2024.warnings.map(warning => `Pactuação 2024: ${warning}`),
  ],
};

mkdirSync(new URL("../verification", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../verification/data-integrity.json", import.meta.url),
  `${JSON.stringify(report, null, 2)}\n`
);
console.log(JSON.stringify(report, null, 2));

if (report.issues.length) process.exitCode = 1;
