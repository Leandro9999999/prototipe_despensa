import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import * as Notifications from 'expo-notifications';

import LoginScreen from './src/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import CrearDespensaScreen from './src/screens/CrearDespensaScreen';
import CaducadosScreen from './src/screens/CaducadosScreen';
import LogoutScreen from './src/screens/LogoutScreen';
import EditarProductoScreen from './src/screens/component/EditarProducto';

import { RootStackParamList } from './src/ts/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();

// Configurar manejo de notificaciones en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true, 
    shouldShowList: true   
  }),
});


function DrawerNavigator() {
  return (
    <Drawer.Navigator initialRouteName="Home">
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Crear Despensa" component={CrearDespensaScreen} />
      <Drawer.Screen name="Despensa Caducado" component={CaducadosScreen} />
      <Drawer.Screen name="Salir" component={LogoutScreen} />
    </Drawer.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    Notifications.requestPermissionsAsync(); // Solicita permisos al iniciar
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainDrawer" component={DrawerNavigator} />
        <Stack.Screen name="EditarProducto" component={EditarProductoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
