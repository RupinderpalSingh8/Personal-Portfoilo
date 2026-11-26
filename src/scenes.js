/**
 * Camera order. Facts are taken from the public GitHub repos.
 *
 * Newer work: insert a station in this array (before contact).
 * The path, the reading page, and the station rail all follow this list.
 *
 * Work stations keep Situation / Constraint / Built / Changed,
 * a repo link, and the stack of tools that rises from the plate.
 */

export const links = {
  resume: {
    href: 'https://drive.google.com/file/d/1pO40q9-Zw63SJ8Eo5Si872l1wUmGRLEF/view?usp=sharing',
    label: 'Resume',
    external: true,
  },
  linkedin: {
    href: 'https://www.linkedin.com/in/rupinderpal-singh-98a203288/',
    label: 'LinkedIn',
    external: true,
  },
  github: {
    href: 'https://github.com/RupinderpalSingh8',
    label: 'GitHub',
    external: true,
  },
  phone: {
    href: 'tel:+919463233432',
    label: '+91 94632 33432',
  },
  email: {
    href: 'mailto:rupinderpalsingh022@gmail.com',
    label: 'rupinderpalsingh022@gmail.com',
  },
}

const repo = (name) => `https://github.com/RupinderpalSingh8/${name}`

export const scenes = [
  {
    id: 'arrival',
    nav: 'Arrival',
    kicker: 'TIET, Patiala',
    title: 'Rupinderpal Singh',
    lede: 'AI Engineer. I measure local runtimes, build retrieval systems, and move events through Kafka.',
    hint: 'Scroll to move across the table.',
    stack: ['Python', 'LLMs', 'RAG', 'Kafka'],
  },
  {
    id: 'build',
    nav: 'Work',
    kicker: 'On this site',
    title: 'Three kinds of work.',
    lede: 'Local LLM runtimes measured on real hardware. Retrieval systems that answer from your documents. Kafka pipelines that carry events.',
    stack: ['Local LLMs', 'RAG', 'Pipelines'],
  },
  {
    id: 'airllm',
    nav: 'AirLLM',
    kicker: 'Project',
    title: 'AirLLM vs Ollama',
    lines: [
      {
        label: 'Situation',
        text: 'Two ways to run a model locally, and the answer was not obvious on a CPU-only machine.',
      },
      {
        label: 'Constraint',
        text: 'No NVIDIA GPU. Qwen3 0.6B on both runtimes.',
      },
      {
        label: 'Built',
        text: 'One short prompt through Ollama and AirLLM, with a single OpenTelemetry trace comparing them.',
      },
      {
        label: 'Changed',
        text: 'Ollama keeps the quantized model resident; AirLLM loads one transformer layer at a time. On this machine, AirLLM is slower.',
      },
    ],
    repo: repo('air-llm'),
    stack: ['Python', 'uv', 'Docker', 'Langfuse', 'OpenTelemetry'],
  },
  {
    id: 'rag',
    nav: 'RAG',
    kicker: 'Project',
    title: 'RAG Chatbot',
    lines: [
      {
        label: 'Situation',
        text: 'Answers needed to come from a document collection, not from the model alone.',
      },
      {
        label: 'Constraint',
        text: 'PDF, TXT, and MD files, chunked and embedded, with Ollama llama3.2 for chat.',
      },
      {
        label: 'Built',
        text: 'A Streamlit app that uploads documents, embeds the chunks, and answers with retrieval.',
      },
      {
        label: 'Changed',
        text: 'Questions are answered from the uploaded documents, with sentence-transformers as an embedding fallback and Redis for storage.',
      },
    ],
    repo: repo('RAG_Chatbot'),
    stack: ['Streamlit', 'LangChain', 'Redis', 'Ollama', 'sentence-transformers'],
  },
  {
    id: 'stream',
    nav: 'Streaming',
    kicker: 'Project',
    title: 'Real-Time Streaming Pipeline',
    lines: [
      {
        label: 'Situation',
        text: 'Raw API data arriving continuously, with decisions depending on it.',
      },
      {
        label: 'Constraint',
        text: 'High volume, fault tolerance, and no waiting for a batch job.',
      },
      {
        label: 'Built',
        text: 'An end-to-end Kafka pipeline that ingests, processes, and stores events in real time.',
      },
      {
        label: 'Changed',
        text: 'Events move from the API into Cassandra through Kafka and Spark, orchestrated by Airflow in Docker.',
      },
    ],
    repo: repo('ETE-Real-time-data-streaming'),
    stack: ['Kafka', 'Spark', 'Cassandra', 'Airflow', 'Docker'],
  },
  {
    id: 'kafka',
    nav: 'Food orders',
    kicker: 'Project',
    title: 'Kafka Food Ordering',
    lines: [
      {
        label: 'Situation',
        text: 'A food-ordering backend where services need to talk without blocking each other.',
      },
      {
        label: 'Constraint',
        text: 'Services stay decoupled, messages persist, and parts scale on their own.',
      },
      {
        label: 'Built',
        text: 'An event-driven backend where each service publishes and subscribes through Kafka topics.',
      },
      {
        label: 'Changed',
        text: 'Orders flow asynchronously between services, and new services join by subscribing to the topics they need.',
      },
    ],
    repo: repo('kafka-food-ordering-system'),
    stack: ['Kafka', 'Python', 'Microservices'],
  },
  {
    id: 'pdf',
    nav: 'PDF chat',
    kicker: 'Project',
    title: 'Chat with Multiple PDFs',
    lines: [
      {
        label: 'Situation',
        text: 'Questions spread across more than one PDF at a time.',
      },
      {
        label: 'Constraint',
        text: 'Keep the conversation in context while the answers come from the documents.',
      },
      {
        label: 'Built',
        text: 'A Streamlit app that chats across several PDFs with conversational memory.',
      },
      {
        label: 'Changed',
        text: 'Answers carry the history of the conversation and the content of the uploaded files.',
      },
    ],
    repo: repo('LLM-Chatbot-RAG'),
    stack: ['LLaMA 2', 'LangChain', 'Streamlit'],
  },
  {
    id: 'contact',
    nav: 'Contact',
    kicker: 'Reach me',
    title: 'Contact',
    lede: 'AI Engineer at TIET, Patiala.',
    closing: 'Rupinderpal Singh.',
    contact: true,
    stack: ['Resume', 'LinkedIn', 'GitHub', 'Email'],
  },
]
