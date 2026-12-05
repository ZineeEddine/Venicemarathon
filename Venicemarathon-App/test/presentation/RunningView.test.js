import React from 'react';
import { Alert, Linking } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

import { runUseCases } from '../../di/container';
import useRunTracker from '../../presentation/hooks/useRunTracker';
import RunningView from '../../presentation/components/RunningView';

jest.mock('../../di/container', () => ({
  runUseCases: {
    create: { execute: jest.fn() },
  },
}));

jest.mock('../../presentation/hooks/useRunTracker', () => jest.fn());

const makeTracker = (overrides = {}) => ({
  permission: 'granted',
  requestPermission: jest.fn(),
  status: 'idle',
  position: { latitude: 45.4408, longitude: 12.3155 },
  path: [],
  distance: 0,
  elapsedMs: 0,
  openSession: jest.fn(),
  start: jest.fn(),
  stop: jest.fn(),
  reset: jest.fn(),
  ...overrides,
});

describe('RunningView', () => {
  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(Linking, 'openSettings').mockImplementation(() => Promise.resolve());
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders loading indicator while permission is loading', async () => {
    useRunTracker.mockReturnValue(makeTracker({ permission: 'loading' }));

    await render(<RunningView onSessionChange={jest.fn()} />);

    expect(screen.queryByText('Commencer un run')).toBeNull();
    expect(screen.queryByText('Localisation nécessaire')).toBeNull();
  });

  test('renders permission denied card and wires retry and settings actions', async () => {
    const tracker = makeTracker({ permission: 'denied' });
    useRunTracker.mockReturnValue(tracker);

    await render(<RunningView onSessionChange={jest.fn()} />);

    expect(screen.getByText('Localisation nécessaire')).toBeTruthy();

    await fireEvent.press(screen.getByText('Autoriser'));
    expect(tracker.requestPermission).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText('Ouvrir les réglages'));
    expect(Linking.openSettings).toHaveBeenCalledTimes(1);
  });

  test('disables start button until GPS position is found, then allows opening session', async () => {
    const noGps = makeTracker({ position: null });
    useRunTracker.mockReturnValue(noGps);
    const onSessionChange = jest.fn();

    const { rerender } = await render(<RunningView onSessionChange={onSessionChange} />);
    expect(screen.getByText('Recherche du signal GPS…')).toBeTruthy();
    expect(onSessionChange).toHaveBeenCalledWith(false);

    const withGps = makeTracker();
    useRunTracker.mockReturnValue(withGps);
    await rerender(<RunningView onSessionChange={onSessionChange} />);

    await fireEvent.press(screen.getByText('Commencer un run'));
    expect(withGps.openSession).toHaveBeenCalledTimes(1);
  });

  test('manages active session controls, keep-awake, and resets on unmount', async () => {
    const readyTracker = makeTracker({ status: 'ready' });
    useRunTracker.mockReturnValue(readyTracker);
    const onSessionChange = jest.fn();

    const { rerender, unmount } = await render(<RunningView onSessionChange={onSessionChange} />);
    expect(onSessionChange).toHaveBeenCalledWith(true);

    await fireEvent.press(screen.getByText('Start'));
    expect(readyTracker.start).toHaveBeenCalledTimes(1);

    const runningTracker = makeTracker({
      status: 'running',
      distance: 1250,
      elapsedMs: 65000,
      path: [
        { latitude: 45.4408, longitude: 12.3155 },
        { latitude: 45.4418, longitude: 12.3155 },
      ],
    });
    useRunTracker.mockReturnValue(runningTracker);
    await rerender(<RunningView onSessionChange={onSessionChange} />);

    expect(screen.getByText('00:01:05')).toBeTruthy();
    expect(screen.getByText('1.25 km')).toBeTruthy();
    expect(activateKeepAwakeAsync).toHaveBeenCalledWith('run');

    await fireEvent.press(screen.getByText('Stop'));
    expect(runningTracker.stop).toHaveBeenCalledTimes(1);

    await unmount();
    expect(deactivateKeepAwake).toHaveBeenCalledWith('run');
    expect(onSessionChange).toHaveBeenCalledWith(false);
  });

  test('saves paused run via runUseCases.create and resets after confirming alert', async () => {
    const tracker = makeTracker({
      status: 'paused',
      distance: 540.4,
      elapsedMs: 125900,
    });
    useRunTracker.mockReturnValue(tracker);
    runUseCases.create.execute.mockResolvedValue({ id: 'run-99' });

    await render(<RunningView onSessionChange={jest.fn()} />);

    expect(screen.getByText('00:02:05')).toBeTruthy();
    expect(screen.getByText('540 m')).toBeTruthy();

    await fireEvent.press(screen.getByText('Save'));

    await waitFor(() => {
      expect(runUseCases.create.execute).toHaveBeenCalledWith({
        title: null,
        startedAt: expect.any(String),
        endedAt: expect.any(String),
        distanceM: 540,
        durationS: 125,
        caloriesKcal: null,
        points: [],
      });
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      'Run enregistré',
      'Distance : 540 m\nDurée : 00:02:05',
      [{ text: 'OK', onPress: expect.any(Function) }],
    );

    const [, , buttons] = Alert.alert.mock.calls[0];
    buttons[0].onPress();
    expect(tracker.reset).toHaveBeenCalledTimes(1);
  });

  test('shows error alert when saving run fails', async () => {
    const tracker = makeTracker({
      status: 'paused',
      distance: 1500,
      elapsedMs: 300000,
    });
    useRunTracker.mockReturnValue(tracker);
    runUseCases.create.execute.mockRejectedValue(new Error('Serveur indisponible'));

    await render(<RunningView onSessionChange={jest.fn()} />);

    await fireEvent.press(screen.getByText('Save'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Erreur de sauvegarde', 'Serveur indisponible');
    });
    expect(tracker.reset).not.toHaveBeenCalled();
  });
});
