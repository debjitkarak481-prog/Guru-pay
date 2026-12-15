const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const GURUPAY_API_KEY = (gurukey_4a159435be328c528da973e7 || "").trim();
const GURUPAY_API_URL = (
  process.env.GURUPAY_API_URL || "https://api.gurupay.example.com/v1/orders"
).trim();

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "gurupay-backend",
    hasApiKey: Boolean(GURUPAY_API_KEY)
  });
});

app.post("/create-order", async (req, res) => {
  try {
    if (!GURUPAY_API_KEY) {
      return res.status(500).json({
        error: "GURUPAY_API_KEY missing in Render Environment"
      });
    }

    const { order_amount, customer_phone, customer_email } = req.body || {};
    const amount = Number(order_amount) || 99;

    const response = await fetch(GURUPAY_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GURUPAY_API_KEY}`,
        "x-api-key": GURUPAY_API_KEY
      },
      body: JSON.stringify({
        amount: amount,
        currency: "INR",
        customer_phone: customer_phone || "9999999999",
        customer_email: customer_email || "customer@example.com"
      })
    });

    const data = await response.json().catch(() => ({}));
    const paymentUrl =
      data.payment_url ||
      data.checkout_url ||
      data.url ||
      data?.data?.payment_url ||
      data?.data?.checkout_url ||
      data?.data?.url;

    if (response.ok && paymentUrl) {
      return res.json({
        payment_url: paymentUrl,
        raw: data
      });
    }

    return res.status(response.status || 400).json({
      error: data.message || data.error || "Failed to create order",
      raw: data
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || "Internal server error"
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
