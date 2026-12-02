
import { StatusBar } from 'expo-status-bar';

import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import AuthStyles from '../../styles/AuthStyles';

export default function LoginScreen({ navigation }) {
  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>
          Bienvenue sur
        </Text>

        <Text style={AuthStyles.title}>
          Venice Marathon
        </Text>

        <Text style={AuthStyles.subtitle}>
          Connectez-vous à votre compte
        </Text>

        <Text style={AuthStyles.label}>Email</Text>

        <TextInput
          style={AuthStyles.input}
          placeholder="Votre adresse email"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={AuthStyles.label}>Mot de passe</Text>

        <TextInput
          style={AuthStyles.input}
          placeholder="Votre mot de passe"
          secureTextEntry
        />

        <TouchableOpacity
          style={AuthStyles.primaryButton}
          onPress={() => navigation.replace('Main')}
        >
          <Text style={AuthStyles.primaryButtonText}>
            Se connecter
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={AuthStyles.secondaryButton}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={AuthStyles.secondaryButtonText}>
            Créer un compte
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
