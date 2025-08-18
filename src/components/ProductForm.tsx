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
  Box,
  Typography,
  Chip,
  Switch,
  FormControlLabel,
  Grid,
  Autocomplete,
  SelectChangeEvent,
} from '@mui/material'
import { Product, Brand, Category, Subcategory, ProductApiPayload } from '../types'

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (product: ProductApiPayload) => Promise<void>;
  initialData?: Product;
  mode: 'add' | 'edit';
}

export default function ProductForm({ open, onClose, onSubmit, initialData, mode }: ProductFormProps) {
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    name: '',
    description: '',
    brand: '',
    price: 0,
    unit: '',
    stock: 0,
    category: '',
    subcategory: '',
    tags: [],
    attributes: {},
    nutrition: { calories: 0, sugar: 0 },
    dietaryLabels: [],
    promotion: { isOnDiscount: false, discountPercent: 0, validTill: '' },
    seasonalTags: [],
    imageUrl: '',
    isActive: true
  })
  const [loading, setLoading] = useState(false)
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [tagInput, setTagInput] = useState('')
  const [attributeKey, setAttributeKey] = useState('')
  const [attributeValue, setAttributeValue] = useState('')

  const dietaryLabelOptions = ['vegetarian', 'vegan', 'gluten-free', 'organic', 'sugar-free']
  const seasonalTagOptions = ['summer', 'winter', 'spring', 'autumn', 'festive', 'holiday']

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        description: initialData.description,
        brand: typeof initialData.brand === 'object' 
          ? initialData.brand?.id || '' 
          : initialData.brand || '',
        price: initialData.price,
        unit: initialData.unit || '',
        stock: initialData.stock,
        category: initialData.category || '',
        subcategory: initialData.subcategory || '',
        tags: initialData.tags || [],
        attributes: initialData.attributes || {},
        nutrition: initialData.nutrition || { calories: 0, sugar: 0 },
        dietaryLabels: initialData.dietaryLabels || [],
        promotion: initialData.promotion || { isOnDiscount: false, discountPercent: 0, validTill: '' },
        seasonalTags: initialData.seasonalTags || [],
        imageUrl: initialData.imageUrl || '',
        isActive: initialData.isActive !== undefined ? initialData.isActive : true
      })
    } else {
      setFormData({
        name: '',
        description: '',
        brand: '',
        price: 0,
        unit: '',
        stock: 0,
        category: '',
        subcategory: '',
        tags: [],
        attributes: {},
        nutrition: { calories: 0, sugar: 0 },
        dietaryLabels: [],
        promotion: { isOnDiscount: false, discountPercent: 0, validTill: '' },
        seasonalTags: [],
        imageUrl: '',
        isActive: true
      })
    }
  }, [initialData])

  useEffect(() => {
    let isMounted = true
    
    const fetchBrands = async () => {
      try {
        console.log('ProductForm - Fetching brands...')
        const controller = new AbortController()
        
        const res = await fetch('http://localhost:3000/brands', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          signal: controller.signal
        })
        
        if (!res.ok) {
          console.warn('Brands API not available, using mock data')
          // Fallback to mock data if brands API is not available
          const mockBrands = [
            { id: 'brand1', name: 'ACT II', description: 'Snack brand', website: '' },
            { id: 'brand2', name: 'Tropicana', description: 'Juice brand', website: '' },
            { id: 'brand3', name: 'Maggi', description: 'Food brand', website: '' },
            { id: 'brand4', name: 'Britannia', description: 'Biscuit brand', website: '' }
          ]
          if (isMounted) {
            setBrands(mockBrands)
            console.log('ProductForm - Using mock brands:', mockBrands)
          }
          return controller
        }
        
        const data = await res.json()
        const brandsList = Array.isArray(data) ? data : data.brands || []
        
        // Normalize brands data - convert _id to id if needed
        const normalizedBrands = brandsList.map((brand: any) => ({
          ...brand,
          id: brand.id || brand._id, // Use id if available, otherwise use _id
        }))
        
        if (isMounted) {
          console.log('ProductForm - Raw brands from API:', brandsList)
          console.log('ProductForm - Normalized brands:', normalizedBrands)
          setBrands(normalizedBrands)
        }
        
        return controller
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log('Brands fetch was aborted')
        } else {
          console.error('Error fetching brands:', error)
          // Fallback to mock data on error
          const mockBrands = [
            { id: 'brand1', name: 'ACT II', description: 'Snack brand', website: '' },
            { id: 'brand2', name: 'Tropicana', description: 'Juice brand', website: '' },
            { id: 'brand3', name: 'Maggi', description: 'Food brand', website: '' },
            { id: 'brand4', name: 'Britannia', description: 'Biscuit brand', website: '' }
          ]
          if (isMounted) {
            setBrands(mockBrands)
            console.log('ProductForm - Using mock brands due to error:', mockBrands)
          }
        }
      }
    }

    if (open) {
      fetchBrands()
    }
    
    return () => {
      isMounted = false
    }
  }, [open])

  useEffect(() => {
    let isMounted = true
    
    const fetchCategoriesAndSubcategories = async () => {
      try {
        console.log('ProductForm - Fetching categories and subcategories...')
        
        // Fetch categories
        const categoriesRes = await fetch('http://localhost:3000/categories', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json()
          if (isMounted) {
            console.log('ProductForm - Loaded categories:', categoriesData)
            setCategories(Array.isArray(categoriesData) ? categoriesData : categoriesData.categories || [])
          }
        }
        
        // Fetch subcategories
        const subcategoriesRes = await fetch('http://localhost:3000/subcategories', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        
        if (subcategoriesRes.ok) {
          const subcategoriesData = await subcategoriesRes.json()
          if (isMounted) {
            console.log('ProductForm - Loaded subcategories:', subcategoriesData)
            setSubcategories(Array.isArray(subcategoriesData) ? subcategoriesData : subcategoriesData.subcategories || [])
          }
        }
        
      } catch (error) {
        console.error('ProductForm - Error fetching categories/subcategories:', error)
      }
    }

    if (open) {
      fetchCategoriesAndSubcategories()
    }
    
    return () => {
      isMounted = false
    }
  }, [open])

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] })
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(tag => tag !== tagToRemove) })
  }

  const addAttribute = () => {
    if (attributeKey.trim() && attributeValue.trim()) {
      setFormData({ 
        ...formData, 
        attributes: { ...formData.attributes, [attributeKey.trim()]: attributeValue.trim() }
      })
      setAttributeKey('')
      setAttributeValue('')
    }
  }

  const removeAttribute = (keyToRemove: string) => {
    const newAttributes = { ...formData.attributes }
    delete newAttributes[keyToRemove]
    setFormData({ ...formData, attributes: newAttributes })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      console.log('ProductForm - Original formData:', formData)
      
      // Transform formData to match API structure
      const apiPayload: ProductApiPayload = {
        name: formData.name,
        description: formData.description,
        brand: typeof formData.brand === 'string' ? formData.brand : formData.brand?.id || '', // Ensure it's a string ID
        price: formData.price,
        unit: formData.unit,
        stock: formData.stock,
        categoryId: formData.category, // Map category to categoryId
        subcategoryId: formData.subcategory, // Map subcategory to subcategoryId
        tags: formData.tags,
        attributes: formData.attributes,
        nutrition: formData.nutrition,
        dietaryLabels: formData.dietaryLabels,
        promotion: formData.promotion,
        seasonalTags: formData.seasonalTags,
        imageUrl: formData.imageUrl
      }
      
      console.log('ProductForm - API payload:', apiPayload)
      console.log('ProductForm - Brand ID:', apiPayload.brand)
      console.log('ProductForm - Category ID:', apiPayload.categoryId)
      console.log('ProductForm - Subcategory ID:', apiPayload.subcategoryId)
      
      await onSubmit(apiPayload)
      onClose()
    } catch (error) {
      console.error('Error submitting product:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{mode === 'add' ? 'Add New Product' : 'Edit Product'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Basic Information</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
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
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="dense">
                <InputLabel id="brand-select-label">Brand</InputLabel>
                <Select
                  labelId="brand-select-label"
                  value={typeof formData.brand === 'string' ? formData.brand : ''}
                  label="Brand"
                  onChange={(event: SelectChangeEvent<string>) => {
                    console.log('ProductForm - Full event:', event)
                    console.log('ProductForm - Event target:', event.target)
                    console.log('ProductForm - Event target value:', event.target.value)
                    const value = event.target.value
                    console.log('ProductForm - Brand selected:', value)
                    console.log('ProductForm - Type of value:', typeof value)
                    setFormData(prev => {
                      console.log('ProductForm - Previous formData:', prev)
                      const newFormData = { ...prev, brand: value }
                      console.log('ProductForm - New formData:', newFormData)
                      return newFormData
                    })
                  }}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {brands.map((brand) => {
                    return (
                      <MenuItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </MenuItem>
                    )
                  })}
                </Select>
              </FormControl>
              {/* Debug info */}
              <Typography variant="caption" color="textSecondary">
                Current brand: {typeof formData.brand === 'string' ? formData.brand || 'None selected' : 'Invalid brand'} | Available brands: {brands.length}
              </Typography>
              {/* Test button for debugging */}
              <Button 
                size="small" 
                onClick={() => {
                  console.log('Test button - Setting brand to brand1')
                  setFormData(prev => ({ ...prev, brand: 'brand1' }))
                }}
              >
                Test Set Brand1
              </Button>
            </Grid>
            <Grid item xs={12}>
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
            </Grid>
            
            {/* Pricing and Stock */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Pricing & Stock</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                margin="dense"
                label="Price"
                type="number"
                fullWidth
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                margin="dense"
                label="Unit"
                type="text"
                fullWidth
                required
                placeholder="e.g., 2000ml, piece, kg"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                margin="dense"
                label="Stock"
                type="number"
                fullWidth
                required
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
              />
            </Grid>
            
            {/* Category */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Category</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="dense">
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category || ''}
                  label="Category"
                  onChange={(e) => {
                    console.log('Category selected:', e.target.value)
                    setFormData({ ...formData, category: e.target.value, subcategory: '' })
                  }}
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
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="dense" disabled={!formData.category}>
                <InputLabel>Subcategory</InputLabel>
                <Select
                  value={formData.subcategory || ''}
                  label="Subcategory"
                  onChange={(e) => {
                    console.log('Subcategory selected:', e.target.value)
                    setFormData({ ...formData, subcategory: e.target.value })
                  }}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {formData.category && subcategories
                    .filter(subcategory => 
                      typeof subcategory.category === 'string' 
                        ? subcategory.category === formData.category
                        : subcategory.category._id === formData.category
                    )
                    .map((subcategory) => (
                      <MenuItem key={subcategory._id} value={subcategory._id}>
                        {subcategory.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
            
            {/* Tags */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Tags</Typography>
            </Grid>
            <Grid item xs={12} md={8}>
              <TextField
                margin="dense"
                label="Add Tag"
                type="text"
                fullWidth
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button 
                variant="outlined" 
                onClick={addTag}
                sx={{ mt: 1.5, height: '56px' }}
                fullWidth
              >
                Add Tag
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.tags.map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    onDelete={() => removeTag(tag)}
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Grid>
            
            {/* Attributes */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Attributes</Typography>
            </Grid>
            <Grid item xs={12} md={5}>
              <TextField
                margin="dense"
                label="Attribute Key"
                type="text"
                fullWidth
                value={attributeKey}
                onChange={(e) => setAttributeKey(e.target.value)}
                placeholder="e.g., flavor, packaging"
              />
            </Grid>
            <Grid item xs={12} md={5}>
              <TextField
                margin="dense"
                label="Attribute Value"
                type="text"
                fullWidth
                value={attributeValue}
                onChange={(e) => setAttributeValue(e.target.value)}
                placeholder="e.g., Orange, PET Bottle"
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <Button 
                variant="outlined" 
                onClick={addAttribute}
                sx={{ mt: 1.5, height: '56px' }}
                fullWidth
              >
                Add
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {Object.entries(formData.attributes).map(([key, value]) => (
                  <Chip
                    key={key}
                    label={`${key}: ${value}`}
                    onDelete={() => removeAttribute(key)}
                    color="secondary"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Grid>
            
            {/* Nutrition */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Nutrition Information</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                margin="dense"
                label="Calories"
                type="number"
                fullWidth
                value={formData.nutrition.calories}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  nutrition: { ...formData.nutrition, calories: Number(e.target.value) }
                })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                margin="dense"
                label="Sugar (g)"
                type="number"
                fullWidth
                value={formData.nutrition.sugar}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  nutrition: { ...formData.nutrition, sugar: Number(e.target.value) }
                })}
              />
            </Grid>
            
            {/* Dietary Labels */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Dietary Labels</Typography>
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                multiple
                options={dietaryLabelOptions}
                value={formData.dietaryLabels}
                onChange={(_, newValue) => setFormData({ ...formData, dietaryLabels: newValue })}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip variant="outlined" label={option} {...getTagProps({ index })} />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    label="Dietary Labels"
                    placeholder="Select dietary labels"
                  />
                )}
              />
            </Grid>
            
            {/* Seasonal Tags */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Seasonal Tags</Typography>
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                multiple
                options={seasonalTagOptions}
                value={formData.seasonalTags}
                onChange={(_, newValue) => setFormData({ ...formData, seasonalTags: newValue })}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip variant="outlined" label={option} {...getTagProps({ index })} />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    label="Seasonal Tags"
                    placeholder="Select seasonal tags"
                  />
                )}
              />
            </Grid>
            
            {/* Promotion */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Promotion</Typography>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.promotion.isOnDiscount}
                    onChange={(e) => setFormData({
                      ...formData,
                      promotion: { ...formData.promotion, isOnDiscount: e.target.checked }
                    })}
                  />
                }
                label="On Discount"
              />
            </Grid>
            {formData.promotion.isOnDiscount && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    margin="dense"
                    label="Discount Percent"
                    type="number"
                    fullWidth
                    value={formData.promotion.discountPercent}
                    onChange={(e) => setFormData({
                      ...formData,
                      promotion: { ...formData.promotion, discountPercent: Number(e.target.value) }
                    })}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    margin="dense"
                    label="Valid Till"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={formData.promotion.validTill}
                    onChange={(e) => setFormData({
                      ...formData,
                      promotion: { ...formData.promotion, validTill: e.target.value }
                    })}
                  />
                </Grid>
              </>
            )}
            
            {/* Image and Status */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Additional Information</Typography>
            </Grid>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Image URL"
                type="url"
                fullWidth
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://example.com/product-image.jpg"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                }
                label="Active Product"
              />
            </Grid>
          </Grid>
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
