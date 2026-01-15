import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminProtectedRoute = ({ children }) => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // Nếu chưa đăng nhập, chuyển đến trang login
  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }

  // Nếu không phải admin, chuyển về trang chủ
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // Nếu là admin, cho phép truy cập
  return children;
};

export default AdminProtectedRoute;
