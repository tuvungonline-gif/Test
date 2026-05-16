// import 'dotenv/config'; // Disabled: Railway environment variables take precedence over .env file
import express from "express";
import { createServer as createViteServer } from "vite";
import { createServer as createHttpServer } from "http";
import cors from "cors";
import path from "path";
import rateLimit from "express-rate-limit";
import { connectDB } from "./src/server/db.js";
import { initSocket } from "./src/server/socket.js";
import authRoutes from "./src/server/routes/auth.routes.js";
import userRoutes from "./src/server/routes/user.routes.js";
import productRoutes from "./src/server/routes/product.routes.js";
import orderRoutes from "./src/server/routes/order.routes.js";
import messageRoutes from "./src/server/routes/message.routes.js";
import bannerRoutes from "./src/server/routes/banner.routes.js";
import promotionRoutes from "./src/server/routes/promotion.routes.js";
import statsRoutes from "./src/server/routes/stats.routes.js";
import supplierRoutes from "./src/server/routes/supplier.routes.js";
import cartRoutes from "./src/server/routes/cart.routes.js";
import supplierPortalRoutes from "./src/server/routes/supplier-portal.routes.js";
import apiSupplierRoutes from "./src/server/routes/api.supplier.routes.js";
import adminSupplierRoutes from "./src/server/routes/admin.supplier.routes.js";
import adminFinanceRoutes from "./src/server/routes/admin.finance.routes.js";
import adminAgentFinanceRoutes from "./src/server/routes/admin.agent.finance.routes.js";
import apiAgentFinanceRoutes from "./src/server/routes/api.agent.finance.routes.js";
import publicRoutes from "./src/server/routes/public.routes.js";
import categoryRoutes from "./src/server/routes/category.routes.js";

import uploadRoutes from "./src/server/routes/upload.routes.js";
import supplierChatRoutes from "./src/server/routes/supplierChat.routes.js";
import chatUploadRoutes from "./src/server/routes/chatUpload.routes.js";
import shippingRoutes  from "./src/server/shipping/shipping.routes.js";
import shippingWebhook from "./src/server/shipping/shipping.webhook.js";
import { initSupplierChatSocket } from "./src/server/socket/supplierChat.socket.js";

async function startServer() {
  console.log("Starting server initialization...");
  try {
    await connectDB();
    console.log("Database connection successful.");
  } catch (err) {
    console.error("CRITICAL: Failed to connect to database:", err);
    // Keep trying or exit after timeout if needed, but let's log clearly
  }

  const app = express();
  const httpServer = createHttpServer(app);
  const PORT = 3000;

  // Initialize Socket.io
  initSocket(httpServer);
  initSupplierChatSocket(httpServer);

  // ── CORS ──────────────────────────────────────────────────────────────────
  // Cấu trúc domain mới:
  //   ibeedrop.vn            → Root (Landing, /tuyenncc)
  //   app.ibeedrop.vn        → Đại lý (login/register/dashboard)
  //   supplier.ibeedrop.vn   → Nhà cung cấp
  //   admin.ibeedrop.vn      → Admin
  //   ibeedrop.com         → Shop khách lẻ
  //   www.ibeedrop.com     → Shop khách lẻ (alias)

  const allowedOrigins = new Set<string>([
    // ibeedrop.vn và subdomains
    'https://ibeedrop.vn',
    'http://ibeedrop.vn',
    'https://app.ibeedrop.vn',
    'http://app.ibeedrop.vn',
    'https://supplier.ibeedrop.vn',
    'http://supplier.ibeedrop.vn',
    'https://admin.ibeedrop.vn',
    'http://admin.ibeedrop.vn',
    'https://www.ibeedrop.vn',
    'http://www.ibeedrop.vn',
    // ibeedrop.com (shop khách lẻ)
    'https://ibeedrop.com',
    'http://ibeedrop.com',
    'https://www.ibeedrop.com',
    'http://www.ibeedrop.com',
    // Development
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Cho phép request không có origin (server-to-server, curl)
        if (!origin) return callback(null, true);
        if (allowedOrigins.has(origin)) return callback(null, true);
        // Cho phép mọi subdomain của ibeedrop.vn và ibeedrop.com
        if (origin.endsWith('.ibeedrop.vn')) return callback(null, true);
        if (origin.endsWith('.ibeedrop.com')) return callback(null, true);
        callback(new Error(`CORS: origin '${origin}' not allowed`));
      },
      credentials: true,
    })
  );

  // ── Subdomain routing middleware ──────────────────────────────────────────
  // Logs the subdomain for each request so it is visible in server logs.
  // The actual SPA routing is handled client-side; the server always serves
  // the same index.html for any non-API path.
  app.use((req, _res, next) => {
    const host = req.hostname || '';
    const parts = host.split('.');
    if (parts.length > 2) {
      (req as any).subdomain = parts[0].toLowerCase();
    }
    next();
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  
  app.set('trust proxy', 1);

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 1000, 
    message: "Too many requests, please try again later",
    validate: { xForwardedForHeader: false, default: true } // disable validate checks to prevent errors in this environment
  });
  app.use("/api/", limiter);

  // Simple API endpoint 1+1=2
  app.get('/api/simple', (req, res) => {
    res.json({ result: 1 + 1 });
  });

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/messages", messageRoutes);
  app.use("/api/banners", bannerRoutes);
  app.use("/api/promotions", promotionRoutes);
  app.use("/api/stats", statsRoutes);
  app.use("/api/suppliers", supplierRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/supplier-portal", supplierPortalRoutes);
  app.use("/api/supplier", apiSupplierRoutes);
  app.use("/api/admin/suppliers", adminSupplierRoutes);
  app.use("/api/admin/supplier-payouts", adminFinanceRoutes);
  app.use("/api/admin/agent-payouts", adminAgentFinanceRoutes);
  app.use("/api/agent/finance", apiAgentFinanceRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/upload", uploadRoutes);
  app.use("/api/supplier-chat", supplierChatRoutes);
  app.use("/api/chat-upload", chatUploadRoutes);
  app.use("/api/shipping",         shippingRoutes);
  app.use("/api/shipping/webhook", shippingWebhook);


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
