import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Text, View } from 'react-native';

import { authUseCases } from '../../di/container';
import AuthStyles from '../../styles/AuthStyles';
import FloatingBackButton from '../components/FloatingBackButton';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import useAsyncAction from '../hooks/useAsyncAction';

export default function ResetPasswordScreen({ navigation }) {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const message = await authUseCases.resetPassword.execute({ token, newPassword, confirmation });
      Alert.alert('Succès', message);
      navigation.popTo('Login');
    });

  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>Réinitialiser</Text>
        <Text style={AuthStyles.subtitle}>Saisis le code reçu par email</Text>

        <FormField label="Code" placeholder="Code de réinitialisation" autoCapitalize="none" value={token} onChangeText={setToken} />
        <FormField label="Nouveau mot de passe" placeholder="Nouveau mot de passe" secureTextEntry autoCapitalize="none" value={newPassword} onChangeText={setNewPassword} />
        <FormField label="Confirmation" placeholder="Confirmer le mot de passe" secureTextEntry autoCapitalize="none" value={confirmation} onChangeText={setConfirmation} />

        <FormError message={error} />
        <SubmitButton title="Réinitialiser" loading={loading} onPress={submit} />
      </View>
    </View>
  );
}
