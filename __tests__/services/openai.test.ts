/**
 * @jest-environment node
 */
jest.mock('../../constants/config', () => ({
  CONFIG: {
    LINEAR_API_KEY: 'test-linear-key',
    LINEAR_TEAM_ID: 'test-team-id',
    LINEAR_ENDPOINT: 'https://api.linear.app/graphql',
    WHISPER_ENDPOINT: 'https://api.openai.com/v1/audio/transcriptions',
    OPENAI_API_KEY: 'test-openai-key',
  },
}));

jest.mock('openai', () => {
  const mockChatCreate = jest.fn();
  const MockOpenAI: any = jest.fn().mockImplementation(() => ({
    chat: { completions: { create: mockChatCreate } },
  }));
  MockOpenAI.__mockChatCreate = mockChatCreate;
  return { __esModule: true, default: MockOpenAI };
});

jest.mock('langfuse', () => ({
  __esModule: true,
  Langfuse: jest.fn().mockImplementation(() => ({
    trace: jest.fn(),
    flushAsync: jest.fn().mockResolvedValue(undefined),
  })),
  observeOpenAI: jest.fn((client: unknown) => client),
}));

global.fetch = jest.fn();

import OpenAIMock from 'openai';
import { transcribeAudio, parseTasks } from '../../services/openai';
import type { LinearProject } from '../../types';

const mockChatCreate = (OpenAIMock as unknown as { __mockChatCreate: jest.Mock }).__mockChatCreate;

const projects: LinearProject[] = [
  { id: 'p1', name: 'Backend' },
  { id: 'p2', name: 'Docs' },
];

beforeEach(() => jest.clearAllMocks());

describe('transcribeAudio', () => {
  it('posts to Whisper endpoint and returns transcript text', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ text: 'Fix login bug and update docs' }),
    });
    const result = await transcribeAudio('file:///recordings/audio.m4a');
    expect(result).toBe('Fix login bug and update docs');
    const [url, options] = (fetch as jest.Mock).mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/audio/transcriptions');
    expect(options.method).toBe('POST');
    expect(options.headers['Authorization']).toBe('Bearer test-openai-key');
  });

  it('throws on non-ok response', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: { message: 'Invalid audio' } }),
    });
    await expect(transcribeAudio('file:///bad.m4a')).rejects.toThrow('Invalid audio');
  });
});

describe('parseTasks', () => {
  it('returns parsed tasks from GPT JSON response', async () => {
    mockChatCreate.mockResolvedValueOnce({
      choices: [{
        message: {
          content: JSON.stringify({
            tasks: [
              { title: 'Fix login bug', description: '', project_id: 'p1', project_name: 'Backend' },
              { title: 'Update onboarding docs', description: '- [ ] Update copy\n- [ ] Add screenshots', project_id: 'p2', project_name: 'Docs' },
            ],
          }),
        },
      }],
    });
    const tasks = await parseTasks('Fix login bug and update onboarding docs', projects);
    expect(tasks).toHaveLength(2);
    expect(tasks[0]).toMatchObject({ title: 'Fix login bug', description: '', projectId: 'p1', projectName: 'Backend' });
    expect(tasks[1]).toMatchObject({ title: 'Update onboarding docs', description: '- [ ] Update copy\n- [ ] Add screenshots', projectId: 'p2', projectName: 'Docs' });
    expect(tasks[0].id).not.toBe(tasks[1].id);
  });

  it('defaults description to empty string when omitted by model', async () => {
    mockChatCreate.mockResolvedValueOnce({
      choices: [{
        message: {
          content: JSON.stringify({ tasks: [{ title: 'Ship it', project_id: 'p1', project_name: 'Backend' }] }),
        },
      }],
    });
    const tasks = await parseTasks('Ship it', projects);
    expect(tasks[0].description).toBe('');
  });

  it('returns empty array when GPT finds no tasks', async () => {
    mockChatCreate.mockResolvedValueOnce({
      choices: [{ message: { content: JSON.stringify({ tasks: [] }) } }],
    });
    const tasks = await parseTasks('umm nothing really', projects);
    expect(tasks).toEqual([]);
  });
});
