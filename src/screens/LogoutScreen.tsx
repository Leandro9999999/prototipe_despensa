// src/screens/LogoutScreen.tsx
import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../ts/types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

export default function LogoutScreen({ navigation }: Props) {
  useEffect(() => {
    // Aquí borras tokens, limpias estado, etc.
    navigation.replace('Login');
  }, []);

  return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
