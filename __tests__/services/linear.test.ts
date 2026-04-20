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

import { fetchProjects, createIssue } from '../../services/linear';

global.fetch = jest.fn();

function mockFetch(data: unknown) {
  (fetch as jest.Mock).mockResolvedValueOnce({ json: async () => data });
}

beforeEach(() => jest.clearAllMocks());

describe('fetchProjects', () => {
  it('returns project list from Linear API', async () => {
    mockFetch({
      data: { projects: { nodes: [{ id: 'p1', name: 'Backend' }, { id: 'p2', name: 'Frontend' }] } },
    });
    const projects = await fetchProjects('team-abc');
    expect(projects).toEqual([{ id: 'p1', name: 'Backend' }, { id: 'p2', name: 'Frontend' }]);
    const [url, options] = (fetch as jest.Mock).mock.calls[0];
    expect(url).toBe('https://api.linear.app/graphql');
    expect(options.headers['Authorization']).toBe('test-linear-key');
    expect(JSON.parse(options.body).variables.teamId).toBe('team-abc');
  });

  it('throws when response contains errors', async () => {
    mockFetch({ errors: [{ message: 'Unauthorized' }] });
    await expect(fetchProjects('team-abc')).rejects.toThrow('Unauthorized');
  });
});

describe('createIssue', () => {
  it('returns created issue on success', async () => {
    mockFetch({
      data: {
        issueCreate: {
          success: true,
          issue: { id: 'i1', identifier: 'PROJ-42', title: 'Fix bug', url: 'https://linear.app/x/issue/PROJ-42' },
        },
      },
    });
    const issue = await createIssue('Fix bug', 'team-abc', 'p1');
    expect(issue).toEqual({ id: 'i1', identifier: 'PROJ-42', title: 'Fix bug', url: 'https://linear.app/x/issue/PROJ-42' });
    const [, options] = (fetch as jest.Mock).mock.calls[0];
    const body = JSON.parse(options.body);
    expect(body.variables.title).toBe('Fix bug');
    expect(body.variables.teamId).toBe('team-abc');
    expect(body.variables.projectId).toBe('p1');
  });

  it('throws when issueCreate.success is false', async () => {
    mockFetch({ data: { issueCreate: { success: false, issue: null } } });
    await expect(createIssue('Fix bug', 'team-abc', 'p1')).rejects.toThrow('Failed to create issue');
  });
});
