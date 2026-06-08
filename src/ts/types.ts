export type Producto = {
  id: number;
  nombre: string;
  descripcion?: string;
  stock: number;
  fechaCaducidad: string;
  categoria: { nombre: string };
  fotos: { url: string }[];
};

export type RootStackParamList = {
  Login: undefined;
  MainDrawer: undefined;
  EditarProducto: { producto: Producto };
};
