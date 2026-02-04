import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Checkbox } from '../../components/ui/checkbox';
import { 
  Plus, Search, Edit, Trash2, Package, 
  Upload, Image as ImageIcon, X, Loader2
} from 'lucide-react';
import { Product } from '../../types';
import { toast } from 'sonner';
import { supabase } from '../../../lib/supabase';

interface ProductFormData {
  name: string;
  category: string;
  price: string;
  stock: string;
  description: string;
  educationLevels: string[];
}

export function ProductManager() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    category: 'escritura',
    price: '',
    stock: '',
    description: '',
    educationLevels: [],
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      console.log('Cargando productos desde BD...');
      
      const { data, error } = await supabase
        .from('productos')
        .select('*')
        .eq('estatus', 'Activo')
        .order('id_producto', { ascending: false });

      if (error) {
        console.error('Error cargando productos:', error);
        throw error;
      }

      const enrichedProducts = await Promise.all(
        (data || []).map(async (product) => {
          const categoryName = await getCategoryNameFromIdAsync(product.id_categoria);
          return {
            ...product,
            categoria_nombre: categoryName,
          };
        })
      );

      setProducts(enrichedProducts);
    } catch (error) {
      console.error('Error al cargar:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryNameFromId = (id: number): string => {
    const categoryMap: Record<number, string> = {
      1: 'escritura',
      2: 'papeleria',
      3: 'arte',
      4: 'matematicas',
      5: 'organizacion',
      6: 'computo',
      7: 'ciencias',
    };
    return categoryMap[id] || 'escritura';
  };

  const getCategoryNameFromIdAsync = async (id: number): Promise<string> => {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('nombre')
        .eq('id', id)
        .single();

      if (error || !data) {
        console.warn(`Categoria ID ${id} no encontrada`);
        return getCategoryNameFromId(id);
      }

      const nameToSlug: Record<string, string> = {
        'Escritura': 'escritura',
        'Papelería': 'papeleria',
        'Arte': 'arte',
        'Matemáticas': 'matematicas',
        'Organización': 'organizacion',
        'Cómputo': 'computo',
        'Ciencias': 'ciencias',
      };

      const slug = nameToSlug[data.nombre] || data.nombre.toLowerCase();
      return slug;
    } catch (error) {
      console.error('Error obteniendo nombre de categoria:', error);
      return getCategoryNameFromId(id);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nombre_producto.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (product.descripcion && product.descripcion.toLowerCase().includes(searchTerm.toLowerCase()));
    const categoryName = product.categoria_nombre || getCategoryNameFromId(product.id_categoria);
    const matchesCategory = selectedCategory === 'all' || categoryName === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      escritura: 'bg-blue-100 text-blue-800',
      papeleria: 'bg-red-100 text-red-800',
      arte: 'bg-yellow-100 text-yellow-800',
      matematicas: 'bg-green-100 text-green-800',
      organizacion: 'bg-indigo-100 text-indigo-800',
      computo: 'bg-purple-100 text-purple-800',
      ciencias: 'bg-pink-100 text-pink-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getStockIndicatorColor = (stock: number) => {
    if (stock === 0) return 'bg-red-500';
    if (stock < 5) return 'bg-red-400';
    if (stock < 20) return 'bg-orange-400';
    return 'bg-green-500';
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return <Badge variant="destructive">Agotado</Badge>;
    if (stock < 5) return <Badge className="bg-red-500">Critico</Badge>;
    if (stock < 20) return <Badge className="bg-orange-500">Bajo Stock</Badge>;
    return <Badge className="bg-green-500">Disponible</Badge>;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Solo se permiten imagenes JPG, PNG o WebP');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen no debe superar los 5MB');
      return;
    }

    setImageFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const getCategoryId = async (categoryName: string): Promise<number> => {
    const categoryMap: Record<string, string> = {
      'escritura': 'Escritura',
      'papeleria': 'Papeleria',
      'arte': 'Arte',
      'matematicas': 'Matematicas',
      'organizacion': 'Organizacion',
      'computo': 'Computo',
      'ciencias': 'Ciencias',
    };

    const displayName = categoryMap[categoryName] || categoryName;

    try {
      const { data, error: selectError } = await supabase
        .from('categorias')
        .select('id')
        .eq('nombre', displayName)
        .single();

      if (data) {
        console.log(`Categoria encontrada: ${displayName} (ID: ${data.id})`);
        return data.id;
      }

      console.log(`Creando categoria: ${displayName}`);
      const { data: newCategory, error: insertError } = await supabase
        .from('categorias')
        .insert([{ nombre: displayName }])
        .select()
        .single();

      if (insertError) {
        console.error('Error creando categoria:', insertError);
        throw insertError;
      }

      console.log(`Categoria creada: ${displayName} (ID: ${newCategory.id})`);
      return newCategory.id;
    } catch (error) {
      console.error('Error en getCategoryId:', error);
      return 1;
    }
  };

  // Subir imagen a Supabase Storage
  const uploadImage = async (file: File): Promise<string> => {
    try {
      const fileExtension = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExtension}`;
      
      console.log(`Subiendo archivo: ${fileName}`);
      
      const { data, error } = await supabase.storage
        .from('Imagenes')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        console.error('Error en upload:', error);
        throw error;
      }

      console.log(`Archivo subido: ${fileName}`);

      const { data: publicUrlData } = supabase.storage
        .from('Imagenes')
        .getPublicUrl(fileName);

      const imageUrl = publicUrlData.publicUrl;
      console.log(`URL publica obtenida: ${imageUrl}`);
      
      return imageUrl;
    } catch (error) {
      console.error('Error subiendo imagen:', error);
      throw new Error(`Error al subir la imagen: ${error instanceof Error ? error.message : 'Error desconocido'}`);
    }
  };

  const handleCreateProduct = async () => {
    if (!formData.name || !formData.price || !formData.stock) {
      toast.error('Nombre, precio y stock son obligatorios');
      return;
    }

    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock, 10);

    if (isNaN(price) || price <= 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      toast.error('El stock no puede ser negativo');
      return;
    }

    const exists = products.some(p => p.nombre_producto.toLowerCase() === formData.name.toLowerCase());
    if (exists) {
      toast.error('Ya existe un producto con ese nombre');
      return;
    }

    try {
      setUploading(true);

      console.log('Buscando ID para categoria:', formData.category);
      const categoryId = await getCategoryId(formData.category);
      console.log('Categoria seleccionada:', formData.category, '-> ID:', categoryId);

      let imageUrl: string | null = null;
      if (imageFile) {
        try {
          console.log('Iniciando subida de imagen...');
          console.log(`Nombre archivo: ${imageFile.name}, Tamano: ${imageFile.size} bytes`);
          imageUrl = await uploadImage(imageFile);
          console.log('Imagen subida correctamente. URL:', imageUrl);
        } catch (imageError) {
          console.error('Error critico al subir imagen:', imageError);
          throw imageError;
        }
      } else {
        console.log('No hay imagen para subir');
      }

      const productData = {
        nombre_producto: formData.name.trim(),
        id_categoria: categoryId,
        precio_unidad: parseFloat(price.toFixed(2)),
        stock_actual: stock,
        stock_minimo: 5,
        stock_maximo: 100,
        descripcion: formData.description.trim(),
        estatus: 'Activo',
        imagen_url: imageUrl || null,
        niveles_educativos: formData.educationLevels.length > 0 ? formData.educationLevels : null,
      };

      console.log('DATOS FINALES A GUARDAR:', productData);

      const { data, error } = await supabase
        .from('productos')
        .insert([productData])
        .select();

      if (error) {
        console.error('Error de Supabase:', error);
        throw new Error(`${error.message} ${error.details ? '- ' + error.details : ''}`);
      }

      console.log('Producto insertado:', data);

      toast.success('Producto creado exitosamente');
      await loadProducts();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error completo:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const handleEditProduct = async (product: any) => {
    console.log('Editando producto:', product);
    setEditingProduct(product);
    const categoryName = await getCategoryNameFromIdAsync(product.id_categoria);
    console.log('Categoria cargada:', categoryName);
    
    setFormData({
      name: product.nombre_producto,
      category: categoryName,
      price: product.precio_unidad.toString(),
      stock: product.stock_actual.toString(),
      description: product.descripcion || '',
      educationLevels: product.niveles_educativos && Array.isArray(product.niveles_educativos) ? product.niveles_educativos : [],
    });
    setImagePreview(product.imagen_url || '');
    setIsDialogOpen(true);
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock, 10);

    if (isNaN(price) || price <= 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      toast.error('El stock no puede ser negativo');
      return;
    }

    try {
      setUploading(true);

      let imageUrl: string | null = editingProduct.imagen_url;
      if (imageFile) {
        try {
          console.log('Iniciando subida de imagen...');
          console.log(`Nombre archivo: ${imageFile.name}, Tamano: ${imageFile.size} bytes`);
          imageUrl = await uploadImage(imageFile);
          console.log('Imagen subida correctamente. URL:', imageUrl);
        } catch (imageError) {
          console.error('Error al subir imagen:', imageError);
          throw imageError;
        }
      } else {
        console.log('Manteniendo imagen anterior');
      }

      const categoryId = await getCategoryId(formData.category);

      const updateData = {
        nombre_producto: formData.name.trim(),
        id_categoria: categoryId,
        precio_unidad: parseFloat(price.toFixed(2)),
        stock_actual: stock,
        descripcion: formData.description.trim(),
        imagen_url: imageUrl || null,
        niveles_educativos: formData.educationLevels.length > 0 ? formData.educationLevels : null,
      };

      console.log('Datos a actualizar:', updateData);

      const { error } = await supabase
        .from('productos')
        .update(updateData)
        .eq('id_producto', editingProduct.id_producto);

      if (error) {
        console.error('Error de Supabase:', error);
        throw new Error(`${error.message} ${error.details ? '- ' + error.details : ''}`);
      }

      console.log('Producto actualizado');

      toast.success('Producto actualizado');
      await loadProducts();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error completo:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    try {
      console.log(`Eliminando producto ID: ${productId}`);
      
      const productToDelete = products.find(p => p.id_producto === productId);
      
      // 1. Eliminar referencias en carrito_items (si existen)
      try {
        const { error: deleteCartItemsError } = await supabase
          .from('carrito_items')
          .delete()
          .eq('id_producto', productId);
        if (deleteCartItemsError) {
          console.warn('Advertencia eliminando carrito_items:', deleteCartItemsError);
        } else {
          console.log('carrito_items asociados eliminados');
        }
      } catch (e) {
        console.warn('Error eliminando carrito_items (continuando):', e);
      }

      // 2. Eliminar referencias en pedido_items (foreign key constraint)
      try {
        const { error: deleteItemsError } = await supabase
          .from('pedido_items')
          .delete()
          .eq('id_producto', productId);
        if (deleteItemsError) {
          console.warn('Advertencia eliminando pedido_items:', deleteItemsError);
        } else {
          console.log('pedido_items asociados eliminados');
        }
      } catch (e) {
        console.warn('Error eliminando pedido_items (continuando):', e);
      }

      // 3. Eliminar imagen del Storage
      if (productToDelete?.imagen_url) {
        try {
          console.log(`Imagen a eliminar: ${productToDelete.imagen_url}`);
          
          const urlParts = productToDelete.imagen_url.split('/');
          const fileName = urlParts[urlParts.length - 1];
          
          console.log(`Eliminando archivo de Storage: ${fileName}`);
          
          const { error: deleteStorageError } = await supabase.storage
            .from('Imagenes')
            .remove([fileName]);
          
          if (deleteStorageError) {
            console.warn('Error eliminando imagen (continuando):', deleteStorageError);
          } else {
            console.log(`Imagen eliminada de Storage`);
          }
        } catch (storageError) {
          console.warn('Error procesando eliminacion de imagen:', storageError);
        }
      }
      
      // 3. Finalmente eliminar el producto
      const { error } = await supabase
        .from('productos')
        .delete()
        .eq('id_producto', productId);

      if (error) {
        console.error('Error de Supabase:', error);
        throw error;
      }
      
      console.log('Producto eliminado de la BD');
      toast.success('Producto e imagen eliminados correctamente');
      await loadProducts();
    } catch (error) {
      console.error('Error eliminando producto:', error);
      let errorMessage = 'Error desconocido';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null && 'message' in error) {
        errorMessage = (error as any).message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      toast.error(`Error al eliminar el producto: ${errorMessage}`);
    }
  };

  const toggleEducationLevel = (level: string) => {
    setFormData(prev => ({
      ...prev,
      educationLevels: prev.educationLevels.includes(level)
        ? prev.educationLevels.filter(l => l !== level)
        : [...prev.educationLevels, level]
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'escritura',
      price: '',
      stock: '',
      description: '',
      educationLevels: [],
    });
    setImageFile(null);
    setImagePreview('');
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Gestion de Productos</h2>
          <p className="text-gray-600 text-sm md:text-base">
            Administra el catalogo de productos escolares
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProduct ? 'Editar Producto' : 'Crear Producto'}
              </DialogTitle>
              <DialogDescription>
                {editingProduct 
                  ? 'Modifique la informacion del producto'
                  : 'Registre un nuevo producto escolar'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-4">
                <Label>Imagen del Producto</Label>
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <div className="flex-1">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                      {imagePreview ? (
                        <div className="relative">
                          <img 
                            src={imagePreview} 
                            alt="Preview" 
                            className="w-full max-w-xs h-48 object-cover rounded-lg mx-auto"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-8 w-8 rounded-full"
                            onClick={removeImage}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="py-8">
                          <ImageIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 mb-2">Suba una imagen del producto</p>
                          <p className="text-sm text-gray-500 mb-4">
                            JPG, PNG o WebP Max. 5MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Input
                      id="image"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Label 
                      htmlFor="image"
                      className="cursor-pointer flex items-center justify-center gap-2 px-4 py-3 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors"
                    >
                      <Upload className="h-5 w-5" />
                      {imagePreview ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
                    </Label>
                    <p className="text-sm text-gray-500">
                      La imagen sera visible en la app movil
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Producto*</Label>
                  <Input
                    id="name"
                    placeholder="Ej: Cuaderno Profesional 100 hojas"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Categoria*</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value: string) => 
                      setFormData({...formData, category: value})
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="escritura">Escritura</SelectItem>
                      <SelectItem value="papeleria">Papeleria</SelectItem>
                      <SelectItem value="arte">Arte</SelectItem>
                      <SelectItem value="matematicas">Matematicas</SelectItem>
                      <SelectItem value="organizacion">Organizacion</SelectItem>
                      <SelectItem value="computo">Computo</SelectItem>
                      <SelectItem value="ciencias">Ciencias</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Precio Unitario*</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock*</Label>
                  <Input
                    id="stock"
                    type="number"
                    placeholder="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    min="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripcion (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Descripcion detallada del producto..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Niveles Educativos</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['kinder', 'primaria', 'secundaria', 'preparatoria', 'universidad', 'maestro'] as const).map((level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <Checkbox
                        id={`level-${level}`}
                        checked={formData.educationLevels.includes(level)}
                        onCheckedChange={() => toggleEducationLevel(level)}
                      />
                      <Label
                        htmlFor={`level-${level}`}
                        className="text-sm font-normal cursor-pointer capitalize"
                      >
                        {level === 'kinder' ? 'Kinder' : 
                         level === 'maestro' ? 'Maestro' : 
                         level}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={editingProduct ? handleUpdateProduct : handleCreateProduct} disabled={uploading}>
                {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingProduct ? 'Actualizar Producto' : 'Crear Producto'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar productos por nombre o descripcion..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las Categorias</SelectItem>
            <SelectItem value="escritura">Escritura</SelectItem>
            <SelectItem value="papeleria">Papeleria</SelectItem>
            <SelectItem value="arte">Arte</SelectItem>
            <SelectItem value="matematicas">Matematicas</SelectItem>
            <SelectItem value="organizacion">Organizacion</SelectItem>
            <SelectItem value="computo">Computo</SelectItem>
            <SelectItem value="ciencias">Ciencias</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Productos</CardTitle>
            <Package className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.filter(p => p.estatus === 'Activo').length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Stock Critico</CardTitle>
            <Package className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => p.stock_actual < 5 && p.estatus === 'Activo').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Bajo Stock</CardTitle>
            <Package className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter(p => p.stock_actual >= 5 && p.stock_actual < 20 && p.estatus === 'Activo').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Productos Registrados</CardTitle>
          <CardDescription>
            Catalogo completo de productos escolares con imagenes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-4 text-left font-medium w-24">Imagen</th>
                      <th className="p-4 text-left font-medium">Producto</th>
                      <th className="p-4 text-left font-medium">Categoria</th>
                      <th className="p-4 text-left font-medium">Precio</th>
                      <th className="p-4 text-left font-medium">Stock</th>
                      <th className="p-4 text-left font-medium">Estado</th>
                      <th className="p-4 text-left font-medium">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id_producto} className="border-b hover:bg-gray-50">
                        <td className="p-4">
                          <div className="h-16 w-16 rounded-lg overflow-hidden border bg-gray-100">
                            {product.imagen_url ? (
                              <img 
                                src={product.imagen_url} 
                                alt={product.nombre_producto}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=300&fit=crop&q=80';
                                }}
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center">
                                <ImageIcon className="h-8 w-8 text-gray-400" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">{product.nombre_producto}</div>
                          <div className="text-xs text-gray-500">
                            ID: {product.id_producto}
                          </div>
                          {product.descripcion && (
                            <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {product.descripcion}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <Badge className={getCategoryColor(product.categoria_nombre || getCategoryNameFromId(product.id_categoria))}>
                            {product.categoria_nombre || getCategoryNameFromId(product.id_categoria)}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-lg">${parseFloat(product.precio_unidad).toFixed(2)}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${getStockIndicatorColor(product.stock_actual)}`} />
                            <span className="font-medium">{product.stock_actual}</span>
                            <span className="text-gray-500">unidades</span>
                          </div>
                          {getStockStatus(product.stock_actual)}
                        </td>
                        <td className="p-4">
                          {product.estatus === 'Activo' ? (
                            <Badge className="bg-green-500">Activo</Badge>
                          ) : (
                            <Badge variant="outline">Inactivo</Badge>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditProduct(product)}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteProduct(product.id_producto)}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Eliminar
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">No se encontraron productos activos</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
