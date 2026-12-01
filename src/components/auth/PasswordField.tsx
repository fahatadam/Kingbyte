import { Eye, EyeOff, LockKeyhole } from 'lucide-react-native';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Input } from '@/components/ui/Input';
import { BrandPalette } from '@/constants/theme';

type PasswordFieldProps = Omit<ComponentProps<typeof Input>,
  'appearance' | 'autoCapitalize' | 'autoCorrect' | 'leftIcon' | 'rightIcon' | 'secureTextEntry' | 'spellCheck'>;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const label = props.label?.toLowerCase() ?? 'password';

  return (
    <Input
      {...props}
      appearance="auth"
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      secureTextEntry={!visible}
      leftIcon={<LockKeyhole size={18} color={BrandPalette.muted} />}
      rightIcon={(
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${label}`}
          disabled={props.editable === false}
          onPress={() => setVisible((value) => !value)}
          style={({ pressed }) => [styles.visibility, pressed && styles.pressed]}>
          <Icon size={19} color={visible ? BrandPalette.cyan : BrandPalette.muted} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  visibility: {
    minWidth: 44,
    minHeight: 44,
    marginRight: -7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
  pressed: {
    backgroundColor: '#203450',
  },
});
