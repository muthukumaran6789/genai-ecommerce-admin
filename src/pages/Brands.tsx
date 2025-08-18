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
  Link,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, OpenInNew as OpenInNewIcon } from '@mui/icons-material'
import BrandForm from '../components/BrandForm'
import { Brand } from '../types'

export default function Brands() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [editBrand, setEditBrand] = useState<Brand | undefined>()
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleAdd = () => {
    setFormMode('add')
    setEditBrand(undefined)
    setOpenForm(true)
  }

  const handleEdit = (brand: Brand) => {
    setFormMode('edit')
    setEditBrand(brand)
    setOpenForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this brand?')) return

    try {
      const res = await fetch(`http://localhost:3000/brands/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (!res.ok) throw new Error('Failed to delete brand')
      
      setBrands(brands.filter(brand => brand.id !== id))
      showSnackbar('Brand deleted successfully', 'success')
    } catch (error) {
      console.error('Error deleting brand:', error)
      showSnackbar('Error deleting brand', 'error')
    }
  }

  const handleSubmit = async (brandData: Omit<Brand, 'id'>) => {
    try {
      if (formMode === 'add') {
        const res = await fetch('http://localhost:3000/brands', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(brandData),
        })

        if (!res.ok) throw new Error('Failed to add brand')
        
        const newBrand = await res.json()
        setBrands([...brands, newBrand])
        showSnackbar('Brand added successfully', 'success')
      } else if (editBrand?.id) {
        const res = await fetch(`http://localhost:3000/brands/${editBrand.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(brandData),
        })

        if (!res.ok) throw new Error('Failed to update brand')
        
        const updatedBrand = await res.json()
        setBrands(brands.map(brand => 
          brand.id === editBrand.id ? updatedBrand : brand
        ))
        showSnackbar('Brand updated successfully', 'success')
      }
      setOpenForm(false)
    } catch (error) {
      console.error('Error submitting brand:', error)
      showSnackbar('Error saving brand', 'error')
      throw error
    }
  }

  useEffect(() => {
    let isMounted = true
    
    const loadBrands = async () => {
      try {
        const controller = new AbortController()
        const res = await fetch('http://localhost:3000/brands', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          signal: controller.signal
        })
        
        if (!res.ok) throw new Error('Failed to fetch brands')
        
        const data = await res.json()
        
        if (isMounted) {
          setBrands(Array.isArray(data) ? data : data.brands || [])
        }
        
        return controller
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Brands fetch was aborted')
        } else {
          console.error('Error fetching brands:', error)
          if (isMounted) {
            showSnackbar('Error fetching brands', 'error')
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadBrands()
    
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
        Brands
      </Typography>
      <Button variant="contained" color="primary" sx={{ mb: 2 }} onClick={handleAdd}>
        Add New Brand
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Website</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {brands.map((brand) => (
              <TableRow key={brand.id}>
                <TableCell>{brand.name}</TableCell>
                <TableCell>{brand.description || '-'}</TableCell>
                <TableCell>
                  {brand.website ? (
                    <Link href={brand.website} target="_blank" rel="noopener noreferrer">
                      {brand.website}
                      <OpenInNewIcon fontSize="small" sx={{ ml: 0.5, verticalAlign: 'middle' }} />
                    </Link>
                  ) : '-'}
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(brand)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(brand.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <BrandForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        initialData={editBrand}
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
