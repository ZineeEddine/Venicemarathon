import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Text, View, TextInput, TouchableOpacity } from 'react-native';

import AuthStyles from '../../styles/AuthStyles';
import FloatingBackButton from '../components/FloatingBackButton';

export default function ChangePasswordScreen({ navigation }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);

  const submit = () => {
    if (!current || !next || !confirm) return setError('Remplis tous les champs.');
    if (next.length < 6) return setError('Le nouveau mot de passe doit faire au moins 6 caractères.');
    if (next !== confirm) return setError('La confirmation ne correspond pas.');

    setError(null);
    // TODO : appeler ton API ici
    Alert.alert('Succès', 'Mot de passe modifié.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <View style={AuthStyles.container}>
      <StatusBar style="dark" />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <View style={AuthStyles.form}>
        <Text style={AuthStyles.title}>Mot de passe</Text>
        <Text style={AuthStyles.subtitle}>Modifie ton mot de passe</Text>

        <Text style={AuthStyles.label}>Mot de passe actuel</Text>
        <TextInput
          style={AuthStyles.input}
          placeholder="Mot de passe actuel"
          secureTextEntry
          value={current}
          onChangeText={setCurrent}
        />

        <Text style={AuthStyles.label}>Nouveau mot de passe</Text>
        <TextInput
          style={AuthStyles.input}
          placeholder="Nouveau mot de passe"
          secureTextEntry
          value={next}
          onChangeText={setNext}
        />

        <Text style={AuthStyles.label}>Confirmation</Text>
        <TextInput
          style={AuthStyles.input}
          placeholder="Confirmer le mot de passe"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
        />

        {error && (
          <Text style={{ color: '#D32F2F', marginBottom: 12 }}>{error}</Text>
        )}

        <TouchableOpacity style={AuthStyles.primaryButton} onPress={submit}>
          <Text style={AuthStyles.primaryButtonText}>Enregistrer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}