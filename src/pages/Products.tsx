import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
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
  Box,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, Clear as ClearIcon } from '@mui/icons-material'
import ProductForm from '../components/ProductForm'
import { Product, ProductApiPayload } from '../types'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [openForm, setOpenForm] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | undefined>()
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalProducts, setTotalProducts] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  
  // Category filter from URL
  const categoryFilter = searchParams.get('category')

  useEffect(() => {
    let isMounted = true
    
    const loadProductsWithAbort = async () => {
      try {
        let url = `http://localhost:3000/products?page=${currentPage}&limit=${pageSize}`
        
        // Add category filter if present
        if (categoryFilter) {
          url += `&category=${categoryFilter}`
        }
        
        const controller = new AbortController()
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          signal: controller.signal
        })
        
        if (!res.ok) throw new Error('Failed to fetch products')
        
        const data = await res.json()
        
        if (isMounted) {
          setProducts(data.products || [])
          setTotalProducts(data.total || 0)
          setTotalPages(Math.ceil((data.total || 0) / pageSize))
        }
        
        return controller
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Products fetch was aborted')
        } else {
          console.error('Error fetching products:', error)
          if (isMounted) {
            showSnackbar('Error fetching products', 'error')
          }
        }
      }
    }

    loadProductsWithAbort()
    
    return () => {
      isMounted = false
    }
  }, [currentPage, pageSize, categoryFilter])

  const loadProducts = async () => {
    try {
      let url = `http://localhost:3000/products?page=${currentPage}&limit=${pageSize}`
      
      // Add category filter if present
      if (categoryFilter) {
        url += `&category=${categoryFilter}`
      }
      
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })
      const data = await res.json()
      setProducts(data.products || [])
      setTotalProducts(data.total || 0)
      setTotalPages(Math.ceil((data.total || 0) / pageSize))
    } catch (error) {
      console.error('Error fetching products:', error)
      showSnackbar('Error fetching products', 'error')
    }
  }

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }

  const clearCategoryFilter = () => {
    setSearchParams({})
    setCurrentPage(1)
  }

  const handleAdd = () => {
    setFormMode('add')
    setEditProduct(undefined)
    setOpenForm(true)
  }

  const handleEdit = (product: Product) => {
    setFormMode('edit')
    // Create a copy of the product with brand as string for editing
    const editableProduct = {
      ...product,
      brand: typeof product.brand === 'object' 
        ? product.brand?.id || '' 
        : product.brand || ''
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
      
      // If we're on a page with only one item and it's not the first page, go to previous page
      if (products.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1)
      } else {
        await loadProducts()
      }
      showSnackbar('Product deleted successfully', 'success')
    } catch (error) {
      console.error('Error deleting product:', error)
      showSnackbar('Error deleting product', 'error')
    }
  }

  const handleSubmit = async (productData: ProductApiPayload) => {
    try {
      console.log('Products page - Received productData:', productData)
      console.log('Products page - Brand value:', productData.brand)
      console.log('Products page - Category ID:', productData.categoryId)
      console.log('Products page - Subcategory ID:', productData.subcategoryId)
      
      if (formMode === 'add') {
        const requestBody = JSON.stringify(productData)
        console.log('Products page - Request body:', requestBody)
        
        const res = await fetch('http://localhost:3000/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: requestBody,
        })

        if (!res.ok) throw new Error('Failed to add product')
        
        // Refresh the products list to get updated data with populated brands
        await loadProducts()
        showSnackbar('Product added successfully', 'success')
      } else if (editProduct?.id) {
        const res = await fetch(`http://localhost:3000/products/${editProduct.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(productData),
        })

        if (!res.ok) throw new Error('Failed to update product')
        
        // Refresh the products list to get updated data with populated brands
        await loadProducts()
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {categoryFilter ? `${categoryFilter.charAt(0).toUpperCase() + categoryFilter.slice(1)} Products` : 'Products'}
          </Typography>
          {categoryFilter && (
            <Chip
              label={`Filtered by: ${categoryFilter}`}
              onDelete={clearCategoryFilter}
              deleteIcon={<ClearIcon />}
              color="primary"
              variant="outlined"
              sx={{ mb: 1 }}
            />
          )}
        </Box>
        <Button variant="contained" color="primary" onClick={handleAdd}>
          Add New Product
        </Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Brand</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Subcategory</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>
                  {product.brand && typeof product.brand === 'object' && product.brand.name 
                    ? product.brand.name 
                    : '-'
                  }
                </TableCell>
                <TableCell>${product.price}</TableCell>
                <TableCell>{product.unit}</TableCell>
                <TableCell>{product.stock}</TableCell>
                <TableCell>{product.category || '-'}</TableCell>
                <TableCell>{product.subcategory || '-'}</TableCell>
                <TableCell>
                  <Chip 
                    label={product.isActive ? 'Active' : 'Inactive'} 
                    color={product.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(product)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(product.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2">
            Showing {products.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
            {Math.min(currentPage * pageSize, totalProducts)} of {totalProducts} products
          </Typography>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Items per page</InputLabel>
            <Select
              value={pageSize}
              label="Items per page"
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setCurrentPage(1) // Reset to first page when changing page size
              }}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={(_, page) => setCurrentPage(page)}
          color="primary"
          showFirstButton
          showLastButton
        />
      </Box>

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
