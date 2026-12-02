import { StyleSheet } from 'react-native';

const AuthStyles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    backgroundColor: '#F4F6FA',
  },

  form: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1746A2',
  },

  subtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 10,
    marginBottom: 25,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 18,
    fontSize: 15,
  },

  primaryButton: {
    backgroundColor: '#1746A2',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },

  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  secondaryButton: {
    alignItems: 'center',
    marginTop: 25,
  },

  secondaryButtonText: {
    color: '#1746A2',
    fontSize: 15,
    fontWeight: 'bold',
  },

});

export default AuthStyles;