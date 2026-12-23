export type SkillDomain = 'cuda' | 'agents' | 'backend' | 'cloud';

export interface SkillItem {
  name: string;
  domain: SkillDomain;
  detail: string;
  repos: string[];
}

export interface SkillGroup {
  id: SkillDomain;
  title: string;
  subtitle: string;
  items: SkillItem[];
}

/**
 * Strictly non-frontend technical skills extracted directly from
 * github.com/BenjaminVijayaraj5102004 repositories and verified credentials.
 */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'cuda',
    title: 'GPU Kernels & LLM Inference',
    subtitle: 'Bare-metal Turing sm_75 compute, memory hierarchy & quantization',
    items: [
      {
        name: 'CUDA C++17 (sm_75)',
        domain: 'cuda',
        detail: 'Warp-shuffle reductions, shared-memory tiling, vectorized 128-bit loads & SFU intrinsics',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'INT4 / INT8 Quantization (__dp4a)',
        domain: 'cuda',
        detail: 'W4A8 / W8A8 prefill GEMM (2.70 TOPS) & Q4_0/Q4_1 decode GEMV (169 GB/s)',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'FlashAttention & FlashDecoding',
        domain: 'cuda',
        detail: 'Tiled GQA causal prefill & 2-phase Split-KV decode saturating 14 Turing SMs',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'PagedAttention & INT8 KV Cache',
        domain: 'cuda',
        detail: 'Block-paged physical KV memory enabling quantized inference inside 4 GB VRAM',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'RadixCache Prefix Caching',
        domain: 'cuda',
        detail: 'SGLang-style block-aligned prefix matching, edge splitting & LRU eviction',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'CuTe / CUTLASS & cuBLAS',
        domain: 'cuda',
        detail: 'Tensor layout abstractions, coalesced global-to-shared memory & SGEMM comparisons',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'Nsight Compute & Nsight Systems',
        domain: 'cuda',
        detail: 'Hardware roof-line & DRAM traffic profiling (183 → 321 GFLOPS MatMul)',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'C++17 / POSIX mmap / pybind11',
        domain: 'cuda',
        detail: 'Zero-copy .lwq model deserialization, BPE tokenizer & NumPy/GIL-free bindings',
        repos: ['CUDA-learnings'],
      },
      {
        name: 'CMake & Makefile',
        domain: 'cuda',
        detail: 'Native CUDA/C++ multi-target builds, ptxas register audits & CTest suites',
        repos: ['CUDA-learnings'],
      },
    ],
  },
  {
    id: 'agents',
    title: 'AI Agents & Protocols',
    subtitle: 'Hierarchical agent orchestration, tool discovery & model routing',
    items: [
      {
        name: 'Python (3.12+ / 3.14)',
        domain: 'agents',
        detail: 'Async systems engineering, typed domain modeling & custom agent SDKs',
        repos: ['Engineering_Stack', 'software-agent', 'Buddy-agent', 'Web_design_agent', 'Shopping-agent-'],
      },
      {
        name: 'Model Context Protocol (MCP)',
        domain: 'agents',
        detail: 'FastMCP, mcp[cli], langchain-mcp-adapters across stdio, SSE & HTTP transports',
        repos: ['Engineering_Stack', 'software-agent', 'Buddy-agent', 'Web_design_agent', 'MCP'],
      },
      {
        name: 'LangGraph & DeepAgents',
        domain: 'agents',
        detail: '3-tier supervisor/manager/specialist graphs, thread memory & persistent stores',
        repos: ['Engineering_Stack', 'Web_design_agent'],
      },
      {
        name: 'Strands Agents',
        domain: 'agents',
        detail: 'Autonomous pair programming & cloud deployment agent delegation',
        repos: ['Buddy-agent'],
      },
      {
        name: 'BYOM LLM Routing',
        domain: 'agents',
        detail: 'Per-agent model routing across Groq LPUs, local Ollama, AWS Bedrock, OpenAI & Gemini',
        repos: ['Engineering_Stack', 'software-agent', 'Buddy-agent'],
      },
      {
        name: 'HITL Guardrails & LangSmith',
        domain: 'agents',
        detail: 'Role-based tool boundaries, human confirmation hooks & execution trace auditing',
        repos: ['Engineering_Stack', 'Buddy-agent'],
      },
      {
        name: 'n8n Workflow Automation',
        domain: 'agents',
        detail: 'Event-driven multi-step pipeline automation & external tool triggers',
        repos: ['n8n_workflow'],
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend, APIs & Data',
    subtitle: 'Asynchronous REST/GraphQL services, relational storage & CLI systems',
    items: [
      {
        name: 'FastAPI & Starlette',
        domain: 'backend',
        detail: 'Async REST microservices, OAuth2 token routes, OpenAPI specs & streaming responses',
        repos: ['Engineering_Stack', 'software-agent', 'Web_design_agent', 'Shopping-agent-', 'Nutrition-Tracker'],
      },
      {
        name: 'Strawberry GraphQL & gRPC',
        domain: 'backend',
        detail: 'Typed GraphQL resolvers, Protobuf contracts & multi-protocol API generation',
        repos: ['Engineering_Stack', 'Web_design_agent'],
      },
      {
        name: 'PostgreSQL & asyncpg',
        domain: 'backend',
        detail: 'Async connection pools, checkpoint persistence & multi-tenant conversation histories',
        repos: ['Engineering_Stack', 'software-agent', 'Web_design_agent', 'Shopping-agent-'],
      },
      {
        name: 'SQLAlchemy 2.0 Async & Alembic',
        domain: 'backend',
        detail: 'Repository-pattern ORM models & schema version migrations',
        repos: ['software-agent', 'Web_design_agent', 'Shopping-agent-'],
      },
      {
        name: 'Pydantic v2 & Settings',
        domain: 'backend',
        detail: 'Strict schema validation, structured AIOutput contracts & environment configs',
        repos: ['Engineering_Stack', 'software-agent', 'Buddy-agent', 'Web_design_agent'],
      },
      {
        name: 'Scrapy',
        domain: 'backend',
        detail: 'Automated e-commerce crawling spiders feeding ranking & caching pipelines',
        repos: ['Shopping-agent-'],
      },
      {
        name: 'PyJWT & Argon2 (pwdlib)',
        domain: 'backend',
        detail: 'Hardened password hashing & bearer token authentication flows',
        repos: ['software-agent', 'Web_design_agent'],
      },
      {
        name: 'Typer, Rich & prompt_toolkit',
        domain: 'backend',
        detail: 'Interactive terminal REPLs (Antman CLI) & btop++ Braille system telemetry HUDs',
        repos: ['software-agent', 'Buddy-agent'],
      },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud, Containers & Verification',
    subtitle: 'Container orchestration, AWS serverless infrastructure & automated testing',
    items: [
      {
        name: 'Docker & Docker Compose',
        domain: 'cloud',
        detail: 'Multi-stage uv builds & multi-service database/API container stacks',
        repos: ['software-agent', 'Web_design_agent', 'Nutrition-Tracker', 'Software-factory'],
      },
      {
        name: 'AWS (Bedrock, S3, SAM CLI)',
        domain: 'cloud',
        detail: 'Serverless CloudFormation packaging, S3 session storage & Knowledge Base vectors',
        repos: ['Buddy-agent'],
      },
      {
        name: 'OpenTelemetry',
        domain: 'cloud',
        detail: 'Distributed execution tracing, latency telemetry & token metrics',
        repos: ['Buddy-agent'],
      },
      {
        name: 'Pytest & pytest-asyncio',
        domain: 'cloud',
        detail: '156+ automated unit, async integration & coverage test suites',
        repos: ['Engineering_Stack', 'software-agent', 'Web_design_agent', 'Nutrition-Tracker'],
      },
      {
        name: 'uv Toolchain',
        domain: 'cloud',
        detail: 'Deterministic lockfiles, multi-version Python environments & fast container builds',
        repos: ['software-agent', 'Buddy-agent', 'Engineering_Stack', 'Web_design_agent', 'MCP'],
      },
    ],
  },
];
