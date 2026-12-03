import { AppError, ErrorCode } from '../../core/error/AppError';
import ApiCallHandler from '../../data/remote/ApiCallHandler';

describe('ApiCallHandler', () => {
  test('returns parsed JSON on ok response', async () => {
    const onUnauthorized = jest.fn();
    const handler = new ApiCallHandler({ onUnauthorized });

    const data = await handler.execute(() =>
      Promise.resolve({
        status: 200,
        ok: true,
        text: '{"token":"abc"}',
      }),
    );

    expect(data).toEqual({ token: 'abc' });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  test('throws UNKNOWN AppError when ok response has empty or invalid JSON', async () => {
    const handler = new ApiCallHandler();

    await expect(
      handler.execute(() => Promise.resolve({ status: 200, ok: true, text: '' })),
    ).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.UNKNOWN,
      message: 'Réponse du serveur illisible.',
      status: 200,
    });

    await expect(
      handler.execute(() => Promise.resolve({ status: 200, ok: true, text: '<html>oops</html>' })),
    ).rejects.toMatchObject({
      code: ErrorCode.UNKNOWN,
      status: 200,
    });
  });

  test('triggers onUnauthorized when error code is UNAUTHORIZED', async () => {
    const onUnauthorized = jest.fn().mockResolvedValue(undefined);
    const handler = new ApiCallHandler({ onUnauthorized });

    await expect(
      handler.execute(() =>
        Promise.resolve({
          status: 401,
          ok: false,
          text: JSON.stringify({ code: ErrorCode.UNAUTHORIZED, message: 'Session expirée.' }),
        }),
      ),
    ).rejects.toMatchObject({
      code: ErrorCode.UNAUTHORIZED,
      status: 401,
      message: 'Session expirée.',
    });

    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  test('does not trigger onUnauthorized for INVALID_CREDENTIALS or other errors', async () => {
    const onUnauthorized = jest.fn();
    const handler = new ApiCallHandler({ onUnauthorized });

    await expect(
      handler.execute(() =>
        Promise.resolve({
          status: 401,
          ok: false,
          text: JSON.stringify({
            code: ErrorCode.INVALID_CREDENTIALS,
            message: 'Identifiants invalides.',
          }),
        }),
      ),
    ).rejects.toBeInstanceOf(AppError);

    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
