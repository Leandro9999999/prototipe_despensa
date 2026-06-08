import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert } from 'react-native';
import axios from 'axios';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../ts/types';

const API_URL = 'http://192.168.1.80:3000';


type Props = NativeStackScreenProps<RootStackParamList, 'EditarProducto'>;

export default function EditarProductoScreen({ route, navigation }: Props) {
  const { producto } = route.params;

  const [nombre, setNombre] = useState(producto.nombre);
  const [descripcion, setDescripcion] = useState(producto.descripcion || '');
  const [stock, setStock] = useState(String(producto.stock));
  const [fechaCaducidad, setFechaCaducidad] = useState(producto.fechaCaducidad);

  const handleActualizar = async () => {
    if (!nombre.trim()) {
      Alert.alert('Validación', 'El nombre es obligatorio');
      return;
    }
    if (isNaN(Number(stock)) || Number(stock) < 0) {
      Alert.alert('Validación', 'Stock debe ser un número válido');
      return;
    }
    try {
      const res = await axios.put(`${API_URL}/productos/${producto.id}`, {
        nombre,
        descripcion,
        stock: Number(stock),
        fechaCaducidad,
      });
      Alert.alert('Éxito', 'Producto actualizado');
      navigation.goBack();
    } catch (error: any) {
      console.error(error.response?.data || error.message || error);
      Alert.alert('Error', 'No se pudo actualizar el producto');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
        placeholder="Nombre"
      />
      <TextInput
        style={styles.input}
        value={descripcion}
        onChangeText={setDescripcion}
        placeholder="Descripción"
      />
      <TextInput
        style={styles.input}
        value={stock}
        onChangeText={setStock}
        placeholder="Stock"
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        value={fechaCaducidad}
        onChangeText={setFechaCaducidad}
        placeholder="Fecha Caducidad YYYY-MM-DD"
      />
      <Button title="Actualizar Producto" onPress={handleActualizar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  input: { borderBottomWidth: 1, marginBottom: 15, padding: 8 },
});
