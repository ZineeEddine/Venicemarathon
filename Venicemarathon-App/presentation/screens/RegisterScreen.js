import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Text, TouchableOpacity, View } from 'react-native';

import { authUseCases } from '../../di/container';
import AuthStyles from '../../styles/AuthStyles';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import useAsyncAction from '../hooks/useAsyncAction';

export default function RegisterScreen({ navigation }) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error, run } = useAsyncAction();

  const submit = () =>
    run(async () => {
      const user = await authUseCases.register.execute({ email, password, displayName });
      Alert.alert('Compte créé', 'Tu peux maintenant te connecter.');
      navigation.popTo('Login', { email: user.email });
    });

  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>Créer un compte</Text>
        <Text style={AuthStyles.subtitle}>Rejoignez Venice Marathon !</Text>

        <FormField
          label="Nom complet"
          placeholder="Votre nom complet"
          autoCapitalize="words"
          maxLength={50}
          value={displayName}
          onChangeText={setDisplayName}
        />
        <FormField
          label="Email"
          placeholder="Votre adresse email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <FormField
          label="Mot de passe"
          placeholder="8 caractères, 1 lettre, 1 chiffre"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />

        <FormError message={error} />
        <SubmitButton title="Créer mon compte" loading={loading} onPress={submit} />

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.popTo('Login')}>
          <Text style={AuthStyles.secondaryButtonText}>Déjà un compte ? Se connecter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
