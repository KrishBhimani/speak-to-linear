import { CONFIG } from '../constants/config';
import type { LinearProject, CreatedIssue } from '../types';

async function gql<T>(query: string, variables: Record<string, string | undefined>): Promise<T> {
  const res = await fetch(CONFIG.LINEAR_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: CONFIG.LINEAR_API_KEY,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = (await res.json()) as { data: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}

export async function fetchProjects(teamId: string): Promise<LinearProject[]> {
  const query = `
    query Projects($teamId: ID!) {
      projects(filter: { accessibleTeams: { some: { id: { eq: $teamId } } } }, first: 100) {
        nodes { id name }
      }
    }
  `;
  const data = await gql<{ projects: { nodes: LinearProject[] } }>(query, { teamId });
  return data.projects.nodes;
}

export async function fetchTodoStateId(teamId: string): Promise<string | null> {
  const query = `
    query TeamStates($teamId: ID!) {
      workflowStates(filter: { team: { id: { eq: $teamId } }, type: { eq: "unstarted" } }, first: 10) {
        nodes { id name position }
      }
    }
  `;
  const data = await gql<{ workflowStates: { nodes: Array<{ id: string; name: string; position: number }> } }>(
    query,
    { teamId },
  );
  const nodes = data.workflowStates.nodes;
  if (nodes.length === 0) return null;
  const todo = nodes.find((n) => n.name.toLowerCase() === 'todo') ?? nodes.sort((a, b) => a.position - b.position)[0];
  return todo.id;
}

export async function createIssue(
  title: string,
  teamId: string,
  projectId: string,
  stateId?: string,
  description?: string,
): Promise<CreatedIssue> {
  const query = `
    mutation IssueCreate(
      $title: String!,
      $teamId: String!,
      $projectId: String!,
      $stateId: String,
      $description: String
    ) {
      issueCreate(input: {
        title: $title,
        teamId: $teamId,
        projectId: $projectId,
        stateId: $stateId,
        description: $description
      }) {
        success
        issue { id identifier title url }
      }
    }
  `;
  const variables: Record<string, string | undefined> = {
    title,
    teamId,
    projectId,
    stateId,
    description: description && description.trim() ? description : undefined,
  };
  const data = await gql<{ issueCreate: { success: boolean; issue: CreatedIssue } }>(query, variables);
  if (!data.issueCreate.success) throw new Error('Failed to create issue');
  return data.issueCreate.issue;
}
