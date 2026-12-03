import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export interface PiProviderSpec {
  baseUrl?: string;
  api?: string;
  apiKey?: string;
  headers?: Record<string, string>;
  authHeader?: boolean;
  compat?: Record<string, unknown>;
  models?: Array<{
    id: string;
    name?: string;
    api?: string;
    reasoning?: boolean;
    input?: Array<"text" | "image">;
    contextWindow?: number;
    maxTokens?: number;
    compat?: Record<string, unknown>;
  }>;
}

export interface PiProvidersFile {
  providers: Record<string, PiProviderSpec>;
}

export interface IsolatedPiRuntime {
  piBin: string;
  agentDir: string;
  modelsJsonPath: string;
  providersLoaded: string[];
  modelsConfigured: string[];
}

const DEFAULT_API_BY_PROVIDER: Record<string, string> = {
  openai: "openai-responses",
  anthropic: "anthropic-messages",
  google: "google-generative-ai",
  deepseek: "openai-completions",
  moonshot: "openai-completions",
  bytedance: "openai-completions",
  alibaba: "openai-completions",
  zhipu: "openai-completions",
  zai: "openai-completions",
  minimax: "openai-completions",
  mag: "openai-completions",
};

const DEFAULT_MODEL_CAPS: Record<
  string,
  { reasoning: boolean; input: Array<"text" | "image">; contextWindow: number; maxTokens: number }
> = {
  "gpt-6.1-terra": { reasoning: true, input: ["text", "image"], contextWindow: 1050000, maxTokens: 128000 },
  "gpt-6.2-sol": { reasoning: true, input: ["text", "image"], contextWindow: 1050000, maxTokens: 128000 },
  "gpt-6.1-sol": { reasoning: true, input: ["text", "image"], contextWindow: 1050000, maxTokens: 128000 },
  "claude-sonnet-5-5": { reasoning: true, input: ["text", "image"], contextWindow: 1000000, maxTokens: 128000 },
  "claude-opus-5-5": { reasoning: true, input: ["text", "image"], contextWindow: 1000000, maxTokens: 128000 },
  "deepseek-flash": { reasoning: true, input: ["text", "image"], contextWindow: 1000000, maxTokens: 128000 },
  "gemini-4-hydrogen": { reasoning: true, input: ["text", "image"], contextWindow: 1048576, maxTokens: 65536 },
  "kimi-k3.1-pro": { reasoning: true, input: ["text", "image"], contextWindow: 1048576, maxTokens: 131072 },
};

let activeRuntime: IsolatedPiRuntime | null = null;

export function getActivePiRuntime(): IsolatedPiRuntime | null {
  return activeRuntime;
}

function loadProvidersFile(filePath: string): PiProvidersFile {
  const raw = readFileSync(filePath, "utf8");
  const parsed = filePath.endsWith(".json")
    ? (JSON.parse(raw) as PiProvidersFile)
    : (Bun.YAML.parse(raw) as PiProvidersFile);
  return { providers: parsed?.providers ?? {} };
}

function resolveProvidersConfigPath(repoRoot: string, explicitPath?: string): string | null {
  if (explicitPath) return resolve(explicitPath);
  if (process.env.COLLABBENCH_PI_PROVIDERS) return resolve(process.env.COLLABBENCH_PI_PROVIDERS);
  const candidates = [
    join(repoRoot, "config", "pi-providers.local.yaml"),
    join(repoRoot, "config", "pi-providers.local.json"),
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return null;
}

/**
 * Ensure isolated @mariozechner/pi-ai recognizes next-gen native effort APIs
 * (Gemini 4 `thinkingLevel` and Claude 5 adaptive `effort`) instead of falling back
 * to legacy numeric thinking budgets. Idempotent and scoped strictly to `.pi-runtime/pkg`.
 */
function patchIsolatedPiAiProviders(pkgDir: string): void {
  const piAiProviders = join(pkgDir, "node_modules", "@mariozechner", "pi-ai", "dist", "providers");
  const googleJs = join(piAiProviders, "google.js");
  if (existsSync(googleJs)) {
    const src = readFileSync(googleJs, "utf8");
    const target = "if (isGemini3ProModel(googleModel) || isGemini3FlashModel(googleModel) || isGemma4Model(googleModel))";
    const patched = "if (isGemini3ProModel(googleModel) || isGemini3FlashModel(googleModel) || isGemma4Model(googleModel) || googleModel.id.includes(\"gemini-4\"))";
    if (src.includes(target) && !src.includes("gemini-4")) {
      writeFileSync(googleJs, src.replace(target, patched), "utf8");
    }
  }
  const anthropicJs = join(piAiProviders, "anthropic.js");
  if (existsSync(anthropicJs)) {
    const src = readFileSync(anthropicJs, "utf8");
    const target = 'modelId.includes("sonnet-4.6"));';
    const patched = 'modelId.includes("sonnet-4.6") || /(?:sonnet|opus)-5(?:[.-]|$)/i.test(modelId));';
    if (src.includes(target) && !src.includes("(?:sonnet|opus)-5")) {
      writeFileSync(anthropicJs, src.replace(target, patched), "utf8");
    }
  }
}

/**
 * Ensure a clean, self-contained, isolated Pi (@mariozechner/pi-coding-agent) runtime
 * inside `<repoRoot>/.pi-runtime/` — never inheriting the user's `~/.pi` extensions,
 * skills, prompts, themes, or sessions.
 * Generates a fresh isolated `PI_CODING_AGENT_DIR` containing ONLY the `models.json`
 * entries required for the requested candidate & judge models.
 */
export function ensureIsolatedPiRuntime(opts: {
  repoRoot: string;
  runTag: string;
  requiredModels: string[];
  providersConfigPath?: string;
}): IsolatedPiRuntime {
  const runtimeRoot = process.env.COLLABBENCH_PI_RUNTIME_DIR
    ? resolve(process.env.COLLABBENCH_PI_RUNTIME_DIR)
    : join(opts.repoRoot, ".pi-runtime");
  const pkgDir = join(runtimeRoot, "pkg");
  const localPiBin = join(pkgDir, "node_modules", ".bin", "pi");

  let piBin = process.env.COLLABBENCH_PI_BIN || localPiBin;
  if (!process.env.COLLABBENCH_PI_BIN && !existsSync(localPiBin)) {
    mkdirSync(pkgDir, { recursive: true });
    const pkgJson = join(pkgDir, "package.json");
    if (!existsSync(pkgJson)) {
      writeFileSync(pkgJson, JSON.stringify({ private: true }, null, 2), "utf8");
    }
    const install = Bun.spawnSync(["bun", "add", "@mariozechner/pi-coding-agent"], {
      cwd: pkgDir,
      stdout: "pipe",
      stderr: "pipe",
    });
    if (install.exitCode !== 0 || !existsSync(localPiBin)) {
      throw new Error(
        `Failed to install isolated @mariozechner/pi-coding-agent: ${install.stderr.toString().slice(0, 400)}`,
      );
    }
  }
  if (!process.env.COLLABBENCH_PI_BIN) {
    patchIsolatedPiAiProviders(pkgDir);
  }

  const safeTag = opts.runTag.replace(/[^a-zA-Z0-9._-]/g, "_");
  const agentDir = join(runtimeRoot, "agents", safeTag);
  rmSync(agentDir, { recursive: true, force: true });
  mkdirSync(agentDir, { recursive: true });

  const cfgPath = resolveProvidersConfigPath(opts.repoRoot, opts.providersConfigPath);
  const srcProviders = cfgPath ? loadProvidersFile(cfgPath).providers : {};

  // Group requested models ("provider/modelId") by provider
  const byProvider = new Map<string, Set<string>>();
  for (const fullModel of opts.requiredModels) {
    const trimmed = fullModel.trim();
    if (!trimmed) continue;
    const slash = trimmed.indexOf("/");
    if (slash <= 0) continue;
    const prov = trimmed.slice(0, slash);
    const modelId = trimmed.slice(slash + 1);
    const set = byProvider.get(prov) ?? new Set<string>();
    set.add(modelId);
    byProvider.set(prov, set);
  }

  const outProviders: Record<string, PiProviderSpec> = {};
  const modelsConfigured: string[] = [];

  for (const [prov, modelSet] of byProvider.entries()) {
    const src = srcProviders[prov];
    if (!src) continue;
    const api = src.api ?? DEFAULT_API_BY_PROVIDER[prov] ?? "openai-completions";
    const existingById = new Map((src.models ?? []).map((m) => [m.id, m]));
    const models: NonNullable<PiProviderSpec["models"]> = [];

    for (const modelId of modelSet) {
      const explicit = existingById.get(modelId);
      const defaults = DEFAULT_MODEL_CAPS[modelId] ?? {
        reasoning: true,
        input: ["text", "image"] as Array<"text" | "image">,
        contextWindow: 200000,
        maxTokens: 65536,
      };
      models.push({
        id: modelId,
        name: explicit?.name ?? modelId,
        api: explicit?.api ?? api,
        reasoning: explicit?.reasoning ?? defaults.reasoning,
        input: explicit?.input ?? defaults.input,
        contextWindow: explicit?.contextWindow ?? defaults.contextWindow,
        maxTokens: explicit?.maxTokens ?? defaults.maxTokens,
        ...(explicit?.compat ? { compat: explicit.compat } : {}),
      });
      modelsConfigured.push(`${prov}/${modelId}`);
    }

    const cleanProvider: PiProviderSpec = {
      ...(src.baseUrl ? { baseUrl: src.baseUrl } : {}),
      api,
      ...(src.apiKey ? { apiKey: src.apiKey } : {}),
      ...(src.headers ? { headers: src.headers } : {}),
      ...(typeof src.authHeader === "boolean" ? { authHeader: src.authHeader } : {}),
      models,
    };
    outProviders[prov] = cleanProvider;
  }

  const modelsJsonPath = join(agentDir, "models.json");
  writeFileSync(modelsJsonPath, JSON.stringify({ providers: outProviders }, null, 2), "utf8");

  activeRuntime = {
    piBin,
    agentDir,
    modelsJsonPath,
    providersLoaded: Object.keys(outProviders),
    modelsConfigured,
  };
  return activeRuntime;
}
