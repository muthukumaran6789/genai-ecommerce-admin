import { useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Box,
  CssBaseline,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon,
  ShoppingCart as ProductsIcon,
  AccountTree as SubcategoriesIcon,
  LocalGroceryStore as GroceryIcon,
  Category as CategoriesIcon,
  Storefront as BrandsIcon,
  People as UsersIcon,
  ShoppingBasket as OrdersIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';

const drawerWidth = 240;

export default function AdminLayout() {
  const [open, setOpen] = useState(true);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Products', icon: <ProductsIcon />, path: '/products' },
    { text: 'Grocery', icon: <GroceryIcon />, path: '/products?category=grocery' },
    { text: 'Categories', icon: <CategoriesIcon />, path: '/categories' },
    { text: 'Subcategories', icon: <SubcategoriesIcon />, path: '/subcategories' },
    { text: 'Brands', icon: <BrandsIcon />, path: '/brands' },
    { text: 'Orders', icon: <OrdersIcon />, path: '/orders' },
    { text: 'Users', icon: <UsersIcon />, path: '/users' },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          transition: (theme) =>
            theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
          ...(open && {
            marginLeft: drawerWidth,
            width: `calc(100% - ${drawerWidth}px)`,
            transition: (theme) =>
              theme.transitions.create(['width', 'margin'], {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
          }),
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setOpen(!open)}
              sx={{ marginRight: 2 }}
            >
              {open ? <ChevronLeftIcon /> : <MenuIcon />}
            </IconButton>
            <Typography variant="h6" noWrap component="div">
              Ecommerce Admin
            </Typography>
          </Box>
          <Button
            color="inherit"
            onClick={handleLogout}
            startIcon={<LogoutIcon />}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        open={open}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            whiteSpace: 'nowrap',
            ...(open
              ? {
                  transition: (theme) =>
                    theme.transitions.create('width', {
                      easing: theme.transitions.easing.sharp,
                      duration: theme.transitions.duration.enteringScreen,
                    }),
                }
              : {
                  transition: (theme) =>
                    theme.transitions.create('width', {
                      easing: theme.transitions.easing.sharp,
                      duration: theme.transitions.duration.leavingScreen,
                    }),
                  width: (theme) => theme.spacing(7),
                }),
          },
        }}
      >
        <Toolbar />
        <Divider />
        <List>
          {menuItems.map((item) => {
            // Handle special case for grocery filter
            const isSelected = item.path.includes('?category=grocery') 
              ? location.pathname === '/products' && location.search.includes('category=grocery')
              : location.pathname === item.path && !location.search.includes('category=grocery')
            
            return (
              <ListItem
                button
                key={item.text}
                component={Link}
                to={item.path}
                selected={isSelected}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            )
          })}
        </List>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
