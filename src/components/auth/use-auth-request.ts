import { useRef, useState } from 'react';
import { Keyboard } from 'react-native';

export function useAuthRequest<Action extends string>() {
  const active = useRef(false);
  const [pending, setPending] = useState<Action | null>(null);

  async function run(action: Action, request: () => Promise<void>) {
    if (active.current) return;

    active.current = true;
    setPending(action);
    Keyboard.dismiss();
    try {
      await request();
    } finally {
      active.current = false;
      setPending(null);
    }
  }

  return { pending, run };
}
