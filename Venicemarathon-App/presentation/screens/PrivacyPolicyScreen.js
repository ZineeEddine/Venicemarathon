import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import FloatingBackButton from '../components/FloatingBackButton';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function PrivacyPolicyScreen({ navigation }) {
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.primary }]}>{t('privacy.title')}</Text>

        <View style={[styles.badgeContainer, { backgroundColor: colors.card }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]}>🏢 {t('privacy.company')}</Text>
          <Text style={[styles.badgeText, { color: colors.text }]}>🎓 {t('privacy.origin')}</Text>
          <Text style={[styles.badgeText, { color: colors.text }]}>☁️ {t('privacy.hosting')}</Text>
        </View>

        <Text style={[styles.paragraph, { color: colors.text }]}>{t('privacy.intro')}</Text>

        <Text style={[styles.sectionTitle, { color: colors.primary }]}>{t('privacy.collectionTitle')}</Text>
        <Text style={[styles.paragraph, { color: colors.subText }]}>{t('privacy.collectionText')}</Text>

        <Text style={[styles.sectionTitle, { color: colors.primary }]}>{t('privacy.hostingTitle')}</Text>
        <Text style={[styles.paragraph, { color: colors.subText }]}>{t('privacy.hostingText')}</Text>

        <Text style={[styles.sectionTitle, { color: colors.primary }]}>{t('privacy.rightsTitle')}</Text>
        <Text style={[styles.paragraph, { color: colors.subText }]}>{t('privacy.rightsText')}</Text>

        <Text style={[styles.sectionTitle, { color: colors.primary }]}>{t('privacy.contactTitle')}</Text>
        <Text style={[styles.paragraph, { color: colors.subText }]}>{t('privacy.contactText')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 110,
    paddingHorizontal: 25,
  },
  scroll: {
    paddingBottom: 50,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  badgeContainer: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 24,
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  badgeText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
  },
});
