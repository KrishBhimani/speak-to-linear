import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { RecordButton } from '../../components/RecordButton';

describe('RecordButton', () => {
  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<RecordButton onPress={onPress} isRecording={false} />);
    fireEvent.press(getByTestId('record-button'));
    expect(onPress).toHaveBeenCalled();
  });

  it('shows "Tap to Stop" label when isRecording is true', () => {
    const { getByTestId } = render(<RecordButton onPress={jest.fn()} isRecording={true} />);
    expect(getByTestId('record-label').props.children).toBe('Tap to Stop');
  });

  it('shows "Tap to Record" label when idle', () => {
    const { getByTestId } = render(<RecordButton onPress={jest.fn()} isRecording={false} />);
    expect(getByTestId('record-label').props.children).toBe('Tap to Record');
  });
});
