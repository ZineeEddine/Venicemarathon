import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Text, TouchableOpacity, View } from 'react-native';

import AuthStyles from '../../styles/AuthStyles';
import FormError from '../components/FormError';
import FormField from '../components/FormField';
import SubmitButton from '../components/SubmitButton';
import { useAuth } from '../context/AuthContext';
import useAsyncAction from '../hooks/useAsyncAction';

export default function LoginScreen({ navigation, route }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error, run } = useAsyncAction();

  // Email pré-rempli au retour de l'inscription
  useEffect(() => {
    if (route.params?.email) setEmail(route.params.email);
  }, [route.params?.email]);

  // Pas de navigation.replace('Main') : App.js bascule seul quand la session existe.
  const submit = () => run(() => login({ email, password }));

  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>Bienvenue sur</Text>
        <Text style={AuthStyles.title}>Venice Marathon</Text>
        <Text style={AuthStyles.subtitle}>Connectez-vous à votre compte</Text>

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
          placeholder="Votre mot de passe"
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />

        <FormError message={error} />
        <SubmitButton title="Se connecter" loading={loading} onPress={submit} />

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={AuthStyles.secondaryButtonText}>Mot de passe oublié ?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={AuthStyles.secondaryButton} onPress={() => navigation.navigate('Register')}>
          <Text style={AuthStyles.secondaryButtonText}>Créer un compte</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
