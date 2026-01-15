import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="container-custom py-24 text-center">
      <h1 className="text-6xl font-bold text-primary-500 mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-4">Không tìm thấy trang</h2>
      <p className="text-secondary-600 mb-8">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.
      </p>
      <Link to="/" className="btn-primary">
        Về trang chủ
      </Link>
    </div>
  );
};

export default NotFoundPage;
