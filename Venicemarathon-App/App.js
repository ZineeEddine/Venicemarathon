import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, useAuth } from './presentation/context/AuthContext';
import { MarkerProvider } from './presentation/context/MarkerContext';
import { UnitProvider } from './presentation/context/UnitContext';
import { LanguageProvider } from './presentation/context/LanguageContext';
import { ThemeProvider } from './presentation/context/ThemeContext';

import ChangePasswordScreen from './presentation/screens/ChangePasswordScreen';
import ForgotPasswordScreen from './presentation/screens/ForgotPasswordScreen';
import LanguageScreen from './presentation/screens/LanguageScreen';
import LoginScreen from './presentation/screens/LoginScreen';
import MainScreen from './presentation/screens/MainScreen';
import RegisterScreen from './presentation/screens/RegisterScreen';
import ResetPasswordScreen from './presentation/screens/ResetPasswordScreen';
import PrivacyPolicyScreen from './presentation/screens/PrivacyPolicyScreen';

const Stack = createNativeStackNavigator();

function RootNavigator() {
    const { session, restoring } = useAuth();

    if (restoring) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#7A2175" />
            </View>
        );
    }

    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
            }}
        >
            {session ? (
                <>
                    <Stack.Screen name="Main" component={MainScreen} />
                    <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
                    <Stack.Screen name="Language" component={LanguageScreen} />
                    <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
                </>
            ) : (
                <>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                    <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
                </>
            )}
        </Stack.Navigator>
    );
}

export default function App() {
    const [fontsLoaded] = useFonts({
        ...Ionicons.font,
    });

    if (!fontsLoaded) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#7A2175" />
            </View>
        );
    }

    return (
        <AuthProvider>
            <MarkerProvider>
                <UnitProvider>
                    <LanguageProvider>
                        <ThemeProvider>
                            <NavigationContainer>
                                <RootNavigator />
                            </NavigationContainer>
                        </ThemeProvider>
                    </LanguageProvider>
                </UnitProvider>
            </MarkerProvider>
        </AuthProvider>
    );
}
