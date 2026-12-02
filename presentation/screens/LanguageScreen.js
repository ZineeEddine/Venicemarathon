
import { StatusBar } from 'expo-status-bar';

import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import AuthStyles from '../../styles/AuthStyles';

export default function RegisterScreen({ navigation }) {
  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>
          Créer un compte
        </Text>

        <Text style={AuthStyles.subtitle}>
          Rejoignez Vernci Marathon !
        </Text>

        <Text style={AuthStyles.label}>Nom complet</Text>

        <TextInput
          style={AuthStyles.input}
          placeholder="Votre nom complet"
          autoCapitalize="words"
        />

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
          placeholder="Créer un mot de passe"
          secureTextEntry
        />

        <TouchableOpacity style={AuthStyles.primaryButton}>
          <Text style={AuthStyles.primaryButtonText}>
            Créer mon compte
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={AuthStyles.secondaryButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={AuthStyles.secondaryButtonText}>
            Déjà un compte ? Se connecter
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
