import { Text, TextInput } from 'react-native';

import AuthStyles from '../../styles/AuthStyles';
import { useTheme } from '../context/ThemeContext';

export default function FormField({ label, ...inputProps }) {
  const { colors } = useTheme();

  return (
    <>
      <Text style={[AuthStyles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[
          AuthStyles.input,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.inputBorder,
            color: colors.text,
          },
        ]}
        placeholderTextColor={colors.subText}
        autoCorrect={false}
        {...inputProps}
      />
    </>
  );
}
