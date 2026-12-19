import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { QuestionCard } from '../QuestionCard';
import { AssessmentQuestion } from '../../types/readiness.types';

// Synthetic question — not from the real bank, no real user data.
const choice: AssessmentQuestion = {
  id: 'test:q1',
  questionKey: 'q1',
  category: 'reciprocity',
  format: 'situational',
  prompt: 'A friend shares some news. What do you usually do?',
  multi: false,
  order: 0,
  options: [
    { id: 'a', label: 'Ask a follow-up question', theme: 'x' },
    { id: 'b', label: 'Share something similar', theme: 'y' },
  ],
};

describe('QuestionCard', () => {
  it('renders the prompt and every option, without showing themes or scores', () => {
    render(
      <QuestionCard question={choice} selected={[]} reflection="" onToggle={jest.fn()} onReflectionChange={jest.fn()} />,
    );
    expect(screen.getByText(choice.prompt)).toBeTruthy();
    expect(screen.getByText('Ask a follow-up question')).toBeTruthy();
    expect(screen.getByText('Share something similar')).toBeTruthy();
    expect(screen.queryByText(/score|points/i)).toBeNull();
  });

  it('reports the tapped option and marks the selected one as checked', () => {
    const onToggle = jest.fn();
    render(
      <QuestionCard question={choice} selected={['b']} reflection="" onToggle={onToggle} onReflectionChange={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('option-a'));
    expect(onToggle).toHaveBeenCalledWith('a');
    expect(screen.getByTestId('option-b').props.accessibilityState).toEqual({ checked: true });
  });

  it('shows a private, optional text box for reflection questions', () => {
    const onReflectionChange = jest.fn();
    render(
      <QuestionCard
        question={{ ...choice, format: 'reflection', options: [] }}
        selected={[]}
        reflection=""
        onToggle={jest.fn()}
        onReflectionChange={onReflectionChange}
      />,
    );
    expect(screen.getByText(/Optional/)).toBeTruthy();
    fireEvent.changeText(screen.getByTestId('reflection-input'), 'hello');
    expect(onReflectionChange).toHaveBeenCalledWith('hello');
  });
});
