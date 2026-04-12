export type AIModel = {
  id: string;
  name: string;
  size: string;
  requiredRamGB: number;
  url: string;
  filename: string;
};

export const AVAILABLE_MODELS: AIModel[] = [
  {
    id: 'gemma_1_1_2b_cpu',
    name: 'Gemma 1.1 2B (CPU Optimized)',
    size: '1.3 GB',
    requiredRamGB: 4,
    url: 'https://AWS_BUCKET_URL/gemma-1.1-2b-cpu.bin',
    filename: 'gemma-1.1-2b-cpu.bin', 
  },
  {
    id: 'gemma_1_1_2b_gpu',
    name: 'Gemma 1.1 2B (GPU Optimized)',
    size: '1.3 GB',
    requiredRamGB: 4,
    url: 'https://AWS_BUCKET_URL/gemma-1.1-2b-gpu.bin',
    filename: 'gemma-1.1-2b-gpu.bin', 
  },

  {
    id: 'gemma4_e2b',
    name: 'Gemma 4 E2B (Edge)',
    size: '2.5 GB',
    requiredRamGB: 6,
    url: 'https://AWS_BUCKET_URL/gemma-4-e2b.task', 
    filename: 'gemma-4-e2b.task',
  },
  {
    id: 'gemma4_e4b',
    name: 'Gemma 4 E4B (Edge)',
    size: '5.2 GB',
    requiredRamGB: 8,
    url: 'https://AWS_BUCKET_URL/gemma-4-e4b.task',
    filename: 'gemma-4-e4b.task',
  },

  {
    id: 'llama3_1b',
    name: 'Llama 3.2 (1B Q4)',
    size: '0.8 GB',
    requiredRamGB: 3,
    url: 'https://AWS_BUCKET_URL/llama-3.2-1b-q4.gguf',
    filename: 'llama-3.2-1b-q4.gguf',
  },
  {
    id: 'llama3_3b',
    name: 'Llama 3.2 (3B Q4)',
    size: '2.0 GB',
    requiredRamGB: 4,
    url: 'https://AWS_BUCKET_URL/llama-3.2-3b-q4.gguf',
    filename: 'llama-3.2-3b-q4.gguf',
  },

  {
    id: 'phi3_mini',
    name: 'Microsoft Phi-3.5 Mini (Q4 GGUF)',
    size: '2.4 GB',
    requiredRamGB: 4,
    url: 'https://AWS_BUCKET_URL/phi3-mini-q4.gguf',
    filename: 'phi3-mini-q4.gguf',
  },
  {
    id: 'qwen_08b',
    name: 'Qwen 2.5 (0.5B Q4 GGUF)',
    size: '0.4 GB', 
    requiredRamGB: 3,
    url: 'https://AWS_BUCKET_URL/qwen-05b-q4.gguf',
    filename: 'qwen-05b-q4.gguf',
  },
  {
    id: 'smollm_17b',
    name: 'SmolLM2 (1.7B Q4 GGUF)',
    size: '1.0 GB',
    requiredRamGB: 4,
    url: 'https://AWS_BUCKET_URL/smollm-17b-q4.gguf',
    filename: 'smollm-17b-q4.gguf',
  },
];