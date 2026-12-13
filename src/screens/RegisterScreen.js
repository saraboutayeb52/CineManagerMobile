import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { inscrireUtilisateur } from '../services/firebase/auth';

export default function RegisterScreen({ navigation }) {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  function afficherErreur(code) {
    const erreurs = {
      'auth/email-already-in-use': 'Cette adresse e-mail possède déjà un compte.',
      'auth/invalid-email': 'Adresse e-mail invalide.',
      'auth/weak-password': 'Le mot de passe est trop faible.',
      'auth/network-request-failed': 'Erreur réseau. Vérifiez votre connexion.',
      'auth/operation-not-allowed': 'La méthode e-mail/mot de passe n’est pas activée.',
    };

    return erreurs[code] || 'Une erreur est survenue pendant l’inscription.';
  }

  async function handleInscription() {
    if (!nom.trim() || !email.trim() || !motDePasse || !confirmation) {
      Alert.alert('Champs obligatoires', 'Veuillez remplir tous les champs.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('E-mail invalide', 'Veuillez saisir une adresse e-mail valide.');
      return;
    }

    if (motDePasse.length < 6) {
      Alert.alert(
        'Mot de passe trop court',
        'Le mot de passe doit contenir au moins 6 caractères.'
      );
      return;
    }

    if (motDePasse !== confirmation) {
      Alert.alert('Erreur', 'Les deux mots de passe ne correspondent pas.');
      return;
    }

    try {
      setLoading(true);

      await inscrireUtilisateur(nom, email, motDePasse);

      // AuthContext détecte automatiquement le nouvel utilisateur.
    } catch (error) {
      Alert.alert('Inscription impossible', afficherErreur(error.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>CINE</Text>
          <Text style={styles.logoRed}>MANAGER</Text>
          <Text style={styles.subtitle}>Rejoignez notre univers cinéma.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.description}>
            Remplissez les informations suivantes.
          </Text>

          <Text style={styles.label}>Nom complet</Text>

          <TextInput
            style={styles.input}
            placeholder="Votre nom"
            placeholderTextColor="#777777"
            autoCapitalize="words"
            value={nom}
            onChangeText={setNom}
          />

          <Text style={styles.label}>Adresse e-mail</Text>

          <TextInput
            style={styles.input}
            placeholder="exemple@email.com"
            placeholderTextColor="#777777"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Mot de passe</Text>

          <TextInput
            style={styles.input}
            placeholder="Minimum 6 caractères"
            placeholderTextColor="#777777"
            secureTextEntry
            value={motDePasse}
            onChangeText={setMotDePasse}
          />

          <Text style={styles.label}>Confirmer le mot de passe</Text>

          <TextInput
            style={styles.input}
            placeholder="Répétez votre mot de passe"
            placeholderTextColor="#777777"
            secureTextEntry
            value={confirmation}
            onChangeText={setConfirmation}
          />

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleInscription}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>CRÉER MON COMPTE</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Vous avez déjà un compte ?</Text>

            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}>Se connecter</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090909',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
  },

  logoRed: {
    color: '#E50914',
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 5,
  },

  subtitle: {
    color: '#999999',
    fontSize: 13,
    marginTop: 10,
  },

  form: {
    backgroundColor: '#151515',
    padding: 22,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#292929',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  description: {
    color: '#999999',
    marginBottom: 15,
    fontSize: 13,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    backgroundColor: '#222222',
    borderWidth: 1,
    borderColor: '#383838',
    borderRadius: 9,
    padding: 13,
    color: '#FFFFFF',
    fontSize: 14,
  },

  button: {
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 25,
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  footer: {
    alignItems: 'center',
    marginTop: 22,
  },

  footerText: {
    color: '#999999',
    fontSize: 13,
  },

  link: {
    color: '#E50914',
    fontWeight: 'bold',
    marginTop: 8,
    fontSize: 14,
  },
});