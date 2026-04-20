import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TaskCard } from '../../components/TaskCard';
import type { LinearProject, ParsedTask } from '../../types';

const task: ParsedTask = { id: 't1', title: 'Fix login bug', description: '', projectId: 'p1', projectName: 'Backend' };
const projects: LinearProject[] = [{ id: 'p1', name: 'Backend' }, { id: 'p2', name: 'Frontend' }];

describe('TaskCard', () => {
  it('renders task title and project name', () => {
    const { getByDisplayValue, getByText } = render(
      <TaskCard task={task} projects={projects} onUpdate={jest.fn()} onDelete={jest.fn()} />,
    );
    expect(getByDisplayValue('Fix login bug')).toBeTruthy();
    expect(getByText('Backend')).toBeTruthy();
  });

  it('calls onUpdate with new title when text changes', () => {
    const onUpdate = jest.fn();
    const { getByTestId } = render(
      <TaskCard task={task} projects={projects} onUpdate={onUpdate} onDelete={jest.fn()} />,
    );
    fireEvent.changeText(getByTestId('task-title-t1'), 'Updated title');
    expect(onUpdate).toHaveBeenCalledWith('t1', { title: 'Updated title' });
  });

  it('calls onDelete with task id when delete is pressed', () => {
    const onDelete = jest.fn();
    const { getByTestId } = render(
      <TaskCard task={task} projects={projects} onUpdate={jest.fn()} onDelete={onDelete} />,
    );
    fireEvent.press(getByTestId('delete-t1'));
    expect(onDelete).toHaveBeenCalledWith('t1');
  });
});
