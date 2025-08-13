import { useState, useEffect } from 'react'
import {
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Alert,
  Snackbar,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material'
import ProductForm from '../components/ProductForm'
import { Product } from '../types'

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [openForm, setOpenForm] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | undefined>()
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })

  useEffect(() => {
    let mounted = true
    
    const loadProducts = async () => {
      try {
        const res = await fetch('http://localhost:3000/products', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        const data = await res.json()
        if (mounted) {
          setProducts(data.products || [])
        }
      } catch (error) {
        console.error('Error fetching products:', error)
        if (mounted) {
          showSnackbar('Error fetching products', 'error')
        }
      }
    }

    loadProducts()
    
    return () => {
      mounted = false
    }
  }, [])

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleAdd = () => {
    setFormMode('add')
    setEditProduct(undefined)
    setOpenForm(true)
  }

  const handleEdit = (product: Product) => {
    setFormMode('edit')
    // Create a copy of the product with categoryId as string for editing
    const editableProduct = {
      ...product,
      categoryId: typeof product.categoryId === 'object' 
        ? product.categoryId?._id || '' 
        : product.categoryId || ''
    }
    setEditProduct(editableProduct)
    setOpenForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return

    try {
      const res = await fetch(`http://localhost:3000/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (!res.ok) throw new Error('Failed to delete product')
      
      setProducts(products.filter(product => product._id !== id))
      showSnackbar('Product deleted successfully', 'success')
    } catch (error) {
      console.error('Error deleting product:', error)
      showSnackbar('Error deleting product', 'error')
    }
  }

  const handleSubmit = async (productData: Omit<Product, '_id'>) => {
    try {
      if (formMode === 'add') {
        const res = await fetch('http://localhost:3000/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(productData),
        })

        if (!res.ok) throw new Error('Failed to add product')
        
        // Refresh the products list to get updated data with populated categories
        const refreshRes = await fetch('http://localhost:3000/products', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        const refreshData = await refreshRes.json()
        if (refreshData.products) {
          setProducts(refreshData.products)
        }
        showSnackbar('Product added successfully', 'success')
      } else if (editProduct?._id) {
        const res = await fetch(`http://localhost:3000/products/${editProduct._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(productData),
        })

        if (!res.ok) throw new Error('Failed to update product')
        
        // Refresh the products list to get updated data with populated categories
        const refreshRes = await fetch('http://localhost:3000/products', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        const refreshData = await refreshRes.json()
        if (refreshData.products) {
          setProducts(refreshData.products)
        }
        showSnackbar('Product updated successfully', 'success')
      }
      setOpenForm(false)
    } catch (error) {
      console.error('Error submitting product:', error)
      showSnackbar('Error saving product', 'error')
      throw error
    }
  }

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Products
      </Typography>
      <Button variant="contained" color="primary" sx={{ mb: 2 }} onClick={handleAdd}>
        Add New Product
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product._id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.description}</TableCell>
                <TableCell>${product.price}</TableCell>
                <TableCell>{product.stock}</TableCell>
                <TableCell>
                  {product.categoryId && typeof product.categoryId === 'object' && product.categoryId.name 
                    ? product.categoryId.name 
                    : '-'
                  }
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(product)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(product._id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <ProductForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editProduct}
        mode={formMode}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  )
}
