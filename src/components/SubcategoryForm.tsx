import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import { Subcategory, Category } from '../types'
import { API_BASE } from '../config/api'

interface SubcategoryFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (subcategory: Omit<Subcategory, '_id'>) => Promise<void>;
  initialData?: Subcategory;
  mode: 'add' | 'edit';
}

export default function SubcategoryForm({ open, onClose, onSubmit, initialData, mode }: SubcategoryFormProps) {
  const [formData, setFormData] = useState<Omit<Subcategory, '_id'>>({
    name: '',
    description: '',
    category: ''
  })
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        description: initialData.description,
        category: typeof initialData.category === 'object' 
          ? initialData.category?._id || '' 
          : initialData.category || ''
      })
    } else {
      setFormData({
        name: '',
        description: '',
        category: ''
      })
    }
  }, [initialData])

  useEffect(() => {
    let isMounted = true
    
    const fetchCategories = async () => {
      try {
        const controller = new AbortController()
  const res = await fetch(`${API_BASE}/categories`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          signal: controller.signal
        })
        
        if (!res.ok) throw new Error('Failed to fetch categories')
        
        const data = await res.json()
        
        if (isMounted) {
          setCategories(Array.isArray(data) ? data : data.categories || [])
        }
        
        return controller
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Categories fetch was aborted')
        } else {
          console.error('Error fetching categories:', error)
        }
      }
    }

    if (open) {
      fetchCategories()
    }
    
    return () => {
      isMounted = false
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      await onSubmit(formData)
      onClose()
    } catch (error) {
      console.error('Error submitting subcategory:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{mode === 'add' ? 'Add New Subcategory' : 'Edit Subcategory'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Name"
            type="text"
            fullWidth
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Description"
            type="text"
            fullWidth
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <FormControl fullWidth margin="dense" required>
            <InputLabel>Category</InputLabel>
            <Select
              value={formData.category || ''}
              label="Category"
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              {categories.map((category) => (
                <MenuItem key={category._id} value={category._id}>
                  {category.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : mode === 'add' ? 'Add' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
