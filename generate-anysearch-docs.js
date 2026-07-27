import fs from "node:fs/promises";

const DOCS_PAGE_URL = "https://www.anysearch.com/docs";
// The current frontend prefixes /api to /api/public/docs, yielding /api/api/public/docs.
const DOCS_API_CANDIDATES = [
  "https://anysearch.com/api/api/public/docs",
  "https://anysearch.com/api/public/docs",
];

const OUTPUTS = [
  {
    locale: "zh-CN",
    file: "ANYSEARCH_DOCS_ZH.md",
    title: "AnySearch 中文文档",
    summary: "AnySearch 官方中文文档的离线 Markdown 快照。网页中折叠显示的 Tags/Params 已全部展开。",
    labels: {
      source: "来源",
      generatedAt: "抓取时间",
      updatedAt: "最新内容更新时间",
      coverage: "覆盖范围",
      coverageValue: ({ sections, blocks, tags }) =>
        `${sections} 个章节、${blocks} 个内容块、${tags} 个搜索标签`,
      status: "状态",
      active: "启用",
      inactive: "未启用",
      parameters: "参数",
      parameter: "参数名",
      required: "必填",
      description: "说明",
      yes: "是",
      no: "否",
      noParameters: "无额外参数",
    },
  },
  {
    locale: "en",
    file: "ANYSEARCH_DOCS_EN.md",
    title: "AnySearch Documentation",
    summary: "An offline Markdown snapshot of the official AnySearch documentation. All collapsed Tags/Params entries are expanded.",
    labels: {
      source: "Source",
      generatedAt: "Fetched at",
      updatedAt: "Latest content update",
      coverage: "Coverage",
      coverageValue: ({ sections, blocks, tags }) =>
        `${sections} sections, ${blocks} content blocks, ${tags} search tags`,
      status: "Status",
      active: "Active",
      inactive: "Inactive",
      parameters: "Parameters",
      parameter: "Parameter",
      required: "Required",
      description: "Description",
      yes: "Yes",
      no: "No",
      noParameters: "No additional parameters",
    },
  },
];

async function fetchPublishedDocs(locale) {
  const failures = [];

  for (const endpoint of DOCS_API_CANDIDATES) {
    try {
      const response = await fetch(endpoint, {
        headers: {
          Accept: "application/json",
          "Accept-Language": locale,
        },
        redirect: "follow",
      });

      if (!response.ok) {
        failures.push(`${endpoint}: HTTP ${response.status}`);
        continue;
      }

      const envelope = await response.json();
      if (envelope.code !== 0 || envelope.data?.locale !== locale) {
        failures.push(`${endpoint}: unexpected response envelope`);
        continue;
      }
      if (!Array.isArray(envelope.data.items) || envelope.data.items.length === 0) {
        failures.push(`${endpoint}: no published documentation`);
        continue;
      }

      return { data: envelope.data, endpoint };
    } catch (error) {
      failures.push(`${endpoint}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  throw new Error(`Unable to fetch ${locale} documentation:\n${failures.join("\n")}`);
}

function escapeTableCell(value) {
  return String(value ?? "")
    .replaceAll("|", "\\|")
    .replace(/\r?\n/g, "<br>");
}

function renderTable(headers, rows) {
  const safeHeaders = headers.map(escapeTableCell);
  const lines = [
    `| ${safeHeaders.join(" | ")} |`,
    `| ${safeHeaders.map(() => "---").join(" | ")} |`,
  ];

  for (const row of rows) {
    lines.push(`| ${row.map(escapeTableCell).join(" | ")} |`);
  }

  return `${lines.join("\n")}\n\n`;
}

function renderCode(language, code) {
  const source = String(code ?? "").replace(/\s+$/, "");
  const longestTicks = Math.max(
    0,
    ...Array.from(source.matchAll(/`+/g), (match) => match[0].length),
  );
  const fence = "`".repeat(Math.max(3, longestTicks + 1));
  return `${fence}${language || "text"}\n${source}\n${fence}\n\n`;
}

function renderCallout(text) {
  const lines = String(text ?? "")
    .split(/\r?\n/)
    .map((line) => `> ${line}`);
  return `${lines.join("\n")}\n\n`;
}

function sortedParams(params) {
  return Object.entries(params ?? {}).sort(([nameA, paramA], [nameB, paramB]) => {
    if (Boolean(paramA.required) !== Boolean(paramB.required)) {
      return paramA.required ? -1 : 1;
    }

    const orderA = Number.isFinite(paramA.sort_order)
      ? paramA.sort_order
      : Number.MAX_SAFE_INTEGER;
    const orderB = Number.isFinite(paramB.sort_order)
      ? paramB.sort_order
      : Number.MAX_SAFE_INTEGER;
    return orderA - orderB || nameA.localeCompare(nameB);
  });
}

function renderTagCatalog(schemas, config, level) {
  const grouped = new Map();

  for (const schema of schemas) {
    const group = grouped.get(schema.domain) ?? [];
    group.push(schema);
    grouped.set(schema.domain, group);
  }

  let markdown = "";
  for (const domain of [...grouped.keys()].sort((a, b) => a.localeCompare(b))) {
    markdown += `${"#".repeat(Math.min(6, level))} ${domain}\n\n`;
    const tags = grouped
      .get(domain)
      .sort((a, b) => a.tag.localeCompare(b.tag));

    for (const schema of tags) {
      markdown += `${"#".repeat(Math.min(6, level + 1))} \`${schema.tag}\`\n\n`;
      const description = config.locale === "zh-CN"
        ? schema.description_cn || schema.description
        : schema.description || schema.description_cn;
      if (description) markdown += `${description}\n\n`;

      markdown += `- **${config.labels.status}**: ${
        schema.is_active === false ? config.labels.inactive : config.labels.active
      }\n`;

      const params = sortedParams(schema.params);
      if (params.length === 0) {
        markdown += `- **${config.labels.parameters}**: ${config.labels.noParameters}\n\n`;
        continue;
      }

      markdown += "\n";
      markdown += renderTable(
        [
          config.labels.parameter,
          config.labels.required,
          config.labels.description,
        ],
        params.map(([name, param]) => [
          `\`${name}\``,
          param.required ? config.labels.yes : config.labels.no,
          param.description ?? "",
        ]),
      );
    }
  }

  return markdown;
}

function renderBlock(block, config, itemLevel) {
  switch (block.type) {
    case "paragraph":
      return `${block.text ?? ""}\n\n`;
    case "heading":
      return `${"#".repeat(Math.min(6, itemLevel + 1))} ${block.text ?? ""}\n\n`;
    case "code":
      return renderCode(block.language, block.code);
    case "callout":
      return renderCallout(block.text);
    case "table":
      return renderTable(block.headers ?? [], block.rows ?? []);
    case "tag_schema_catalog":
      return renderTagCatalog(block.tag_schemas ?? [], config, itemLevel + 1);
    default:
      throw new Error(`Unsupported docs block type: ${block.type}`);
  }
}

function renderItem(item, config, depth) {
  const itemLevel = Math.min(6, 2 + depth);
  let markdown = `${"#".repeat(itemLevel)} ${item.title}\n\n`;

  for (const block of item.blocks ?? []) {
    markdown += renderBlock(block, config, itemLevel);
  }
  for (const child of item.children ?? []) {
    markdown += renderItem(child, config, depth + 1);
  }

  return markdown;
}

function inspectContent(items) {
  const result = { sections: 0, blocks: 0, tags: 0, latestUpdatedAt: "" };

  function visit(item) {
    result.sections += 1;
    if (item.updated_at && item.updated_at > result.latestUpdatedAt) {
      result.latestUpdatedAt = item.updated_at;
    }

    for (const block of item.blocks ?? []) {
      result.blocks += 1;
      if (block.type === "tag_schema_catalog") {
        result.tags += block.tag_schemas?.length ?? 0;
      }
    }
    for (const child of item.children ?? []) visit(child);
  }

  for (const item of items) visit(item);
  return result;
}

function renderDocument(config, data, fetchedAt) {
  const coverage = inspectContent(data.items);
  let markdown = `# ${config.title}\n\n`;
  markdown += `> ${config.summary}\n\n`;
  markdown += `- **${config.labels.source}**: ${DOCS_PAGE_URL}\n`;
  markdown += `- **${config.labels.generatedAt}**: ${fetchedAt}\n`;
  markdown += `- **${config.labels.updatedAt}**: ${coverage.latestUpdatedAt}\n`;
  markdown += `- **${config.labels.coverage}**: ${config.labels.coverageValue(coverage)}\n\n`;

  for (const item of data.items) {
    markdown += renderItem(item, config, 0);
  }

  return {
    coverage,
    markdown: markdown.replace(/\n{3,}/g, "\n\n").trimEnd() + "\n",
  };
}

async function main() {
  const fetchedAt = new Date().toISOString();
  const fetched = await Promise.all(
    OUTPUTS.map(async (config) => ({
      config,
      ...(await fetchPublishedDocs(config.locale)),
    })),
  );

  const rendered = fetched.map(({ config, data, endpoint }) => ({
    config,
    data,
    endpoint,
    ...renderDocument(config, data, fetchedAt),
  }));

  const referenceCoverage = rendered[0].coverage;
  for (const document of rendered.slice(1)) {
    for (const key of ["sections", "blocks", "tags"]) {
      if (document.coverage[key] !== referenceCoverage[key]) {
        throw new Error(`Locale coverage mismatch for ${document.config.locale}: ${key}`);
      }
    }
  }

  await Promise.all(
    rendered.map(({ config, markdown }) => fs.writeFile(config.file, markdown, "utf8")),
  );

  for (const { config, coverage, endpoint } of rendered) {
    console.log(
      `${config.file}: ${coverage.sections} sections, ${coverage.blocks} blocks, ` +
        `${coverage.tags} tags (${endpoint})`,
    );
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : error);
  process.exitCode = 1;
});
