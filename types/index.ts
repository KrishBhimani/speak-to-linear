export interface LinearProject {
  id: string;
  name: string;
}

export interface ParsedTask {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectName: string;
}

export interface CreatedIssue {
  id: string;
  identifier: string;
  title: string;
  url: string;
}

export type AppStatus =
  | 'idle'
  | 'recording'
  | 'transcribing'
  | 'parsing'
  | 'ready'
  | 'creating'
  | 'done'
  | 'error';
