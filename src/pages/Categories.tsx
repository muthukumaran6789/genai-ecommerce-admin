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
import CategoryForm from '../components/CategoryForm'

export interface Category {
  _id: string
  name: string
  description: string
}

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [editCategory, setEditCategory] = useState<Category | undefined>()
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleAdd = () => {
    setFormMode('add')
    setEditCategory(undefined)
    setOpenForm(true)
  }

  const handleEdit = (category: Category) => {
    setFormMode('edit')
    setEditCategory(category)
    setOpenForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return

    try {
      const res = await fetch(`http://localhost:3000/categories/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (!res.ok) throw new Error('Failed to delete category')
      
      setCategories(categories.filter(category => category._id !== id))
      showSnackbar('Category deleted successfully', 'success')
    } catch (error) {
      console.error('Error deleting category:', error)
      showSnackbar('Error deleting category', 'error')
    }
  }

  const handleSubmit = async (categoryData: Omit<Category, '_id'>) => {
    try {
      if (formMode === 'add') {
        const res = await fetch('http://localhost:3000/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(categoryData),
        })

        if (!res.ok) throw new Error('Failed to add category')
        
        const data = await res.json()
        setCategories([...categories, data])
        showSnackbar('Category added successfully', 'success')
      } else if (editCategory?._id) {
        const res = await fetch(`http://localhost:3000/categories/${editCategory._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(categoryData),
        })

        if (!res.ok) throw new Error('Failed to update category')
        
        const data = await res.json()
        setCategories(categories.map(c => c._id === editCategory._id ? data : c))
        showSnackbar('Category updated successfully', 'success')
      }
      setOpenForm(false)
    } catch (error) {
      console.error('Error submitting category:', error)
      showSnackbar('Error saving category', 'error')
      throw error
    }
  }

  useEffect(() => {
    let mounted = true
    
    const loadCategories = async () => {
      try {
        setLoading(true)
        const res = await fetch('http://localhost:3000/categories', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        if (!res.ok) {
          throw new Error('Failed to fetch categories')
        }
        const data = await res.json()
        if (mounted) {
          setCategories(data)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        if (mounted) {
          showSnackbar('Error fetching categories', 'error')
          setCategories([])
          setLoading(false)
        }
      }
    }

    loadCategories()
    
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Categories
      </Typography>
      <Button variant="contained" color="primary" sx={{ mb: 2 }} onClick={handleAdd}>
        Add New Category
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!loading && categories.map((category) => (
              <TableRow key={category._id}>
                <TableCell>{category.name}</TableCell>
                <TableCell>{category.description}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(category)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(category._id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {loading && (
              <TableRow>
                <TableCell colSpan={3} align="center">Loading categories...</TableCell>
              </TableRow>
            )}
            {!loading && categories.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} align="center">No categories found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <CategoryForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editCategory}
        mode={formMode}
      />
    </div>
  )
}
