window.CURRICULUM = {
  blocks: [
    {
      id: "b1", num: "01", range: "Day 01–04", days: 4, title: "PyTorch, math, ML mechanics",
      deliverable: "NumPy softmax / cross-entropy + deliberate leakage fix",
      learn: "PyTorch tensors, shapes, broadcasting, autograd basics, vectors, dot product, matmul, cosine similarity, loss, gradient descent, chain rule, SGD, mini-batches, momentum, Adam, AdamW, overfitting, bias / variance, regularization, softmax, cross-entropy, KL divergence, train / val / test, data leakage, precision / recall / F1.",
      topicGroups: [
        { title: "Tensors & shapes", resources: [0], topics: ["PyTorch tensors", "Shapes", "Broadcasting", "Autograd basics"] },
        { title: "Vectors & matrix math", resources: [1], topics: ["Vectors", "Dot product", "Matmul", "Cosine similarity"] },
        { title: "Loss & gradients", resources: [2, 3], topics: ["Loss", "Gradient descent", "Chain rule"] },
        { title: "Optimizers", resources: [4, 5], topics: ["SGD", "Mini-batches", "Momentum", "Adam", "AdamW"] },
        { title: "Overfitting & regularization", resources: [6, 7], topics: ["Overfitting", "Bias / variance", "Regularization"] },
        { title: "Softmax, cross-entropy & KL", resources: [8, 9, 10], topics: ["Softmax", "Cross-entropy", "KL divergence"] },
        { title: "Evaluation & leakage", resources: [11, 12], topics: ["Train / val / test", "Data leakage", "Precision / recall / F1"] }
      ],
      build: "Write numerically stable NumPy softmax + CE. Train a small classifier, leak test data on purpose, then detect and fix it with before/after metrics.",
      done: "You can write stable softmax / CE from memory and explain the leak.",
      post: "I leaked test data on purpose: 99% became X% after the fix.",
      tasks: ["Understand the core mechanics", "Build + fix the leakage experiment", "Ship repo, README, chart + post"],
      resources: [
        ["Raschka: PyTorch in One Hour", "https://www.sebastianraschka.com/teaching/pytorch-1h"],
        ["3Blue1Brown: Essence of Linear Algebra", "https://www.3blue1brown.com/topics/linear-algebra"],
        ["StatQuest: Gradient Descent, Step-by-Step", "https://www.youtube.com/@statquest/search?query=Gradient%20Descent%20Step-by-Step"],
        ["StatQuest: The Chain Rule", "https://www.youtube.com/@statquest/search?query=The%20Chain%20Rule"],
        ["Ruder: Optimizing Gradient Descent", "https://www.ruder.io/optimizing-gradient-descent"],
        ["AdamW paper", "https://arxiv.org/abs/1711.05101"],
        ["StatQuest: Bias and Variance", "https://www.youtube.com/@statquest/search?query=Machine%20Learning%20Fundamentals%20Bias%20and%20Variance"],
        ["StatQuest: Ridge Regularization", "https://www.youtube.com/@statquest/search?query=Regularization%20Part%201%20Ridge%20L2"],
        ["StatQuest: ArgMax and SoftMax", "https://www.youtube.com/@statquest/search?query=Neural%20Networks%20Part%205%20ArgMax%20SoftMax"],
        ["StatQuest: Cross Entropy", "https://www.youtube.com/@statquest/search?query=Neural%20Networks%20Part%206%20Cross%20Entropy"],
        ["Olah: Visual Information Theory", "https://colah.github.io/posts/2015-09-Visual-Information/"],
        ["scikit-learn: common pitfalls", "https://scikit-learn.org/stable/common_pitfalls.html"],
        ["scikit-learn: metrics and scoring", "https://scikit-learn.org/stable/modules/model_evaluation.html"]
      ]
    },
    {
      id: "b2", num: "02", range: "Day 05–10", days: 6, title: "Neural nets and backprop",
      deliverable: "micrograd from scratch",
      learn: "Neurons, MLP, nonlinearities, training as gradient descent on a cost function, backprop intuition, computation graphs, autograd from scratch, gradient-check autograd against PyTorch, how training goes wrong in practice.",
      topicGroups: [
        { title: "Neurons, MLPs & nonlinearities", resources: [0, 3], topics: ["Neurons", "MLP", "Nonlinearities"] },
        { title: "Training as gradient descent", resources: [1], topics: ["Gradient descent", "Cost functions"] },
        { title: "Backprop intuition", resources: [2, 3], topics: ["Backpropagation", "Gradient flow"] },
        { title: "Computation graphs & autograd", resources: [4], topics: ["Computation graphs", "Autograd from scratch"] },
        { title: "Gradient checking", resources: [4, 5], topics: ["Gradient checks against PyTorch"] },
        { title: "Debugging training", resources: [6], topics: ["How training goes wrong", "Diagnostics"] }
      ],
      build: "Build micrograd: Value class, autograd, and a small MLP. Gradient-check it against PyTorch.",
      done: "You can derive backward for add, mul, tanh, and explain why gradients accumulate with +=.",
      post: "Built autograd in ~100 lines. Backprop is just a graph walk.",
      tasks: ["Trace a computation graph", "Build + gradient-check micrograd", "Ship repo, README + post"],
      resources: [
        ["3Blue1Brown: But what is a neural network?", "https://www.3blue1brown.com/topics/neural-networks"],
        ["3Blue1Brown: Gradient descent, how neural networks learn", "https://www.3blue1brown.com/topics/neural-networks"],
        ["3Blue1Brown: What is backpropagation really doing?", "https://www.3blue1brown.com/topics/neural-networks"],
        ["StatQuest: Neural Networks Parts 1–2", "https://www.youtube.com/@statquest/search?query=StatQuest%20Neural%20Networks%20Part%201%20Part%202"],
        ["Karpathy: micrograd", "https://www.youtube.com/watch?v=VMj-3S1tku0"],
        ["Raschka: PyTorch in One Hour", "https://www.sebastianraschka.com/teaching/pytorch-1h"],
        ["Karpathy: A Recipe for Training Neural Networks", "http://karpathy.github.io/2019/04/25/recipe/"]
      ]
    },
    {
      id: "b3", num: "03", range: "Day 11–15", days: 5, title: "Pre-transformer LMs and diagnostics",
      deliverable: "makemore 1–3 + gradient health plots",
      learn: "Language modeling as next-token prediction, bigram LM, NLL loss, sampling, embeddings, MLP language model, train / dev / test splits for LMs, initialization, saturation (tanh), vanishing gradients, BatchNorm, activation / gradient health, why RNN / seq2seq models hit a bottleneck, attention.",
      topicGroups: [
        { title: "Language modeling basics", resources: [0], topics: ["Next-token prediction", "Bigram LM", "NLL loss", "Sampling"] },
        { title: "Embeddings & MLP language models", resources: [1, 2], topics: ["Embeddings", "Word2vec intuition", "MLP LM", "Train / dev / test splits"] },
        { title: "Training diagnostics", resources: [3], topics: ["Initialization", "Tanh saturation", "Vanishing gradients", "BatchNorm", "Activation & gradient health"] },
        { title: "Why attention", resources: [4], topics: ["RNN / seq2seq bottleneck", "Attention"] }
      ],
      build: "Make a makemore-style generator on your own dataset. Plot activation / gradient histograms and repair a bad-initialization loss.",
      done: "You can explain expected initial loss, tanh saturation, and why attention was invented.",
      post: "Why my loss started at X instead of ln(vocab).",
      tasks: ["Build bigram + MLP language model", "Plot and repair gradient health", "Ship repo, README + post"],
      resources: [
        ["Karpathy: makemore Part 1", "https://karpathy.ai/zero-to-hero.html"],
        ["Karpathy: makemore Part 2", "https://www.youtube.com/watch?v=TCH_1BHY58I"],
        ["The Illustrated Word2vec", "https://jalammar.github.io/illustrated-word2vec/"],
        ["Karpathy: makemore Part 3", "https://youtu.be/P6sfmUTpUmc"],
        ["Alammar: seq2seq with attention", "https://jalammar.github.io/visualizing-neural-machine-translation-mechanics-of-seq2seq-models-with-attention"]
      ]
    },
    {
      id: "b4", num: "04", range: "Day 16–25", days: 10, title: "Transformers and mini-GPT",
      deliverable: "Mini-GPT from scratch",
      learn: "What a GPT is, big picture, embeddings, attention, Q / K / V, scaled dot-product, multi-head attention, decoder-only specifics, causal mask, next-token generation, self-attention, positional embeddings, residual connections, LayerNorm, MLP block, decoder block, training loop, AdamW, LR warmup, cosine decay, gradient clipping, greedy generation, beam search, temperature, top-k, top-p, full pretraining to post-training pipeline.",
      topicGroups: [
        { title: "GPT overview & embeddings", resources: [0], topics: ["What a GPT is", "Big picture", "Embeddings"] },
        { title: "Attention mechanics", resources: [1, 2], topics: ["Self-attention", "Q / K / V", "Scaled dot-product", "Multi-head attention"] },
        { title: "Decoder-only specifics", resources: [3], topics: ["Decoder-only models", "Causal mask", "Next-token generation"] },
        { title: "Transformer anatomy", resources: [2, 3], topics: ["Positional embeddings", "Residual connections", "LayerNorm", "MLP block", "Decoder block"] },
        { title: "Build a GPT", resources: [4], topics: ["Self-attention", "Causal mask", "Multi-head", "Positional embeddings", "Residual connections", "LayerNorm", "MLP block", "Decoder block", "Training loop"] },
        { title: "Training stability", resources: [5], topics: ["AdamW", "LR warmup", "Cosine decay", "Gradient clipping"] },
        { title: "Sampling & decoding", resources: [6], topics: ["Greedy generation", "Beam search", "Temperature", "Top-k", "Top-p"] },
        { title: "Full-pipeline view (optional)", resources: [7], topics: ["Pretraining → post-training", "LLM deep dive"] }
      ],
      build: "Train a mini-GPT on a small corpus. Explain every tensor shape and causal mask. Run head-count and context-length ablations.",
      done: "You can write multi-head causal attention from memory with shapes.",
      post: "Attention + causal mask explained with shapes, a tiny diagram, loss curve, and samples.",
      tasks: ["Explain Q/K/V + masks with shapes", "Build + ablate mini-GPT", "Ship repo, README, curves + post"],
      resources: [
        ["3Blue1Brown: But what is a GPT?", "https://www.3blue1brown.com/lessons/gpt"],
        ["3Blue1Brown: Attention step-by-step", "https://www.3blue1brown.com/lessons/attention"],
        ["Alammar: The Illustrated Transformer", "http://jalammar.github.io/illustrated-transformer/"],
        ["Alammar: The Illustrated GPT-2", "https://jalammar.github.io/illustrated-gpt2/"],
        ["Karpathy: Let's build GPT", "https://www.youtube.com/watch?v=kCc8FmEb1nY"],
        ["Raschka: Training Loop Appendix D", "https://github.com/rasbt/LLMs-from-scratch/tree/main/appendix-D"],
        ["Hugging Face: How to generate text", "https://huggingface.co/blog/how-to-generate"],
        ["Karpathy: Deep Dive into LLMs like ChatGPT", "https://youtu.be/7xTGNNLPyMI"]
      ]
    },
    {
      id: "b5", num: "05", range: "Day 26–29", days: 4, title: "Modern architecture",
      deliverable: "BPE + RoPE / RMSNorm / SwiGLU upgrade",
      learn: "Tokenization, UTF-8 bytes, BPE, RoPE, RMSNorm, SwiGLU, GQA / MQA, MLA, MoE, scaling laws, data parallelism, FSDP / ZeRO, tensor parallelism, pipeline parallelism. Implement BPE, RoPE, RMSNorm, SwiGLU; read-only for GQA, MoE, MLA, scaling laws, and parallelism.",
      topicGroups: [
        { title: "Tokenization", resources: [0], topics: ["UTF-8 bytes", "BPE"] },
        { title: "RoPE", resources: [1, 2, 3], topics: ["RoPE", "Rotary embeddings"] },
        { title: "RMSNorm & SwiGLU", resources: [4, 5], topics: ["RMSNorm", "SwiGLU", "RoPE in code"] },
        { title: "Attention variants & MoE", resources: [6, 7, 8, 9], topics: ["GQA / MQA", "MLA", "MoE routing", "Sparse experts"], readOnly: true },
        { title: "Scaling laws", resources: [10, 11, 12], topics: ["Chinchilla", "Compute-optimal training", "Beyond Chinchilla"], readOnly: true },
        { title: "Parallelism", resources: [13, 14], topics: ["Data parallelism", "FSDP / ZeRO", "Tensor parallelism", "Pipeline parallelism"], readOnly: true }
      ],
      build: "Build BPE and compare its token count with a production tokenizer. Upgrade mini-GPT with RoPE + RMSNorm + SwiGLU; compare validation loss. Read-only: GQA, MoE, MLA, scaling laws, parallelism.",
      done: "You can explain relative position in RoPE and why GQA shrinks KV cache.",
      post: "Upgraded my mini-GPT to Llama-style: here is what changed.",
      tasks: ["Implement BPE tokenizer", "Upgrade + compare mini-GPT", "Ship repo, README + post"],
      resources: [
        ["Karpathy: Let's build the GPT Tokenizer", "https://karpathy.ai/zero-to-hero.html"],
        ["EleutherAI: RoPE", "https://blog.eleuther.ai/rotary-embeddings"],
        ["RoPE Clearly Explained", "https://towardsdatascience.com/rope-clearly-explained/"],
        ["RoFormer paper", "https://arxiv.org/abs/2104.09864"],
        ["Raschka: GPT to Llama (RMSNorm, SwiGLU, RoPE)", "https://github.com/rasbt/LLMs-from-scratch/tree/main/ch05/07_gpt_to_llama"],
        ["SwiGLU paper: GLU Variants Improve Transformer", "https://arxiv.org/abs/2002.05202"],
        ["Raschka: The Big LLM Architecture Comparison", "https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison"],
        ["Grootendorst: A Visual Guide to Mixture of Experts", "https://newsletter.maartengrootendorst.com/"],
        ["Raschka: GQA code", "https://github.com/rasbt/LLMs-from-scratch/tree/main/ch04/04_gqa"],
        ["Raschka: MLA code", "https://github.com/rasbt/LLMs-from-scratch/tree/main/ch04/05_mla"],
        ["irhum: Thoughts on Chinchilla", "https://irhum.github.io/blog/chinchilla"],
        ["Chinchilla paper", "https://arxiv.org/abs/2203.15556"],
        ["Beyond Chinchilla-Optimal", "https://arxiv.org/abs/2401.00448"],
        ["Lilian Weng: How to Train Really Large Models on Many GPUs", "https://lilianweng.github.io/posts/2021-09-25-train-large/"],
        ["Hugging Face: Ultra-Scale Playbook", "https://huggingface.co/spaces/nanotron/ultrascale-playbook"]
      ]
    },
    {
      id: "b6", num: "06", range: "Day 30–37", days: 8, title: "Inference and serving",
      deliverable: "KV cache + local benchmark matrix",
      learn: "Prefill vs decode, KV cache memory formula, batching, memory-bound decode, implement a KV cache, TTFT, inter-token latency, tokens / sec, end-to-end latency, quantization, PagedAttention, serving memory, constrained decoding, structured outputs, FlashAttention, speculative decoding.",
      topicGroups: [
        { title: "Inference mechanics", resources: [0], topics: ["Prefill vs decode", "Batching", "Memory-bound decode"] },
        { title: "KV cache", resources: [1], topics: ["KV cache math", "Implement a KV cache"] },
        { title: "Benchmarking", resources: [2], topics: ["TTFT", "Inter-token latency", "Tokens / sec", "End-to-end latency"] },
        { title: "Quantization", resources: [3, 4], topics: ["int8", "int4", "Quality tradeoffs"] },
        { title: "PagedAttention & serving", resources: [5, 6], topics: ["PagedAttention", "Serving memory"] },
        { title: "Structured outputs", resources: [7, 8], topics: ["Constrained decoding", "JSON schema"] },
        { title: "FlashAttention", resources: [9, 10], topics: ["IO-aware attention", "Memory hierarchy"], readOnly: true },
        { title: "Speculative decoding", resources: [11, 12], topics: ["Draft models", "Assisted generation"], readOnly: true },
        { title: "Inference optimization overview", resources: [13], topics: ["Large Transformer model inference optimization"], readOnly: true }
      ],
      build: "Add and verify a KV cache in mini-GPT. Benchmark a local 1.5B–3B model: 200 vs 4,000 input tokens × 2 quantizations. Record TTFT, tokens/sec, RAM, and quality. Read-only: FlashAttention, speculative decoding.",
      done: "You can compute KV cache size by hand and explain memory-bound decode.",
      post: "The benchmark: methodology, table, chart, and what surprised me.",
      tasks: ["Add + verify KV cache", "Run the benchmark matrix", "Ship benchmark, README + flagship post"],
      resources: [
        ["NVIDIA: Mastering LLM Techniques: Inference Optimization", "https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/"],
        ["Raschka: KV cache reference (ch04/03)", "https://github.com/rasbt/LLMs-from-scratch/tree/main/ch04/03_kv-cache"],
        ["NVIDIA: LLM Inference Benchmarking", "https://developer.nvidia.com/blog/llm-benchmarking-fundamental-concepts"],
        ["Visual guide to quantization", "https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-quantization"],
        ["Sam Rose: Quantization from the ground up", "https://ngrok.com/blog/quantization"],
        ["vLLM: PagedAttention", "https://vllm.ai/blog/vllm"],
        ["PagedAttention paper", "https://arxiv.org/abs/2309.06180"],
        ["vLLM: Structured Decoding", "https://vllm.ai/blog/2025-01-14-struct-decode-intro"],
        ["Together AI: Structured Outputs", "https://docs.together.ai/learn/structured-outputs"],
        ["Hugging Face: FlashAttention", "https://huggingface.co/blog/garg-aayush/flash-attention"],
        ["Horace He: Making Deep Learning Go Brrrr From First Principles", "https://horace.io/writing.html"],
        ["NVIDIA: Speculative Decoding", "https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/"],
        ["Hugging Face: Assisted Generation", "https://huggingface.co/blog/assisted-generation"],
        ["Lilian Weng: Large Transformer Model Inference Optimization", "https://lilianweng.github.io/posts/2023-01-10-inference-optimization/"]
      ]
    },
    {
      id: "b7", num: "07", range: "Day 38–43", days: 6, title: "Post-training",
      deliverable: "Verified QLoRA fine-tune vs baseline",
      learn: "SFT, instruction data, chat templates, LoRA, QLoRA, rank, alpha, memory tradeoffs, RLHF mental model, reward model, PPO, DPO, preference tuning without a reward model, RLVR / GRPO, reasoning models, distillation.",
      topicGroups: [
        { title: "SFT & data", resources: [0, 1], topics: ["SFT", "Instruction data", "Chat templates"] },
        { title: "LoRA / QLoRA", resources: [2, 3], topics: ["LoRA", "QLoRA", "Rank & alpha", "Memory tradeoffs"] },
        { title: "RLHF & PPO (mental model)", resources: [4, 9], topics: ["RLHF mental model", "Reward model", "PPO"], readOnly: true },
        { title: "DPO", resources: [5, 6], topics: ["DPO", "Preference tuning without a reward model"] },
        { title: "Reasoning models", resources: [7, 8], topics: ["RLVR / GRPO", "Reasoning models"], readOnly: true },
        { title: "Distillation", resources: [7], topics: ["Distillation"], readOnly: true }
      ],
      build: "LoRA / QLoRA fine-tune a small model on a narrow, verifiable task. Compare baseline and tuned model on a held-out set and document the failures. RLHF/PPO and reasoning models are mental-model only.",
      done: "You can explain LoRA rank / alpha and what DPO optimizes without a reward model.",
      post: "Fine-tuned a small model on X: exact-match A% to B%, and what it broke.",
      tasks: ["Understand SFT, LoRA + DPO", "Run a verified fine-tune comparison", "Ship repo, held-out results + post"],
      resources: [
        ["Karpathy: Deep Dive (post-training sections)", "https://youtu.be/7xTGNNLPyMI"],
        ["Hugging Face: Chat templates", "https://huggingface.co/docs/transformers/en/chat_templating"],
        ["Raschka: Practical LoRA tips", "https://magazine.sebastianraschka.com/p/practical-tips-for-finetuning-llms"],
        ["mlx-lm-lora for Apple Silicon", "https://github.com/Goekdeniz-Guelmez/mlx-lm-lora"],
        ["Hugging Face: RLHF", "https://huggingface.co/blog/rlhf"],
        ["Raschka: DPO notebook", "https://github.com/rasbt/LLMs-from-scratch"],
        ["TRL: DPO Trainer docs", "https://huggingface.co/docs/trl/main/en/dpo_trainer"],
        ["Raschka: Understanding Reasoning LLMs", "https://magazine.sebastianraschka.com/p/understanding-reasoning-llms"],
        ["Grootendorst: A Visual Guide to Reasoning LLMs", "https://newsletter.maartengrootendorst.com/"],
        ["Lambert: RLHF book (reference)", "https://arxiv.org/abs/2504.12501"]
      ]
    },
    {
      id: "b8", num: "08", range: "Day 44–50", days: 7, title: "Retrieval, tools, evals, security",
      deliverable: "50-query eval harness: BM25 vs dense vs hybrid",
      learn: "Embeddings, dense retrieval, cosine similarity, hybrid BM25 + dense, rank fusion, chunk context, reranking, Recall@k, MRR, NDCG, tool schemas, tool calling, structured output, agent patterns, eval harnesses, trace / failure analysis, LLM judges, human labels, prompt injection, threat model.",
      topicGroups: [
        { title: "Embeddings & dense retrieval", resources: [0], topics: ["Embeddings", "Dense retrieval", "Cosine similarity"] },
        { title: "Hybrid search", resources: [1], topics: ["BM25 + dense", "Rank fusion", "Chunk context", "Reranking"] },
        { title: "Retrieval metrics", resources: [2], topics: ["Recall@k", "MRR", "NDCG"] },
        { title: "Tools, structured output & agent patterns", resources: [3, 4, 5], topics: ["Tool schemas", "Tool calling", "Structured output", "Agent patterns"] },
        { title: "Eval harnesses & failure analysis", resources: [6, 7, 8], topics: ["Eval harnesses", "Trace / failure analysis", "Human labels"] },
        { title: "LLM judges", resources: [9], topics: ["LLM-as-a-judge", "Judge calibration"] },
        { title: "Security", resources: [10], topics: ["Prompt injection", "Threat model"] }
      ],
      build: "Compare BM25, dense, and hybrid RRF over your corpus. Label 40–50 queries, measure Recall@k and MRR, then write a one-page threat model.",
      done: "You can distinguish retrieval and generation failures and prove it with numbers.",
      post: "BM25 won on X queries, embeddings on Y, hybrid fixed Z — with a table.",
      tasks: ["Build BM25, dense + hybrid retrieval", "Label queries + run eval harness", "Ship results, threat model + post"],
      resources: [
        ["Willison: Embeddings", "https://simonwillison.net/2023/oct/23/embeddings/"],
        ["Anthropic: Contextual Retrieval", "https://www.anthropic.com/news/contextual-retrieval"],
        ["Weaviate: Retrieval Evaluation Metrics", "https://weaviate.io/blog/retrieval-evaluation-metrics"],
        ["Anthropic: Tool Use", "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview"],
        ["Together AI: Structured Outputs", "https://docs.together.ai/learn/structured-outputs"],
        ["Anthropic: Building Effective Agents", "https://www.anthropic.com/research/building-effective-agents"],
        ["Your AI Product Needs Evals", "https://hamel.dev/blog/posts/evals/"],
        ["AI Evals FAQ", "https://hamel.dev/blog/posts/evals-faq/"],
        ["What We Learned from a Year of Building with LLMs (Parts I–III)", "https://www.oreilly.com/radar/what-we-learned-from-a-year-of-building-with-llms-part-iii-strategy"],
        ["Hamel Husain: Creating an LLM-as-a-Judge", "https://hamel.dev/blog/posts/llm-judge"],
        ["OWASP LLM Top 10 2025", "https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/"]
      ]
    },
    {
      id: "b9", num: "09", range: "Day 51–64", days: 14, title: "Capstone",
      deliverable: "Shipped, benchmarked tool + threat model + system design",
      learn: "System design of an LLM app, context, guardrails, router, cache, observability, reuse the benchmark, eval harness, and threat model from earlier blocks, deploy a demo or one-command install, README with numbers, system design writeup.",
      topicGroups: [
        { title: "System design", resources: [0], topics: ["Context", "Guardrails", "Router", "Cache", "Observability"] },
        { title: "Reuse prior work", resources: [0], topics: ["Benchmark from Block 6", "Eval harness & threat model from Block 8"] },
        { title: "Ship & document", resources: [0], topics: ["Deployed demo", "One-command install", "README with numbers", "System design writeup"] }
      ],
      build: "Ship a tool with retrieval + citations or a real inference workload, structured outputs, evals, latency/cost logging, a threat model, system design for 1,000 users, and a demo.",
      done: "The demo runs with one command or is deployed. README contains numbers and a 2-minute GIF / video.",
      post: "Launch thread + longer writeup, linked from haamid.dev.",
      tasks: ["Choose scope + write system design", "Build, evaluate + document", "Deploy / one-command install + launch"],
      resources: [
        ["Chip Huyen: Building a Generative AI Platform", "https://huyenchip.com/2024/07/25/genai-platform.html"]
      ]
    }
  ],
  artifacts: [
    { id: "a1", day: "Each block", title: "Keep a clear record", desc: "Save the repo, a short README, results, and anything that went wrong." },
    { id: "a2", day: "Day 37", title: "First outreach", desc: "Update your portfolio, pick a few teams you like, and share one useful project." },
    { id: "a3", day: "Day 50", title: "Second outreach", desc: "Add your retrieval and evals project, then practice a two-minute explanation." },
    { id: "a4", day: "Day 64", title: "Capstone ready", desc: "Have the demo, a short system design, and results you can talk through." }
  ]
};
