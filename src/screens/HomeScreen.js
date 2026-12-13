import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>CINE<Text style={styles.red}>MANAGER</Text></Text>

      <Text style={styles.title}>Bienvenue au cinéma !</Text>

      <Text style={styles.description}>
        Découvrez vos films préférés et gérez votre expérience cinéma.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090909',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 35,
  },

  red: {
    color: '#E50914',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },

  description: {
    color: '#999999',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
  },
});