import { useLocation, useNavigate } from 'react-router-dom';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const orderId = location.state?.orderId;

  return (
    <div className="order-success-container">
      <div className="success-card">
        <div className="success-icon">✓</div>
        
        <h1>Pesanan Berhasil Dibuat!</h1>
        
        <p className="success-message">
          Terima kasih telah berbelanja. Pesanan Anda telah kami terima dan sedang diproses.
        </p>

        {orderId && (
          <div className="order-id">
            <p>ID Pesanan: <strong>{orderId}</strong></p>
            <p className="text-muted">Simpan nomor ini untuk tracking pesanan Anda</p>
          </div>
        )}

        <div className="next-steps">
          <h3>Langkah Selanjutnya:</h3>
          <ol>
            <li>Kami akan mengirimkan konfirmasi ke email Anda</li>
            <li>Pesanan akan dipackaging dan siap dikirim</li>
            <li>Anda akan menerima notifikasi pengiriman</li>
          </ol>
        </div>

        <div className="action-buttons">
          <button onClick={() => navigate('/')} className="btn-primary">
            Belanja Lagi
          </button>
          <button onClick={() => navigate('/my-orders')} className="btn-secondary">
            Lihat Pesanan Saya
          </button>
        </div>

        <p className="help-text">
          Ada pertanyaan? <a href="mailto:support@tokopakaian.com">Hubungi kami</a>
        </p>
      </div>
    </div>
  );
}
