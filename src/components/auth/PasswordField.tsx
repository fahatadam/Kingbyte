import type { ComponentProps } from 'react';

import { Input } from '@/components/ui/Input';

type PasswordFieldProps = Omit<ComponentProps<typeof Input>,
  'appearance' | 'autoCapitalize' | 'autoCorrect' | 'leftIcon' | 'rightIcon' | 'secureTextEntry' | 'spellCheck'>;

export function PasswordField(props: PasswordFieldProps) {
  return (
    <Input
      {...props}
      appearance="auth"
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      secureTextEntry
    />
  );
}