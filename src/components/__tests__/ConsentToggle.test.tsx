import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ConsentToggle } from '../ConsentToggle';
import { ConsentItem } from '../../types/readiness.types';

const item: ConsentItem = {
  purpose: 'coach.private',
  title: 'Private coaching',
  description: 'Store goals and check-ins.',
  granted: false,
  available: true,
};

describe('ConsentToggle', () => {
  afterEach(() => jest.restoreAllMocks());

  it('grants consent immediately when switched on', () => {
    const onChange = jest.fn();
    render(<ConsentToggle item={item} onChange={onChange} />);
    fireEvent(screen.getByTestId('consent-coach.private'), 'valueChange', true);
    expect(onChange).toHaveBeenCalledWith('coach.private', true);
  });

  it('asks for confirmation before withdrawing, and only withdraws if confirmed', () => {
    const onChange = jest.fn();
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    render(<ConsentToggle item={{ ...item, granted: true }} onChange={onChange} />);
    fireEvent(screen.getByTestId('consent-coach.private'), 'valueChange', false);

    expect(onChange).not.toHaveBeenCalled();
    const buttons = alert.mock.calls[0][2]!;
    buttons.find((b) => b.style === 'destructive')!.onPress!();
    expect(onChange).toHaveBeenCalledWith('coach.private', false);
  });

  it('disables purposes that are not available yet', () => {
    render(<ConsentToggle item={{ ...item, available: false }} onChange={jest.fn()} />);
    expect(screen.getByText('Not available yet')).toBeTruthy();
    expect(screen.getByTestId('consent-coach.private').props.disabled).toBe(true);
  });
});
