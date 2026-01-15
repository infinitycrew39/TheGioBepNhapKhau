/**
 * OrderModal Component
 * Popup form đặt hàng nhanh
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  Grid,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import axios from 'axios';

const OrderModal = ({ open, onClose, products = [] }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    note: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Tính tổng tiền
  const calculateTotal = () => {
    return products.reduce((total, product) => {
      return total + product.price * product.quantity;
    }, 0);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error khi user bắt đầu nhập
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Họ tên
    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Vui lòng nhập họ tên';
    }

    // Số điện thoại
    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = 'Vui lòng nhập số điện thoại';
    } else if (!/^0[0-9]{9,10}$/.test(formData.customerPhone.trim())) {
      newErrors.customerPhone = 'Số điện thoại không hợp lệ (phải có 10-11 chữ số)';
    }

    // Email (không bắt buộc nhưng nếu có thì phải đúng format)
    if (formData.customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail.trim())) {
      newErrors.customerEmail = 'Email không hợp lệ';
    }

    // Địa chỉ
    if (!formData.customerAddress.trim()) {
      newErrors.customerAddress = 'Vui lòng nhập địa chỉ giao hàng';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    if (!validateForm()) {
      return;
    }

    // Check products
    if (!products || products.length === 0) {
      setErrorMessage('Giỏ hàng không có sản phẩm');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Prepare data
      const orderData = {
        customerName: formData.customerName.trim(),
        customerEmail: formData.customerEmail.trim() || null,
        customerPhone: formData.customerPhone.trim(),
        customerAddress: formData.customerAddress.trim(),
        note: formData.note.trim(),
        products: products.map(p => ({
          name: p.name,
          sku: p.sku,
          price: p.price,
          quantity: p.quantity,
        })),
        totalAmount: calculateTotal(),
      };

      // Call API
      const response = await axios.post('http://localhost:5000/api/orders/quick-order', orderData);

      if (response.data.success) {
        setSuccessMessage(
          `✅ Đặt hàng thành công!\n\nMã đơn hàng: ${response.data.data.orderCode}\n\n${
            response.data.data.emailSentToCustomer
              ? 'Chúng tôi đã gửi email xác nhận đến địa chỉ của bạn.'
              : 'Chúng tôi sẽ liên hệ với bạn qua số điện thoại trong vòng 24h.'
          }`
        );

        // Reset form sau 3 giây
        setTimeout(() => {
          handleClose();
        }, 3000);
      }
    } catch (error) {
      console.error('Order error:', error);
      setErrorMessage(
        error.response?.data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại sau.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle close
  const handleClose = () => {
    if (!loading) {
      setFormData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        customerAddress: '',
        note: '',
      });
      setErrors({});
      setSuccessMessage('');
      setErrorMessage('');
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh',
        },
      }}
    >
      {/* Header */}
      <DialogTitle sx={{ m: 0, p: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <ShoppingCartIcon />
            <Typography variant="h6" component="span">
              Đặt Hàng
            </Typography>
          </Box>
          <IconButton
            aria-label="close"
            onClick={handleClose}
            disabled={loading}
            sx={{
              color: 'white',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 3 }}>
        {/* Success Message */}
        {successMessage && (
          <Alert severity="success" sx={{ mb: 2, whiteSpace: 'pre-line' }}>
            {successMessage}
          </Alert>
        )}

        {/* Error Message */}
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}

        {/* Thông tin sản phẩm */}
        <Box mb={3}>
          <Typography variant="h6" gutterBottom color="primary">
            📦 Thông tin sản phẩm
          </Typography>
          <Box
            sx={{
              bgcolor: 'grey.50',
              p: 2,
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'grey.200',
            }}
          >
            {products.map((product, index) => (
              <Box key={index} mb={index < products.length - 1 ? 2 : 0}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body1" fontWeight="bold">
                      {product.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Mã SKU: {product.sku}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2">
                      SL: {product.quantity}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3} textAlign="right">
                    <Typography variant="body1" fontWeight="bold" color="primary">
                      {formatCurrency(product.price * product.quantity)}
                    </Typography>
                  </Grid>
                </Grid>
                {index < products.length - 1 && <Divider sx={{ mt: 2 }} />}
              </Box>
            ))}

            {/* Tổng tiền */}
            <Divider sx={{ my: 2 }} />
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">Tổng cộng:</Typography>
              <Typography variant="h5" fontWeight="bold" color="error">
                {formatCurrency(calculateTotal())}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Form thông tin khách hàng */}
        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="h6" gutterBottom color="primary" mb={2}>
            👤 Thông tin người nhận
          </Typography>

          <Grid container spacing={2}>
            {/* Họ tên */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Họ và tên"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                error={!!errors.customerName}
                helperText={errors.customerName}
                disabled={loading || !!successMessage}
                placeholder="Nguyễn Văn A"
              />
            </Grid>

            {/* Số điện thoại */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Số điện thoại"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleChange}
                error={!!errors.customerPhone}
                helperText={errors.customerPhone}
                disabled={loading || !!successMessage}
                placeholder="0912345678"
              />
            </Grid>

            {/* Email */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email (không bắt buộc)"
                name="customerEmail"
                type="email"
                value={formData.customerEmail}
                onChange={handleChange}
                error={!!errors.customerEmail}
                helperText={errors.customerEmail || 'Để nhận email xác nhận đơn hàng'}
                disabled={loading || !!successMessage}
                placeholder="example@gmail.com"
              />
            </Grid>

            {/* Địa chỉ */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={2}
                label="Địa chỉ giao hàng"
                name="customerAddress"
                value={formData.customerAddress}
                onChange={handleChange}
                error={!!errors.customerAddress}
                helperText={errors.customerAddress}
                disabled={loading || !!successMessage}
                placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
              />
            </Grid>

            {/* Ghi chú */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Ghi chú (không bắt buộc)"
                name="note"
                value={formData.note}
                onChange={handleChange}
                disabled={loading || !!successMessage}
                placeholder="Giao hàng buổi chiều, gọi trước 15 phút..."
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      {/* Actions */}
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          variant="outlined"
          color="inherit"
        >
          Hủy
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading || !!successMessage}
          variant="contained"
          color="primary"
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
        >
          {loading ? 'Đang xử lý...' : 'Đặt hàng'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

OrderModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  products: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      sku: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      quantity: PropTypes.number.isRequired,
    })
  ),
};

export default OrderModal;
