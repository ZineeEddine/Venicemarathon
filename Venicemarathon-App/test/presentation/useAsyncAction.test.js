import { act, renderHook } from '@testing-library/react-native';
import { AppError, ErrorCode } from '../../core/error/AppError';
import useAsyncAction from '../../presentation/hooks/useAsyncAction';

describe('useAsyncAction', () => {
  test('manages loading state and clears previous error on successful run', async () => {
    const { result } = await renderHook(() => useAsyncAction());

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();

    await act(async () => {
      await result.current.run(async () => {
        throw new AppError({
          code: ErrorCode.INVALID_CREDENTIALS,
          message: 'Identifiants invalides.',
        });
      });
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe('Identifiants invalides.');

    let resolveAction;
    const pending = new Promise((resolve) => {
      resolveAction = resolve;
    });

    let runPromise;
    await act(async () => {
      runPromise = result.current.run(() => pending);
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBeNull();

    await act(async () => {
      resolveAction();
      await runPromise;
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test('prevents duplicate concurrent executions while busy', async () => {
    const { result } = await renderHook(() => useAsyncAction());
    let resolveFirst;
    const firstAction = jest.fn(
      () =>
        new Promise((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const secondAction = jest.fn();

    let firstPromise;
    await act(async () => {
      firstPromise = result.current.run(firstAction);
    });

    await act(async () => {
      await result.current.run(secondAction);
    });

    expect(firstAction).toHaveBeenCalledTimes(1);
    expect(secondAction).not.toHaveBeenCalled();

    await act(async () => {
      resolveFirst();
      await firstPromise;
    });
  });

  test('maps non-AppError exceptions to generic user message', async () => {
    const { result } = await renderHook(() => useAsyncAction());

    await act(async () => {
      await result.current.run(async () => {
        throw new Error('Unexpected crash');
      });
    });

    expect(result.current.error).toBe('Une erreur inattendue est survenue.');
  });
});

