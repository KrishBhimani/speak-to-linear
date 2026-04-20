export const CONFIG = {
  LINEAR_API_KEY: process.env.EXPO_PUBLIC_LINEAR_API_KEY!,
  LINEAR_TEAM_ID: process.env.EXPO_PUBLIC_LINEAR_TEAM_ID!,
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY!,
  LINEAR_ENDPOINT: 'https://api.linear.app/graphql',
  WHISPER_ENDPOINT: 'https://api.openai.com/v1/audio/transcriptions',
  LANGFUSE_PUBLIC_KEY: process.env.EXPO_PUBLIC_LANGFUSE_PUBLIC_KEY,
  LANGFUSE_SECRET_KEY: process.env.EXPO_PUBLIC_LANGFUSE_SECRET_KEY,
  LANGFUSE_HOST: process.env.EXPO_PUBLIC_LANGFUSE_HOST ?? 'https://cloud.langfuse.com',
} as const;
