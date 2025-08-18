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
import SubcategoryForm from '../components/SubcategoryForm'
import { Subcategory } from '../types'

export default function Subcategories() {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [editSubcategory, setEditSubcategory] = useState<Subcategory | undefined>()
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleAdd = () => {
    setFormMode('add')
    setEditSubcategory(undefined)
    setOpenForm(true)
  }

  const handleEdit = (subcategory: Subcategory) => {
    setFormMode('edit')
    setEditSubcategory(subcategory)
    setOpenForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this subcategory?')) return

    try {
      const res = await fetch(`http://localhost:3000/subcategories/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (!res.ok) throw new Error('Failed to delete subcategory')
      
      setSubcategories(subcategories.filter(subcategory => subcategory._id !== id))
      showSnackbar('Subcategory deleted successfully', 'success')
    } catch (error) {
      console.error('Error deleting subcategory:', error)
      showSnackbar('Error deleting subcategory', 'error')
    }
  }

  const handleSubmit = async (subcategoryData: Omit<Subcategory, '_id'>) => {
    try {
      if (formMode === 'add') {
        const res = await fetch('http://localhost:3000/subcategories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(subcategoryData),
        })

        if (!res.ok) throw new Error('Failed to add subcategory')
        
        const newSubcategory = await res.json()
        setSubcategories([...subcategories, newSubcategory])
        showSnackbar('Subcategory added successfully', 'success')
      } else if (editSubcategory?._id) {
        const res = await fetch(`http://localhost:3000/subcategories/${editSubcategory._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(subcategoryData),
        })

        if (!res.ok) throw new Error('Failed to update subcategory')
        
        const updatedSubcategory = await res.json()
        setSubcategories(subcategories.map(subcategory => 
          subcategory._id === editSubcategory._id ? updatedSubcategory : subcategory
        ))
        showSnackbar('Subcategory updated successfully', 'success')
      }
      setOpenForm(false)
    } catch (error) {
      console.error('Error submitting subcategory:', error)
      showSnackbar('Error saving subcategory', 'error')
      throw error
    }
  }

  useEffect(() => {
    let isMounted = true
    
    const loadSubcategories = async () => {
      try {
        const controller = new AbortController()
        const res = await fetch('http://localhost:3000/subcategories', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          signal: controller.signal
        })
        
        if (!res.ok) throw new Error('Failed to fetch subcategories')
        
        const data = await res.json()
        
        if (isMounted) {
          setSubcategories(Array.isArray(data) ? data : data.subcategories || [])
        }
        
        return controller
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Subcategories fetch was aborted')
        } else {
          console.error('Error fetching subcategories:', error)
          if (isMounted) {
            showSnackbar('Error fetching subcategories', 'error')
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadSubcategories()
    
    return () => {
      isMounted = false
    }
  }, [])

  if (loading) {
    return <Typography>Loading...</Typography>
  }

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Subcategories
      </Typography>
      <Button variant="contained" color="primary" sx={{ mb: 2 }} onClick={handleAdd}>
        Add New Subcategory
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {subcategories.map((subcategory) => (
              <TableRow key={subcategory._id}>
                <TableCell>{subcategory.name}</TableCell>
                <TableCell>{subcategory.description}</TableCell>
                <TableCell>
                  {subcategory.category && typeof subcategory.category === 'object' && subcategory.category.name 
                    ? subcategory.category.name 
                    : '-'
                  }
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(subcategory)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(subcategory._id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <SubcategoryForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editSubcategory}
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
