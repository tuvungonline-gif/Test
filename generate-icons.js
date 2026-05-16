<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#FFD400" />
  <title>Ibee Shopping – Không có kết nối</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #F5F6F8;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }

    .card {
      background: #FFFFFF;
      border-radius: 20px;
      padding: 40px 32px;
      text-align: center;
      max-width: 360px;
      width: 100%;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    }

    .icon {
      font-size: 72px;
      line-height: 1;
      margin-bottom: 24px;
      display: block;
    }

    h1 {
      font-size: 22px;
      font-weight: 800;
      color: #1A1A1A;
      margin-bottom: 10px;
    }

    p {
      font-size: 14px;
      color: #666;
      line-height: 1.6;
      margin-bottom: 8px;
    }

    .divider {
      border: none;
      border-top: 1px solid #F0F0F0;
      margin: 24px 0;
    }

    .btn {
      display: inline-block;
      background: #FFD400;
      color: #1A1A1A;
      font-weight: 700;
      font-size: 15px;
      padding: 13px 32px;
      border-radius: 12px;
      border: none;
      cursor: pointer;
      width: 100%;
      text-align: center;
    }
    .btn:active { opacity: 0.85; }

    .brand {
      margin-top: 28px;
      font-size: 12px;
      color: #BBB;
      font-weight: 600;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="card">
    <span class="icon">🐝</span>
    <h1>Mất kết nối mạng</h1>
    <p>Ibee Shopping cần kết nối internet để tải dữ liệu mới nhất.</p>
    <p>Vui lòng kiểm tra WiFi hoặc dữ liệu di động của bạn.</p>
    <hr class="divider" />
    <button class="btn" onclick="window.location.reload()">
      🔄 Thử lại
    </button>
    <p class="brand">IbeeShopping · ibeeDrop</p>
  </div>

  <script>
    // Tự động reload khi kết nối mạng được khôi phục
    window.addEventListener('online', () => {
      window.location.reload();
    });
  </script>
</body>
</html>
