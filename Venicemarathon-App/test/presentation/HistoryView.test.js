import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { runUseCases } from '../../di/container';
import HistoryView from '../../presentation/components/HistoryView';

jest.mock('../../di/container', () => ({
  runUseCases: {
    list: { execute: jest.fn() },
    delete: { execute: jest.fn() },
  },
}));

describe('HistoryView', () => {
  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('shows loading state and then empty state when no runs are returned', async () => {
    let resolveList;
    runUseCases.list.execute.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveList = resolve;
        }),
    );

    await render(<HistoryView />);

    expect(screen.getByText('Chargement des courses...')).toBeTruthy();

    await act(async () => {
      resolveList({ runs: [], limit: 20, offset: 0 });
    });

    await waitFor(() => {
      expect(screen.getByText('Aucune course pour le moment')).toBeTruthy();
    });
  });

  test('renders formatted runs (duration, distance, average speed) and handles delete confirmation', async () => {
    runUseCases.list.execute.mockResolvedValue({
      runs: [
        {
          id: 'run-2',
          startedAt: new Date('2026-05-02T09:00:00.000Z'),
          distanceM: 5000,
          durationS: 1800,
        },
        {
          id: 'run-1',
          startedAt: new Date('2026-05-01T08:00:00.000Z'),
          distanceM: 800,
          durationS: 3720,
        },
      ],
      limit: 20,
      offset: 0,
    });
    runUseCases.delete.execute.mockResolvedValue(undefined);

    await render(<HistoryView />);

    await waitFor(() => {
      expect(screen.getByText('Course 2')).toBeTruthy();
      expect(screen.getByText('Course 1')).toBeTruthy();
    });

    expect(screen.getByText('30min 0s')).toBeTruthy();
    expect(screen.getByText('5.00 km')).toBeTruthy();
    expect(screen.getByText('10.0 km/h')).toBeTruthy();

    expect(screen.getByText('1h 2min')).toBeTruthy();
    expect(screen.getByText('800 m')).toBeTruthy();

    // Press delete on first run ("Course 2", id: 'run-2')
    const deleteButtons = screen.getAllByText('🗑');
    await fireEvent.press(deleteButtons[0]);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Supprimer la course',
      'Veux-tu vraiment supprimer cette course ? Cette action est définitive.',
      expect.any(Array),
    );

    const [, , buttons] = Alert.alert.mock.calls[0];
    const confirmDelete = buttons.find((b) => b.text === 'Supprimer');

    await act(async () => {
      await confirmDelete.onPress();
    });

    expect(runUseCases.delete.execute).toHaveBeenCalledWith('run-2');
    await waitFor(() => {
      expect(screen.queryByText('Course 2')).toBeNull();
    });
    expect(screen.getByText('Course 1')).toBeTruthy();
  });

  test('alerts user when fetching runs fails', async () => {
    runUseCases.list.execute.mockRejectedValue(new Error('Impossible de joindre le serveur.'));

    await render(<HistoryView />);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Erreur', 'Impossible de joindre le serveur.');
    });
    expect(screen.getByText('Aucune course pour le moment')).toBeTruthy();
  });

  test('alerts user when deleting run fails or run has no id', async () => {
    runUseCases.list.execute.mockResolvedValue({
      runs: [
        {
          id: 'run-1',
          startedAt: new Date('2026-05-01T08:00:00.000Z'),
          distanceM: 1000,
          durationS: 300,
        },
        {
          startedAt: null,
          distanceM: 0,
          durationS: 0,
        },
      ],
    });
    runUseCases.delete.execute.mockRejectedValue(new Error('Erreur suppression'));

    await render(<HistoryView />);

    await waitFor(() => {
      expect(screen.getByText('Course 2')).toBeTruthy();
    });

    const deleteButtons = screen.getAllByText('🗑');

    // Run without id
    await fireEvent.press(deleteButtons[1]);
    expect(Alert.alert).toHaveBeenCalledWith('Erreur', 'Identifiant de course introuvable.');

    // Run with id that fails on API delete
    await fireEvent.press(deleteButtons[0]);
    const [, , buttons] = Alert.alert.mock.calls[1];
    const confirmDelete = buttons.find((b) => b.text === 'Supprimer');

    await act(async () => {
      await confirmDelete.onPress();
    });

    expect(Alert.alert).toHaveBeenCalledWith('Erreur', 'Erreur suppression');
    expect(screen.getByText('Course 2')).toBeTruthy();
  });
});
