
import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ListeFilmsScreen from '../screens/ListeFilmsScreen';
import RechercheFilmsScreen from '../screens/RechercheFilmsScreen';
import DetailFilmScreen from '../screens/DetailFilmScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// NAVIGATION PAR ONGLETS
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        // MASQUER LA BARRE DU BAS
        tabBarStyle: {
          display: 'none',
        },
      }}
    >
      <Tab.Screen
        name="Accueil"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Recherche"
        component={RechercheFilmsScreen}
      />

      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}

// NAVIGATION PRINCIPALE
export default function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: '#080B12',
        },
      }}
    >
      <Stack.Screen
        name="Onglets"
        component={TabNavigator}
      />

      <Stack.Screen
        name="ListeFilms"
        component={ListeFilmsScreen}
      />

      <Stack.Screen
        name="DetailFilm"
        component={DetailFilmScreen}
      />
    </Stack.Navigator>
  );
}
