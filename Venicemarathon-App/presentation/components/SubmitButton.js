import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

import AuthStyles from '../../styles/AuthStyles';

export default function SubmitButton({ title, loading, onPress }) {
  return (
    <TouchableOpacity
      style={[AuthStyles.primaryButton, loading && { opacity: 0.7 }]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#FFF" />
      ) : (
        <Text style={AuthStyles.primaryButtonText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
