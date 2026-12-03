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

export default function ChangePasswordScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const message = await authUseCases.changePassword.execute({ currentPassword, newPassword, confirmation });
      Alert.alert('Succès', message);
      navigation.goBack();
    });

  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>Mot de passe</Text>
        <Text style={AuthStyles.subtitle}>Modifie ton mot de passe</Text>

        <FormField label="Mot de passe actuel" placeholder="Mot de passe actuel" secureTextEntry autoCapitalize="none" value={currentPassword} onChangeText={setCurrentPassword} />
        <FormField label="Nouveau mot de passe" placeholder="Nouveau mot de passe" secureTextEntry autoCapitalize="none" value={newPassword} onChangeText={setNewPassword} />
        <FormField label="Confirmation" placeholder="Confirmer le mot de passe" secureTextEntry autoCapitalize="none" value={confirmation} onChangeText={setConfirmation} />

        <FormError message={error} />
        <SubmitButton title="Enregistrer" loading={loading} onPress={submit} />
      </View>
    </View>
  );
}
