
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { useAuth } from '../context/AuthContext';

import {
  deconnecterUtilisateur,
} from '../services/firebase/auth';

export default function ProfileScreen({ navigation }) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);

  // OUVRIR L'AUTHENTIFICATION
  function ouvrirConnexion() {
    navigation.getParent()?.navigate('Authentification');
  }

  // DECONNEXION
  function handleDeconnexion() {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);

              await deconnecterUtilisateur();

            } catch (error) {
              Alert.alert(
                'Erreur',
                'Impossible de vous déconnecter. Réessayez.'
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  }

  // UTILISATEUR NON CONNECTE
  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>?</Text>
        </View>

        <Text style={styles.name}>
          Bienvenue sur CineManager
        </Text>

        <Text style={styles.description}>
          Connectez-vous pour accéder à votre profil,
          enregistrer vos films favoris et publier des commentaires.
        </Text>

        <Pressable
          style={styles.button}
          onPress={ouvrirConnexion}
        >
          <Text style={styles.buttonText}>
            SE CONNECTER
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={ouvrirConnexion}
        >
          <Text style={styles.secondaryButtonText}>
            CRÉER UN COMPTE
          </Text>
        </Pressable>
      </View>
    );
  }

  // UTILISATEUR CONNECTE
  const nom = user.displayName || 'Utilisateur';

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {nom.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Text style={styles.name}>{nom}</Text>

      <Text style={styles.subtitle}>
        Mon compte CineManager
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Nom complet</Text>

        <Text style={styles.value}>{nom}</Text>

        <View style={styles.separator} />

        <Text style={styles.label}>Adresse e-mail</Text>

        <Text style={styles.value}>
          {user.email || 'Non disponible'}
        </Text>

        <View style={styles.separator} />

        <Text style={styles.label}>Identifiant utilisateur</Text>

        <Text style={styles.uid} numberOfLines={1}>
          {user.uid}
        </Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={handleDeconnexion}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            SE DÉCONNECTER
          </Text>
        )}
      </Pressable>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090909',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  avatar: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: 'bold',
  },

  name: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  description: {
    color: '#999999',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 15,
    marginBottom: 25,
  },

  subtitle: {
    color: '#999999',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 30,
  },

  card: {
    width: '100%',
    backgroundColor: '#151515',
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#292929',
  },

  label: {
    color: '#999999',
    fontSize: 13,
    marginBottom: 7,
  },

  value: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  uid: {
    color: '#FFFFFF',
    fontSize: 12,
  },

  separator: {
    height: 1,
    backgroundColor: '#333333',
    marginVertical: 18,
  },

  button: {
    width: '100%',
    backgroundColor: '#E50914',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 30,
  },

  secondaryButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#E50914',
    padding: 15,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 12,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  secondaryButtonText: {
    color: '#E50914',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
