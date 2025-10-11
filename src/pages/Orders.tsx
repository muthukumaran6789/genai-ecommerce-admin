import { useState, useEffect } from 'react'
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  Snackbar,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
} from '@mui/material'
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material'
import { Order } from '../types'
import { API_BASE } from '../config/api'

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  const [updating, setUpdating] = useState<Record<string, boolean>>({})

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }

  useEffect(() => {
    let mounted = true
    
    const loadOrders = async () => {
      try {
        setLoading(true)
  const res = await fetch(`${API_BASE}/orders`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })
        if (!res.ok) {
          throw new Error('Failed to fetch orders')
        }
        const data = await res.json()
        if (mounted) {
          // Normalize response to an array of Order-like objects
          const rawOrders: any[] = Array.isArray(data) ? data : (data.orders || [])
          setOrders(rawOrders as Order[])
          setLoading(false)
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
        if (mounted) {
          showSnackbar('Error fetching orders', 'error')
          setOrders([])
          setLoading(false)
        }
      }
    }

    loadOrders()
    
    return () => {
      mounted = false
    }
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'placed':
        return 'warning'
      case 'processing':
        return 'info'
      case 'shipped':
        return 'primary'
      case 'delivered':
        return 'success'
      case 'cancelled':
        return 'error'
      default: return 'default'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const possibleStatuses = [
    'placed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ] as const

  const updateOrderStatus = async (orderId: string, nextStatus: string) => {
    // Avoid no-op updates
    const current = orders.find((o) => o._id === orderId)
    if (current && (current.status as string) === nextStatus) return

    // optimistic update
    const prev = orders
    setUpdating((u) => ({ ...u, [orderId]: true }))
    setOrders((o) => o.map((ord) => (ord._id === orderId ? { ...ord, status: nextStatus as any } : ord)))
    try {
  const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (!res.ok) throw new Error('Failed to update status')

      // Try to merge server response if present (handles 200 with body)
      try {
        if (res.status !== 204) {
          const payload = await res.json().catch(() => null as any)
          const updated = payload?.order ?? payload
          if (updated && typeof updated === 'object') {
            setOrders((o) => o.map((ord) => (ord._id === orderId ? { ...ord, ...updated } : ord)))
          }
        }
      } catch {
        // ignore parse errors and keep optimistic state
      }
      showSnackbar('Order status updated', 'success')
    } catch (err) {
      console.error('Update status error', err)
      // rollback
      setOrders(prev)
      showSnackbar('Failed to update order status', 'error')
    } finally {
      setUpdating((u) => ({ ...u, [orderId]: false }))
    }
  }

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Orders
      </Typography>
      
      {loading ? (
        <Typography>Loading orders...</Typography>
      ) : orders.length === 0 ? (
        <Typography>No orders found</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Total Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Items</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell>{order._id}</TableCell>
                  <TableCell>
                    {typeof order.userId === 'object'
                      ? // prefer name -> username -> email
                        (order.userId as any).name || (order.userId as any).username || (order.userId as any).email
                      : order.userId}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const lineItems = order.items && order.items.length ? order.items : order.products || []
                      const total =
                        (order.totalAmount ??
                          lineItems.reduce((sum, li: any) => sum + (Number(li.price) || 0) * (Number(li.quantity) || 0), 0))
                      return `$${total.toFixed(2)}`
                    })()}
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Chip label={order.status || 'placed'} color={getStatusColor(order.status || 'placed') as any} size="small" />
                      <FormControl size="small" sx={{ minWidth: 170 }}>
                        <InputLabel id={`status-label-${order._id}`}>Change status</InputLabel>
                        <Select
                          labelId={`status-label-${order._id}`}
                          label="Change status"
                          value={(order.status as string) || 'placed'}
                          onChange={(e) => updateOrderStatus(order._id, e.target.value as string)}
                          disabled={!!updating[order._id]}
                        >
                          {possibleStatuses.map((s) => (
                            <MenuItem key={s} value={s}>{s}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </div>
                  </TableCell>
                  <TableCell>
                    {order.createdAt ? formatDate(order.createdAt) : '-'}
                  </TableCell>
                  <TableCell>
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="body2">
                          {(() => {
                            const len = (order.items?.length ?? order.products?.length ?? 0)
                            return `${len} item${len !== 1 ? 's' : ''}`
                          })()}
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <List dense>
                          {(order.items && order.items.length ? order.items : order.products || []).map((item: any, index: number) => (
                            <ListItem key={item._id || index}>
                              <ListItemText
                                primary={
                                  item.productName || (typeof item.productId === 'object' ? (item.productId as any).name : item.productId)
                                }
                                secondary={`Quantity: ${item.quantity} × $${Number(item.price).toFixed(2)}`}
                              />
                            </ListItem>
                          )) || (
                            <ListItem>
                              <ListItemText primary="No products found" />
                            </ListItem>
                          )}
                        </List>
                      </AccordionDetails>
                    </Accordion>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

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
