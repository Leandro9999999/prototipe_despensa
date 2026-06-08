import React, { useState } from 'react';
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  Text,
  FlatList,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
const API_URL = 'http://192.168.1.80:3000';




export default function CrearDespensaScreen() {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [stock, setStock] = useState('');
  const [fechaCaducidad, setFechaCaducidad] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [categoria, setCategoria] = useState<'Lacteos' | 'Carnicos' | 'Enlatados' | 'Otros'>('Lacteos');
  const [fotos, setFotos] = useState<{ url: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const onChangeDate = (_: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) setFechaCaducidad(selectedDate);
  };

  const agregarFoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permiso requerido", "Se necesita acceso a la galería para subir fotos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const imageUri = result.assets[0].uri;
      setFotos([...fotos, { url: imageUri }]);
    }
  };

  const eliminarFoto = (index: number) => {
    setFotos(fotos.filter((_, i) => i !== index));
  };

  const handleCrearProducto = async () => {
    if (!nombre || !stock) {
      Alert.alert('Error', 'Completa nombre y stock');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/productos`, {
        nombre,
        descripcion,
        stock: parseInt(stock, 10),
        fechaCaducidad: fechaCaducidad.toISOString().slice(0, 10),
        categoria,
        fotos,
        usuarioId: 1,
      });
      Alert.alert('Éxito', 'Producto creado');
      setNombre('');
      setDescripcion('');
      setStock('');
      setFechaCaducidad(new Date());
      setCategoria('Lacteos');
      setFotos([]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'No se pudo crear');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addButton} onPress={handleCrearProducto}>
          <Text style={styles.addButtonText}>+ Crear Producto</Text>
        </TouchableOpacity>
      </View>

      <TextInput placeholder="Nombre" value={nombre} onChangeText={setNombre} style={styles.input} />
      <TextInput placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} style={styles.input} />
      <TextInput placeholder="Stock" value={stock} onChangeText={setStock} keyboardType="numeric" style={styles.input} />

      <Text style={styles.label}>Fecha de caducidad</Text>
      <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
        <Text>{fechaCaducidad.toISOString().slice(0, 10)}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={fechaCaducidad}
          mode="date"
          display="default"
          onChange={onChangeDate}
        />
      )}

      <Text style={styles.label}>Categoría</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={categoria} onValueChange={(value) => setCategoria(value as any)}>
          <Picker.Item label="Lácteos" value="Lacteos" />
          <Picker.Item label="Cárnicos" value="Carnicos" />
          <Picker.Item label="Enlatados" value="Enlatados" />
          <Picker.Item label="Otros" value="Otros" />
        </Picker>
      </View>

      <Button title="Seleccionar Foto desde Galería" onPress={agregarFoto} />

      <FlatList
        style={{ marginVertical: 10 }}
        data={fotos}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.fotoRow}>
            <Image source={{ uri: item.url }} style={{ width: 60, height: 60, marginRight: 10 }} />
            <TouchableOpacity onPress={() => eliminarFoto(index)}>
              <Text style={styles.deleteText}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#fff' },
  header: { alignItems: 'flex-end', marginBottom: 10 },
  addButton: { backgroundColor: '#28a745', padding: 8, borderRadius: 4 },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  input: { borderBottomWidth: 1, marginBottom: 15, padding: 5 },
  label: { fontWeight: 'bold', marginBottom: 5 },
  dateButton: { padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 4, marginBottom: 15 },
  pickerContainer: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, marginBottom: 15 },
  fotoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  deleteText: { color: 'red', marginLeft: 10 },
});
