import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { Producto } from '../ts/types';

const API_URL = 'http://192.168.1.80:3000';




export default function CaducadosScreen() {
  const [productosCaducados, setProductosCaducados] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarCaducados = async () => {
    try {
      const res = await axios.get<Producto[]>(`${API_URL}/productos`);
      const hoy = new Date();
      const caducados = res.data.filter(p => new Date(p.fechaCaducidad) < hoy);
      setProductosCaducados(caducados);
    } catch (error) {
      Alert.alert('Error al cargar productos caducados');
    } finally {
      setCargando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarCaducados();
    }, [])
  );

  if (cargando) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Cargando productos caducados...</Text>
      </View>
    );
  }

  if (productosCaducados.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No hay productos caducados</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={productosCaducados}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.nombre}>{item.nombre}</Text>
          <Text>Descripción: {item.descripcion}</Text>
          <Text>Stock: {item.stock}</Text>
          <Text style={{ color: 'red' }}>Caducó: {item.fechaCaducidad}</Text>
          <Text>Categoría: {item.categoria?.nombre || 'Sin categoría'}</Text>

          <FlatList
            horizontal
            data={item.fotos}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <Image source={{ uri: item.url }} style={styles.imagen} />
            )}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
    margin: 10,
  },
  nombre: { fontWeight: 'bold', fontSize: 16 },
  imagen: { width: 60, height: 60, marginRight: 5, borderRadius: 4 },
});
