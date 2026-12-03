import { Text } from 'react-native';

export default function FormError({ message }) {
  if (!message) return null;
  return <Text style={{ color: '#D32F2F', marginBottom: 12 }}>{message}</Text>;
}
