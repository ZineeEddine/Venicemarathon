import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Text, TouchableOpacity, View } from 'react-native';

import { authUseCases } from '../../di/container';
import AuthStyles from '../../styles/AuthStyles';
import FloatingBackButton from '../components/FloatingBackButton';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import useAsyncAction from '../hooks/useAsyncAction';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const message = await authUseCases.forgotPassword.execute({ email });
      Alert.alert('Demande envoyée', message);
      navigation.navigate('ResetPassword');
    });

  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>Mot de passe oublié</Text>
        <Text style={AuthStyles.subtitle}>Reçois un code de réinitialisation</Text>

        <FormField
          label="Email"
          placeholder="Votre adresse email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <FormError message={error} />
        <SubmitButton title="Envoyer" loading={loading} onPress={submit} />

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.navigate('ResetPassword')}>
          <Text style={AuthStyles.secondaryButtonText}>J'ai déjà un code</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
