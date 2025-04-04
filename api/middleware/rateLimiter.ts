// api/middleware/rateLimiter.ts
import rateLimit from "express-rate-limit";

// 🔐 Rate limiter för registrering
export const registerLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minut
  max: 10, // Max 10 registreringsförsök per IP per minut
  message: "För många kontoskapanden. Vänta en stund och försök igen.",
  standardHeaders: true, // Returnera RateLimit headers
  legacyHeaders: false, // Dölj deprecated headers
});

// 🔐 Rate limiter för inloggning
export const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minut
  max: 10, // Max 10 inloggningsförsök per IP per minut
  message: "För många inloggningsförsök. Vänta en stund och försök igen.",
  standardHeaders: true,
  legacyHeaders: false,
});
