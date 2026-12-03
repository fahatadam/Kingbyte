export function accountRequest<T>(
  cancellation: AbortSignal,
  read: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  if (cancellation.aborted) return Promise.reject(new Error('Account request cancelled'));

  const request = new AbortController();
  let timeout: ReturnType<typeof setTimeout>;
  let cancel: () => void;

  return new Promise<T>((resolve, reject) => {
    cancel = () => {
      request.abort();
      reject(new Error('Account request cancelled'));
    };
    cancellation.addEventListener('abort', cancel, { once: true });
    timeout = setTimeout(() => {
      request.abort();
      reject(new Error('Account request timed out'));
    }, 12000);
    Promise.resolve().then(() => {
      if (request.signal.aborted) throw new Error('Account request cancelled');
      return read(request.signal);
    }).then(resolve, reject);
  }).finally(() => {
    clearTimeout(timeout);
    cancellation.removeEventListener('abort', cancel);
  });
}
