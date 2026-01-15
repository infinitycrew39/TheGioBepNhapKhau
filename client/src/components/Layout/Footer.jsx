import { Link } from 'react-router-dom';
import { FiFacebook, FiInstagram, FiYoutube, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

/**
 * Footer Component
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-secondary-800 text-white">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary-400">
              TheGioiBepNhapKhau
            </h3>
            <p className="text-secondary-300 mb-4">
              Chuyên cung cấp bếp từ, bếp gas, bếp hồng ngoại cao cấp nhập khẩu chính hãng.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="text-white hover:text-primary-400 transition-colors"
              >
                <FiFacebook size={24} />
              </a>
              <a
                href="#"
                className="text-white hover:text-primary-400 transition-colors"
              >
                <FiInstagram size={24} />
              </a>
              <a
                href="#"
                className="text-white hover:text-primary-400 transition-colors"
              >
                <FiYoutube size={24} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Liên kết nhanh</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/products"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Sản phẩm
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Liên hệ
                </Link>
              </li>
              <li>
                <Link
                  to="/warranty"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Chính sách bảo hành
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="font-semibold mb-4">Hỗ trợ khách hàng</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/shipping"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Chính sách giao hàng
                </Link>
              </li>
              <li>
                <Link
                  to="/return"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Chính sách đổi trả
                </Link>
              </li>
              <li>
                <Link
                  to="/payment"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Hướng dẫn thanh toán
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="text-secondary-300 hover:text-primary-400 transition-colors"
                >
                  Câu hỏi thường gặp
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Liên hệ</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <FiMapPin className="mt-1 flex-shrink-0 text-primary-400" />
                <span className="text-secondary-300">
                  123 Đường ABC, Quận 1, TP.HCM
                </span>
              </li>
              <li className="flex items-center gap-2">
                <FiPhone className="flex-shrink-0 text-primary-400" />
                <a
                  href="tel:0123456789"
                  className="text-secondary-300 hover:text-primary-400"
                >
                  0123-456-789
                </a>
              </li>
              <li className="flex items-center gap-2">
                <FiMail className="flex-shrink-0 text-primary-400" />
                <a
                  href="mailto:support@thegioibepnhapkhau.com"
                  className="text-secondary-300 hover:text-primary-400"
                >
                  support@thegioibepnhapkhau.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-secondary-700">
        <div className="container-custom py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-secondary-400">
            <p>
              © {currentYear} TheGioiBepNhapKhau. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link to="/terms" className="hover:text-primary-400">
                Điều khoản sử dụng
              </Link>
              <Link to="/privacy" className="hover:text-primary-400">
                Chính sách bảo mật
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
