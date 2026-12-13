
import React from 'react';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';

import MainNavigator from './MainNavigator';
import AuthNavigator from './AuthNavigator';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { user } = useAuth();

  return (
    <Stack.Navigator
      initialRouteName="Main"
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: '#090909',
        },
      }}
    >
      {/* APPLICATION ACCESSIBLE A TOUS */}
      <Stack.Screen
        name="Main"
        component={MainNavigator}
      />

      {/* AUTHENTIFICATION DISPONIBLE UNIQUEMENT SI NON CONNECTE */}
      {!user && (
        <Stack.Screen
          name="Authentification"
          component={AuthNavigator}
          options={{
            presentation: 'card',
          }}
        />
      )}
    </Stack.Navigator>
  );
}
