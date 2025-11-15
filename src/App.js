import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api/products';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    quantity: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  // Lấy danh sách sản phẩm khi component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Hàm lấy danh sách sản phẩm từ API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setProducts(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Lỗi khi lấy danh sách sản phẩm:', error);
      showMessage('error', 'Không thể tải danh sách sản phẩm');
      setLoading(false);
    }
  };

  // Hàm xử lý thay đổi input trong form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Hàm thêm sản phẩm mới
  const handleAddProduct = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.price || !formData.quantity) {
      showMessage('error', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (parseFloat(formData.price) <= 0) {
      showMessage('error', 'Giá phải lớn hơn 0');
      return;
    }

    if (parseInt(formData.quantity) < 0) {
      showMessage('error', 'Số lượng không thể âm');
      return;
    }

    try {
      const response = await axios.post(API_URL, {
        name: formData.name,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity)
      });

      if (response.data.success) {
        showMessage('success', 'Thêm sản phẩm thành công!');
        setFormData({ name: '', price: '', quantity: '' });
        fetchProducts();
      }
    } catch (error) {
      console.error('Lỗi khi thêm sản phẩm:', error);
      showMessage('error', error.response?.data?.message || 'Không thể thêm sản phẩm');
    }
  };

  // Hàm xóa sản phẩm
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      return;
    }

    try {
      const response = await axios.delete(`${API_URL}/${id}`);
      if (response.data.success) {
        showMessage('success', 'Xóa sản phẩm thành công!');
        fetchProducts();
      }
    } catch (error) {
      console.error('Lỗi khi xóa sản phẩm:', error);
      showMessage('error', 'Không thể xóa sản phẩm');
    }
  };

  // Hàm tăng số lượng sản phẩm
  const handleIncreaseQuantity = async (id) => {
    try {
      const response = await axios.put(`${API_URL}/${id}/quantity`, {
        action: 'increase'
      });

      if (response.data.success) {
        fetchProducts();
      }
    } catch (error) {
      console.error('Lỗi khi tăng số lượng:', error);
      showMessage('error', 'Không thể cập nhật số lượng');
    }
  };

  // Hàm giảm số lượng sản phẩm
  const handleDecreaseQuantity = async (id) => {
    try {
      const response = await axios.put(`${API_URL}/${id}/quantity`, {
        action: 'decrease'
      });

      if (response.data.success) {
        fetchProducts();
      }
    } catch (error) {
      console.error('Lỗi khi giảm số lượng:', error);
      showMessage('error', error.response?.data?.message || 'Không thể cập nhật số lượng');
    }
  };

  // Hàm tính tổng giá trị giỏ hàng
  const calculateTotal = () => {
    return products.reduce((total, product) => {
      return total + (product.price * product.quantity);
    }, 0);
  };

  // Hàm format tiền tệ
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  // Hàm chuyển số thành chữ (triệu, tỷ)
  const formatCurrencyText = (amount) => {
    if (amount >= 1000000000) {
      const billions = (amount / 1000000000).toFixed(1);
      return `${billions} tỷ`;
    } else if (amount >= 1000000) {
      const millions = (amount / 1000000).toFixed(1);
      return `${millions} triệu`;
    }
    return formatCurrency(amount);
  };

  // Hàm hiển thị thông báo
  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => {
      setMessage({ type: '', text: '' });
    }, 3000);
  };

  return (
    <div className="App">
      <div className="header">
        <h1>Quản Lý Sản Phẩm</h1>
        <p>Made By Minh Vu</p>
      </div>

      {message.text && (
        <div className={`${message.type}-message`}>
          {message.text}
        </div>
      )}

      <div className="container">
        {/* Form thêm sản phẩm */}
        <div className="form-section">
          <h2>Thêm Sản Phẩm</h2>
          <form onSubmit={handleAddProduct}>
            <div className="form-group">
              <label htmlFor="name">Tên sản phẩm</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Nhập tên sản phẩm"
              />
            </div>

            <div className="form-group">
              <label htmlFor="price">Giá (VNĐ)</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="Nhập giá sản phẩm"
                min="0"
                step="1000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="quantity">Số lượng</label>
              <input
                type="number"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="Nhập số lượng"
                min="0"
              />
            </div>

            <button type="submit" className="btn-add">
              Thêm Sản Phẩm
            </button>
          </form>
        </div>

        {/* Bảng danh sách sản phẩm */}
        <div className="table-section">
          <h2>Danh Sách Sản Phẩm</h2>

          {loading ? (
            <div className="loading">Đang tải dữ liệu...</div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              Chưa có sản phẩm nào. Hãy thêm sản phẩm mới!
            </div>
          ) : (
            <>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>STT</th>
                      <th>Tên Sản Phẩm</th>
                      <th>Giá</th>
                      <th>Số Lượng</th>
                      <th>Tổng Tiền</th>
                      <th>Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product, index) => (
                      <tr key={product.id}>
                        <td>{index + 1}</td>
                        <td className="product-name">{product.name}</td>
                        <td className="price">{formatCurrency(product.price)}</td>
                        <td>
                          <div className="quantity-controls">
                            <button
                              className="btn-quantity"
                              onClick={() => handleDecreaseQuantity(product.id)}
                              title="Giảm số lượng"
                            >
                              −
                            </button>
                            <span className="quantity-value">{product.quantity}</span>
                            <button
                              className="btn-quantity"
                              onClick={() => handleIncreaseQuantity(product.id)}
                              title="Tăng số lượng"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="total-price">
                          {formatCurrency(product.price * product.quantity)}
                        </td>
                        <td>
                          <button
                            className="btn-delete"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Tổng giá trị giỏ hàng */}
              <div className="total-section">
                <h3>Tổng Giá Trị</h3>
                <div className="total-amount-wrapper">
                  <div className="total-amount">
                    {formatCurrency(calculateTotal())}
                  </div>
                  <div className="total-amount-text">
                    {formatCurrencyText(calculateTotal())}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

