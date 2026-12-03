
import React, { useState } from 'react';

import {
    Alert,
    View,
    StyleSheet,
    StatusBar,
} from 'react-native';

import FloatingBottomNav from '../components/FloatingBottomNav';
import FloatingBackButton from '../components/FloatingBackButton';
import RunningView from '../components/RunningView';
import HistoryView from '../components/HistoryView';
import SettingsView from '../components/SettingsView';

import { useAuth } from '../context/AuthContext';

export default function MainScreen({ navigation }) {
    const [selected, setSelected] = useState('running');
    const [sessionActive, setSessionActive] = useState(false);

    const { logout } = useAuth();

    const confirmLogout = () =>
        Alert.alert('Déconnexion', 'Veux-tu te déconnecter ?', [
            { text: 'Annuler', style: 'cancel' },
            {
                text: 'Se déconnecter',
                style: 'destructive',
                onPress: logout,
            },
        ]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {selected === 'running' && (
                <RunningView onSessionChange={setSessionActive} />
            )}

            {selected === 'statistics' && (
                <HistoryView />
            )}

            {selected === 'settings' && (
                <SettingsView
                    onLanguage={() => navigation.navigate('Language')}
                    onPassword={() => navigation.navigate('ChangePassword')}
                    onLogout={confirmLogout}
                />
            )}

            {/* Pas de retour au Login pendant un run */}


            <FloatingBottomNav
                selected={selected}
                onSelect={setSelected}
                visible={!sessionActive}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F4F6FA',
    },
});
