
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

import { connecterUtilisateur } from '../services/firebase/auth';

// TRADUCTION DES ERREURS FIREBASE
function afficherErreur(code) {
  const erreurs = {
    'auth/invalid-email':
      'Adresse e-mail invalide.',

    'auth/user-not-found':
      'Aucun compte associé à cette adresse e-mail.',

    'auth/wrong-password':
      'Mot de passe incorrect.',

    'auth/invalid-credential':
      'Adresse e-mail ou mot de passe incorrect.',

    'auth/user-disabled':
      'Ce compte a été désactivé.',

    'auth/too-many-requests':
      'Trop de tentatives. Réessayez plus tard.',

    'auth/network-request-failed':
      'Erreur réseau. Vérifiez votre connexion Internet.',

    'auth/operation-not-allowed':
      'La connexion par e-mail et mot de passe n’est pas activée.',

    'auth/internal-error':
      'Une erreur interne est survenue.',

    'auth/invalid-api-key':
      'La clé API Firebase est invalide.',
  };

  return erreurs[code] || 'Une erreur inattendue est survenue.';
}

// ECRAN DE CONNEXION
export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [loading, setLoading] = useState(false);
  const [masquerMotDePasse, setMasquerMotDePasse] = useState(true);

  // CONNEXION FIREBASE
  async function handleConnexion() {
    const emailNettoye = email.trim().toLowerCase();

    if (!emailNettoye || !motDePasse) {
      Alert.alert(
        'Champs obligatoires',
        'Veuillez saisir votre adresse e-mail et votre mot de passe.'
      );
      return;
    }

    const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatEmail.test(emailNettoye)) {
      Alert.alert(
        'E-mail invalide',
        'Veuillez saisir une adresse e-mail valide.'
      );
      return;
    }

    try {
      setLoading(true);

      console.log('Tentative de connexion Firebase...');
      console.log('Adresse e-mail :', emailNettoye);

      const utilisateur = await connecterUtilisateur(
        emailNettoye,
        motDePasse
      );

      console.log('CONNEXION REUSSIE');
      console.log('UID :', utilisateur.uid);
      console.log('Nom :', utilisateur.displayName);
      console.log('Email :', utilisateur.email);

      // AuthContext détecte automatiquement la connexion.
      // App.js affichera MainNavigator.

    } catch (error) {
      console.log('========== ERREUR FIREBASE ==========');
      console.log('Code :', error.code);
      console.log('Message :', error.message);
      console.log('=====================================');

      Alert.alert(
        'Connexion impossible',
        `${afficherErreur(error.code)}\n\nCode Firebase : ${error.code || 'Inconnu'}`
      );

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
        {/* LOGO */}
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>CINE</Text>

          <Text style={styles.logoRed}>MANAGER</Text>

          <Text style={styles.subtitle}>
            Votre cinéma, votre univers.
          </Text>
        </View>

        {/* FORMULAIRE */}
        <View style={styles.form}>
          <Text style={styles.title}>
            Connexion
          </Text>

          <Text style={styles.description}>
            Connectez-vous à votre compte CineManager.
          </Text>

          {/* EMAIL */}
          <Text style={styles.label}>
            Adresse e-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="exemple@email.com"
            placeholderTextColor="#777777"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
          />

          {/* MOT DE PASSE */}
          <Text style={styles.label}>
            Mot de passe
          </Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Votre mot de passe"
              placeholderTextColor="#777777"
              secureTextEntry={masquerMotDePasse}
              autoCapitalize="none"
              autoComplete="current-password"
              value={motDePasse}
              onChangeText={setMotDePasse}
              editable={!loading}
            />

            <Pressable
              onPress={() =>
                setMasquerMotDePasse(!masquerMotDePasse)
              }
            >
              <Text style={styles.showPassword}>
                {masquerMotDePasse ? 'Afficher' : 'Masquer'}
              </Text>
            </Pressable>
          </View>

          {/* BOUTON CONNEXION */}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleConnexion}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                SE CONNECTER
              </Text>
            )}
          </Pressable>

          {/* INSCRIPTION */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Vous n'avez pas de compte ?
            </Text>

            <Pressable
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
            >
              <Text style={styles.link}>
                Créer un compte
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.version}>
          CINEMANAGER MOBILE
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// STYLES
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
    marginBottom: 45,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 4,
  },

  logoRed: {
    color: '#E50914',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 5,
  },

  subtitle: {
    color: '#999999',
    fontSize: 14,
    marginTop: 12,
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
    fontSize: 27,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  description: {
    color: '#999999',
    marginBottom: 25,
    fontSize: 14,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 12,
  },

  input: {
    backgroundColor: '#222222',
    borderWidth: 1,
    borderColor: '#383838',
    borderRadius: 9,
    padding: 14,
    color: '#FFFFFF',
    fontSize: 15,
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#222222',
    borderWidth: 1,
    borderColor: '#383838',
    borderRadius: 9,
    paddingHorizontal: 12,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 15,
  },

  showPassword: {
    color: '#E50914',
    fontWeight: 'bold',
    padding: 5,
  },

  button: {
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 28,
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
    fontSize: 15,
  },

  footer: {
    alignItems: 'center',
    marginTop: 25,
  },

  footerText: {
    color: '#999999',
    fontSize: 13,
  },

  link: {
    color: '#E50914',
    fontWeight: 'bold',
    marginTop: 9,
    fontSize: 14,
  },

  version: {
    color: '#555555',
    textAlign: 'center',
    marginTop: 25,
    fontSize: 10,
    letterSpacing: 2,
  },
});
