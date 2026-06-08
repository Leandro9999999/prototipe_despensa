import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Image } from 'react-native';
import axios from 'axios';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { RootStackParamList, Producto } from '../ts/types';
const API_URL = 'http://192.168.1.80:3000';


type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('');
  const [notificacionesActivas, setNotificacionesActivas] = useState(true);
  const navigation = useNavigation<NavigationProp>();

  const enviarNotificacion = async (titulo: string, cuerpo: string) => {
    if (!Device.isDevice) return;
    await Notifications.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo },
      trigger: null,
    });
  };

  const cargarProductos = async () => {
    try {
      const res = await axios.get<Producto[]>(`${API_URL}/productos`);
      setProductos(res.data);

      if (notificacionesActivas) {
        const hoy = new Date();
        res.data.forEach(producto => {
          const fechaCaducidad = new Date(producto.fechaCaducidad);
          const diferenciaDias = Math.ceil((fechaCaducidad.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));

          if (diferenciaDias <= 7 && diferenciaDias > 0) {
            enviarNotificacion('¡Atención!', `El producto "${producto.nombre}" caduca en ${diferenciaDias} días.`);
          }

          if (diferenciaDias <= 0) {
            enviarNotificacion('¡Producto caducado!', `"${producto.nombre}" ya ha caducado.`);
          }
        });
      }
    } catch {
      Alert.alert('Error al cargar productos');
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarProductos();
    }, [notificacionesActivas])
  );

  const eliminarProducto = async (id: number) => {
    try {
      await axios.delete(`${API_URL}/productos/${id}`);
      Alert.alert('Eliminado', 'Producto eliminado correctamente');
      cargarProductos();
    } catch {
      Alert.alert('Error al eliminar el producto');
    }
  };

  const productosFiltrados = categoriaFiltro
    ? productos.filter(p => p.categoria?.nombre === categoriaFiltro)
    : productos;

  const irEditarProducto = (producto: Producto) => {
    navigation.getParent()?.navigate('EditarProducto', { producto });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido a la App de la despensa</Text>

      <View style={{ marginBottom: 10 }}>
        <TouchableOpacity
          style={{
            backgroundColor: notificacionesActivas ? '#28a745' : '#6c757d',
            padding: 10,
            borderRadius: 5,
          }}
          onPress={() => setNotificacionesActivas(!notificacionesActivas)}
        >
          <Text style={{ color: 'white', textAlign: 'center' }}>
            {notificacionesActivas ? 'Desactivar notificaciones' : 'Activar notificaciones'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filtroContainer}>
        {['Todos', 'Lacteos', 'Carnicos', 'Enlatados', 'Otros'].map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.filtroBtn, categoriaFiltro === cat && styles.filtroActivo]}
            onPress={() => setCategoriaFiltro(cat === 'Todos' ? '' : cat)}
          >
            <Text style={{ color: categoriaFiltro === cat ? 'white' : 'black' }}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={productosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.nombre}>{item.nombre}</Text>
            <Text>Descripción: {item.descripcion}</Text>
            <Text>Stock: {item.stock}</Text>
            <Text>Fecha de caducidad: {item.fechaCaducidad}</Text>
            <Text>Categoría: {item.categoria?.nombre || 'Sin categoría'}</Text>

            <FlatList
              horizontal
              data={item.fotos}
              keyExtractor={(_, i) => i.toString()}
              renderItem={({ item }) => (
                <Image source={{ uri: item.url }} style={styles.imagen} />
              )}
            />

            <View style={styles.acciones}>
              <TouchableOpacity onPress={() => irEditarProducto(item)}>
                <Text style={styles.editar}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    'Confirmar',
                    '¿Seguro que deseas eliminar este producto?',
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Eliminar', onPress: () => eliminarProducto(item.id), style: 'destructive' },
                    ]
                  );
                }}
              >
                <Text style={styles.eliminar}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  filtroContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  filtroBtn: {
    padding: 8,
    backgroundColor: '#eee',
    borderRadius: 5,
    marginRight: 5,
    marginBottom: 5,
  },
  filtroActivo: { backgroundColor: '#007bff' },
  card: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  nombre: { fontWeight: 'bold', fontSize: 16 },
  acciones: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  editar: { color: 'blue' },
  eliminar: { color: 'red' },
  imagen: { width: 60, height: 60, marginRight: 5, borderRadius: 4 },
});
