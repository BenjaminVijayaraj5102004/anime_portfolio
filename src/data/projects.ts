export type ProjectCategory = 'cuda' | 'agents' | 'backend';

export interface ProjectItem {
  id: string;
  title: string;
  repoName: string;
  repoUrl: string;
  category: ProjectCategory;
  categoryLabel: string;
  featured?: boolean;
  summary: string;
  architecture: string;
  metrics: { label: string; value: string }[];
  highlights: string[];
  techStack: string[];
  defaultStars: number;
  lastUpdated: string;
}

export const PROJECT_CATEGORIES: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Systems' },
  { id: 'cuda', label: 'CUDA & Inference' },
  { id: 'agents', label: 'Multi-Agent & MCP' },
  { id: 'backend', label: 'Backend & Pipelines' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'lightweight-inference-engine',
    title: 'Lightweight CUDA Inference Engine',
    repoName: 'CUDA-learnings',
    repoUrl:
      'https://github.com/BenjaminVijayaraj5102004/CUDA-learnings/tree/main/lightWeight_inference_engine',
    category: 'cuda',
    categoryLabel: 'CUDA & Inference',
    featured: true,
    summary:
      'Custom INT4/INT8 quantized LLM inference runtime engineered from scratch in CUDA C++17 and POSIX mmap C++ for NVIDIA Turing (sm_75, 4 GB VRAM, no Tensor Cores).',
    architecture:
      'Decouples prefill and decode kernels around native __dp4a 4-way INT8 dot products, vectorized 128-bit coalesced loads, INT8 Paged KV Cache, Split-KV FlashDecoding, SGLang-style RadixCache prefix reuse, and pybind11 Python bindings.',
    metrics: [
      { label: 'W4A8 Prefill GEMM', value: '2.70 TOPS (0.80 ms)' },
      { label: 'Q4_0 Decode GEMV', value: '169 GB/s (0.056 ms)' },
      { label: 'Split-KV FlashDecoding', value: '0.065 ms' },
      { label: 'FlashAttention Prefill', value: '0.34 ms' },
    ],
    highlights: [
      'Quantized W4A8/W8A8 prefill GEMM (64×64×32 shared/register tiling) & bandwidth-saturated warp-per-row Q4_0/Q4_1 decode GEMV',
      '2-phase Split-KV FlashDecoding saturating GTX 1650’s 14 Streaming Multiprocessors with cosine similarity 1.0',
      'SGLang-style block-aligned Radix Tree prefix caching (RadixCache) with LRU eviction & zero-scratch Radix Top-K/Top-P GPU sampler',
      'Self-contained POSIX open/mmap .lwq v2 serializer + C++17 BPE tokenizer + pybind11 _lw_engine extension (CMake & Makefile)',
    ],
    techStack: [
      'CUDA C++17 (sm_75)',
      'INT4/INT8 Quantization (__dp4a)',
      'FlashAttention & FlashDecoding',
      'PagedAttention & INT8 KV Cache',
      'RadixCache',
      'POSIX mmap & C++17',
      'pybind11',
      'CMake & Makefile',
    ],
    defaultStars: 0,
    lastUpdated: '2026-12-21',
  },
  {
    id: 'cuda-kernel-lab',
    title: 'CUDA Kernel & Nsight Profiling Lab',
    repoName: 'CUDA-learnings',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/CUDA-learnings',
    category: 'cuda',
    categoryLabel: 'CUDA & Inference',
    summary:
      'Low-level GPU kernel optimization playground covering CuTe/CUTLASS layouts, shared-memory tiled SGEMM, cuBLAS benchmarks, pinned memory transfers, and Nsight hardware profiling.',
    architecture:
      'Iterative kernel refinement validated with NVIDIA Nsight Compute (.ncu-repz) and Nsight Systems (.nsys-rep) timelines to minimize global DRAM stalls and maximize SM occupancy on Turing.',
    metrics: [
      { label: '32×32 Tiled MatMul', value: '321 GFLOPS' },
      { label: 'Baseline 16×16', value: '183 GFLOPS' },
      { label: 'DRAM Traffic Cut', value: '277 MB → 151 MB' },
    ],
    highlights: [
      '32×32 cooperative __shared__ memory tiling reduced off-chip VRAM traffic nearly in half (277 MB down to 151 MB)',
      'CuTe tensor layouts, coalesced gmem access kernels (01_checkpoint.cu – 04_cutlass_memory.cu), and SGEMM V4 tuning',
      'Full Nsight Compute & Nsight Systems timeline captures comparing naive vs. tiled GPU execution',
    ],
    techStack: [
      'CUDA C++',
      'CuTe / CUTLASS',
      'cuBLAS',
      'Nsight Compute (ncu)',
      'Nsight Systems (nsys)',
      'C++ / Makefile',
    ],
    defaultStars: 0,
    lastUpdated: '2026-12-21',
  },
  {
    id: 'engineering-stack-sdk',
    title: 'EngineeringStack SDK',
    repoName: 'Engineering_Stack',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/Engineering_Stack',
    category: 'agents',
    categoryLabel: 'Multi-Agent & MCP',
    featured: true,
    summary:
      'Hierarchical 3-tier multi-agent engineering SDK built on LangGraph and DeepAgents with session memory, persistent disk stores, dynamic MCP tool discovery, and BYOM routing.',
    architecture:
      'A supervisor Main Agent delegates across Helper, Database, API, and MCP managers down to domain specialists (RDBMS, NoSQL, Redis, REST, GraphQL, gRPC, SOAP) guarded by an automated Code Reviewer gate.',
    metrics: [
      { label: 'Automated Suite', value: '156 Passed' },
      { label: 'Agent Tiers', value: '3-Tier Hierarchy' },
      { label: 'MCP Transports', value: 'stdio · SSE · HTTP' },
    ],
    highlights: [
      'Zero-code runtime MCP server discovery & automatic domain binding across GitHub, Postgres, and Supabase MCP servers',
      'Dual memory: LangGraph thread session state + persistent /memories/ store for project coding rules',
      'Model-agnostic BYOM adapter supporting Groq, local Ollama, OpenAI, Google Gemini, and Anthropic Claude with sync/stream/astream/batch modes',
    ],
    techStack: [
      'Python 3.12+',
      'LangGraph',
      'DeepAgents',
      'Model Context Protocol (MCP)',
      'PostgreSQL Checkpoint',
      'FastAPI',
      'LangSmith',
      'Pytest',
    ],
    defaultStars: 2,
    lastUpdated: '2026-10-02',
  },
  {
    id: 'software-agent-antman',
    title: 'Software Agent (Antman Code)',
    repoName: 'software-agent',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/software-agent',
    category: 'agents',
    categoryLabel: 'Multi-Agent & MCP',
    summary:
      'Async FastAPI platform and Rich interactive terminal CLI (Antman) powered by the decoupled EngineeringStack SDK for multi-turn database modeling, API scaffolding, and GitHub workflows.',
    architecture:
      'Separates the reasoning engine (engineeringstack package) from an asynchronous SQLAlchemy 2.0 + PostgreSQL 17 persistence layer, Argon2/JWT user isolation, and containerized Compose deployment.',
    metrics: [
      { label: 'ORM & Driver', value: 'SQLAlchemy 2.0 + asyncpg' },
      { label: 'Database', value: 'PostgreSQL 17 + Alembic' },
      { label: 'Security', value: 'Argon2 + JWT' },
    ],
    highlights: [
      'Antman CLI REPL with slash commands (/new, /switch, /history, /github repos/code/file) built with Typer, Rich, and prompt_toolkit',
      'Full OAuth2/JWT conversation isolation with Alembic database migrations and PyGithub code-search integration',
      'Multi-stage Dockerfile via uv + Compose orchestration for PostgreSQL, FastAPI, and MCP tool servers',
    ],
    techStack: [
      'Python 3.12+',
      'FastAPI',
      'SQLAlchemy 2.0 Async',
      'PostgreSQL & asyncpg',
      'Alembic',
      'Argon2 & PyJWT',
      'Docker Compose',
      'Typer & Rich CLI',
    ],
    defaultStars: 1,
    lastUpdated: '2026-11-01',
  },
  {
    id: 'buddy-agent',
    title: 'Buddy Agent',
    repoName: 'Buddy-agent',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/Buddy-agent',
    category: 'agents',
    categoryLabel: 'Multi-Agent & MCP',
    summary:
      'Autonomous pair-programming and AWS cloud infrastructure orchestration system on Python 3.14 and Strands Agents featuring per-agent model routing and a live btop++ tactical terminal HUD.',
    architecture:
      'Routes intents from Buddy Orchestrator to API Manager, GitHub Agent, and AWS SAM CLI Agent over stdio MCP servers, backed by S3/file UUID session memory, Bedrock Knowledge Bases, and HITL approval hooks.',
    metrics: [
      { label: 'Runtime', value: 'Python 3.14 + uv' },
      { label: 'Observability', value: 'OpenTelemetry + LangSmith' },
      { label: 'Governance', value: 'RBAC + HITL Hooks' },
    ],
    highlights: [
      'Per-agent BYOM routing across Groq Cloud LPUs, local Ollama, and AWS Bedrock (Claude 3.7 Sonnet)',
      'AWS SAM CLI MCP deployment automation paired with S3 session state and Bedrock Knowledge Base long-term vector memory',
      'Live Unicode Braille CPU/RSS/network telemetry monitor and 360-degree thread radar via psutil, Rich, and prompt_toolkit',
    ],
    techStack: [
      'Python 3.14',
      'Strands Agents',
      'AWS Bedrock & S3',
      'AWS SAM CLI',
      'Model Context Protocol (MCP)',
      'OpenTelemetry',
      'Groq & Ollama',
      'uv',
    ],
    defaultStars: 0,
    lastUpdated: '2026-09-25',
  },
  {
    id: 'web-design-agent-backend',
    title: 'Multi-Protocol Agent Backend',
    repoName: 'Web_design_agent',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/Web_design_agent',
    category: 'backend',
    categoryLabel: 'Backend & Pipelines',
    summary:
      'Asynchronous multi-agent orchestration backend uniting FastMCP, LangGraph, FastAPI, Strawberry GraphQL, and PostgreSQL with full pytest-asyncio coverage.',
    architecture:
      'Combines GraphQL and REST API surfaces over an async PostgreSQL + Alembic persistence layer with FastMCP tool bindings, Argon2/JWT auth, and Docker Compose packaging.',
    metrics: [
      { label: 'API Protocols', value: 'FastAPI + GraphQL' },
      { label: 'MCP Engine', value: 'FastMCP 3.4+' },
      { label: 'Testing', value: 'pytest-cov + asyncio' },
    ],
    highlights: [
      'Strawberry GraphQL + Starlette + FastAPI hybrid endpoint architecture with Pydantic v2 validation',
      'FastMCP server tooling + LangChain/LangGraph multi-provider orchestration (OpenAI, Google GenAI, Ollama)',
      'Async database migrations via Alembic + asyncpg with automated pytest-cov test suites',
    ],
    techStack: [
      'Python 3.14',
      'FastAPI & Starlette',
      'Strawberry GraphQL',
      'FastMCP',
      'LangGraph',
      'PostgreSQL & Alembic',
      'Docker',
      'pytest-asyncio',
    ],
    defaultStars: 1,
    lastUpdated: '2026-07-13',
  },
  {
    id: 'shopping-agent',
    title: 'AI Shopping Assistant Pipeline',
    repoName: 'Shopping-agent-',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/Shopping-agent-',
    category: 'backend',
    categoryLabel: 'Backend & Pipelines',
    summary:
      'Automated e-commerce discovery and budget-ranking backend combining FastAPI, Scrapy spiders, SQLAlchemy, and PostgreSQL.',
    architecture:
      'Sub-agent crawler adapter triggers Scrapy Shopify spiders, normalizes extracted product catalogs into PostgreSQL, and ranks items via configurable budget/occasion heuristics.',
    metrics: [
      { label: 'Crawler', value: 'Scrapy Spiders' },
      { label: 'Storage', value: 'PostgreSQL + SQLAlchemy' },
      { label: 'API Layer', value: 'FastAPI + Uvicorn' },
    ],
    highlights: [
      'Modular crawler adapter running Scrapy extraction against structured store endpoints',
      'PostgreSQL catalog caching with SQLAlchemy ORM models, schemas, and ranking pipelines',
    ],
    techStack: ['Python', 'FastAPI', 'Scrapy', 'PostgreSQL', 'SQLAlchemy'],
    defaultStars: 0,
    lastUpdated: '2026-04-20',
  },
  {
    id: 'messnutri-backend',
    title: 'MessNutri Intelligence Engine',
    repoName: 'Nutrition-Tracker',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/Nutrition-Tracker',
    category: 'backend',
    categoryLabel: 'Backend & Pipelines',
    summary:
      'Decoupled Python FastAPI nutrition intelligence engine computing personalized BMR/TDEE deficits (Mifflin-St Jeor) and parsing hostel mess menus via OCR fuzzy token matching.',
    architecture:
      'Layered OOP domain architecture (repositories, Strategy pattern calculators, FastAPI REST endpoints) containerized via multi-stage Docker & Compose.',
    metrics: [
      { label: 'Domain Engine', value: 'Mifflin-St Jeor OOP' },
      { label: 'Parser', value: 'OCR Fuzzy Tokens' },
      { label: 'Container', value: 'Docker Compose' },
    ],
    highlights: [
      'Strategy-pattern macronutrient calculator mapping Indian hostel staples to ICMR/NIN reference values',
      'Multi-stage Dockerfile & automated Python unit/API integration tests',
    ],
    techStack: ['Python', 'FastAPI', 'Docker & Compose', 'Pytest'],
    defaultStars: 0,
    lastUpdated: '2026-11-01',
  },
  {
    id: 'mcp-n8n-lab',
    title: 'MCP & Workflow Automation Lab',
    repoName: 'MCP',
    repoUrl: 'https://github.com/BenjaminVijayaraj5102004/MCP',
    category: 'agents',
    categoryLabel: 'Multi-Agent & MCP',
    summary:
      'Model Context Protocol implementations connecting local LLMs to structured engineering/product prompts alongside automated n8n orchestration pipelines.',
    architecture:
      'Combines local LLM MCP server bindings in Python (uv) with modular role-prompt registries and event-driven n8n workflow graphs.',
    metrics: [
      { label: 'Protocol', value: 'MCP Local + External' },
      { label: 'Automation', value: 'n8n Workflows' },
      { label: 'Environment', value: 'Python + uv' },
    ],
    highlights: [
      'Structured engineering & architecture prompt modules organized for Model Context Protocol agents',
      'Cross-tool workflow automation pipelines built across MCP and n8n',
    ],
    techStack: ['Model Context Protocol (MCP)', 'Python', 'Local LLMs', 'n8n Automation', 'uv'],
    defaultStars: 0,
    lastUpdated: '2026-04-01',
  },
];
