import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProjectPicker } from '../../components/ProjectPicker';
import type { LinearProject } from '../../types';

const projects: LinearProject[] = [
  { id: 'p1', name: 'Backend' },
  { id: 'p2', name: 'Frontend' },
];

describe('ProjectPicker', () => {
  it('renders all project names when visible', () => {
    const { getByText } = render(
      <ProjectPicker visible={true} projects={projects} selectedId="p1" onSelect={jest.fn()} onClose={jest.fn()} />,
    );
    expect(getByText('Backend')).toBeTruthy();
    expect(getByText('Frontend')).toBeTruthy();
  });

  it('calls onSelect with id and name when a project is tapped', () => {
    const onSelect = jest.fn();
    const { getByText } = render(
      <ProjectPicker visible={true} projects={projects} selectedId="p1" onSelect={onSelect} onClose={jest.fn()} />,
    );
    fireEvent.press(getByText('Frontend'));
    expect(onSelect).toHaveBeenCalledWith('p2', 'Frontend');
  });

  it('calls onClose when backdrop is pressed', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(
      <ProjectPicker visible={true} projects={projects} selectedId="p1" onSelect={jest.fn()} onClose={onClose} />,
    );
    fireEvent.press(getByTestId('picker-backdrop'));
    expect(onClose).toHaveBeenCalled();
  });
});
