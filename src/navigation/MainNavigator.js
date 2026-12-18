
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
        headerStyle: {
          backgroundColor: '#151515',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarStyle: {
          backgroundColor: '#151515',
          borderTopColor: '#292929',
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#E50914',
        tabBarInactiveTintColor: '#888888',
      }}
    >
      <Tab.Screen
        name="Accueil"
        component={HomeScreen}
        options={{
          title: 'CineManager',
          tabBarLabel: 'Accueil',
          tabBarIcon: () => null,
        }}
      />

      <Tab.Screen
        name="Recherche"
        component={RechercheFilmsScreen}
        options={{
          title: 'Rechercher des films',
          tabBarLabel: 'Recherche',
          tabBarIcon: () => null,
        }}
      />

      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
        options={{
          title: 'Mon profil',
          tabBarLabel: 'Profil',
          tabBarIcon: () => null,
        }}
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
          backgroundColor: '#090909',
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
