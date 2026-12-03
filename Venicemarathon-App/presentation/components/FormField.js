import { Text, TextInput } from 'react-native';

import AuthStyles from '../../styles/AuthStyles';

export default function FormField({ label, ...inputProps }) {
  return (
    <>
      <Text style={AuthStyles.label}>{label}</Text>
      <TextInput style={AuthStyles.input} autoCorrect={false} {...inputProps} />
    </>
  );
}
