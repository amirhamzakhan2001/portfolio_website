// 1 = demonstrated in project or professional experience; 0 = listed skill.
// Keep skills evidence-based rather than assigning proficiency percentages.
export const CAPABILITY_GROUPS = [
  { id: 'backend', label: 'Programming & backend', color: '#2A5BD7', items: [
    ['Python', 1], ['SQL', 1], ['FastAPI', 1], ['REST APIs', 1], ['WebSockets', 0],
    ['Async programming', 0], ['Git', 1], ['Docker', 0], ['Redis', 0],
  ] },
  { id: 'agents', label: 'Generative AI & agentic systems', color: '#B54708', items: [
    ['Generative AI', 1], ['Agentic AI', 1], ['Multi-agent systems', 1],
    ['LangChain', 0], ['LangGraph', 0], ['OpenAI API / SDK', 1],
    ['Prompt engineering', 1], ['Context engineering', 1], ['MCP integrations', 1],
  ] },
  { id: 'retrieval', label: 'RAG & information retrieval', color: '#0E9384', items: [
    ['RAG', 1], ['GraphRAG', 1], ['Embeddings', 1], ['Vector search', 1],
    ['Hybrid search', 1], ['BM25', 1], ['Reciprocal Rank Fusion', 1],
    ['Cross-encoder reranking', 1], ['Qdrant', 1], ['PaddleOCR', 1], ['Docling', 1],
  ] },
  { id: 'voice', label: 'Voice & conversational AI', color: '#7839EE', items: [
    ['Speech-to-text', 1], ['Text-to-speech', 1], ['WebRTC', 0],
    ['Real-time audio streaming', 1], ['Voice cloning', 1], ['ElevenLabs', 1],
    ['Deepgram', 0], ['Sarvam AI', 0], ['Vapi / Retell / Ringg', 1],
  ] },
  { id: 'ml', label: 'ML & data science', color: '#BA2D5B', items: [
    ['PyTorch', 1], ['Scikit-learn', 0], ['Hugging Face Transformers', 1], ['NLP', 1],
    ['Transfer learning', 0], ['Feature engineering', 1], ['Hyperparameter tuning', 0],
    ['Model evaluation', 1], ['OpenCLIP', 1], ['Power BI / Tableau / Excel', 1],
  ] },
  { id: 'evaluation', label: 'AI evaluation & production', color: '#2A5BD7', items: [
    ['LLM evaluation', 1], ['RAGAS', 1], ['AI observability & tracing', 1],
    ['OpenTelemetry', 1], ['Latency & inference optimization', 1], ['LLMOps', 1],
    ['MLOps', 0], ['Adversarial testing', 1], ['Provider failover', 1],
    ['PII masking & access control', 1],
  ] },
]

export const PROFESSIONAL_SKILLS = [
  { name: 'Experimental evaluation', evidence: 'Golden datasets, retrieval benchmarks and adversarial test cases.' },
  { name: 'Technical documentation', evidence: 'Public FEHM documentation and evidence-backed engineering workflows.' },
  { name: 'Structured analysis & feedback', evidence: 'Rubric-aligned assessments and recurring failure analysis at Outlier AI.' },
  { name: 'End-to-end system ownership', evidence: 'Architecture, implementation, evaluation, deployment and monitoring.' },
]
export const CAPABILITY_TOTAL = CAPABILITY_GROUPS.reduce((n, g) => n + g.items.length, 0)
export const CAPABILITY_PROD = CAPABILITY_GROUPS.reduce((n, g) => n + g.items.filter(([, used]) => used).length, 0)
