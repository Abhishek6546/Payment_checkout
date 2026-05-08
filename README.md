# AXIPAYS Payment Assignment

React implementation of the AXIPAYS checkout and transaction dashboard task.

## Run locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Structure

- `src/App.jsx` coordinates navigation, payment submission, and the final status modal.
- `src/components/checkout/` contains the checkout page, form, and masked payment summary.
- `src/components/dashboard/` contains metric cards, charts, and the transaction table.
- `src/components/ui/` contains shared field, badge, and modal components.
- `src/hooks/useTransactions.js` contains transaction loading and pagination logic.
- `src/lib/security.js` contains Luhn validation, masking helpers, and the HMAC-SHA256 Hash header generator.
- `src/lib/transactions.js` contains API URLs, response normalization, status parsing, and dashboard grouping helpers.
- `src/lib/payment.js` contains checkout validation, payload creation, and temporary redirect-flow storage helpers.
- `src/styles.css` contains the responsive UI system and animations.

## Payment flow

1. The card number is validated with the Luhn algorithm before submission.
2. Sensitive values are never rendered in plain text. Card numbers are masked in the checkout preview and transaction table, and CVC values are always shown as `***`.
3. The `Hash` header is generated with the assignment formula:
   - first 6 and last 4 card digits are joined
   - that 10 digit fragment is reversed
   - the email is reversed
   - `reverse(email) + "AXIPAYS" + reverse(first6+last4)` is uppercased
   - the message is signed with HMAC-SHA256 using `AXI2026`
   - the output is sent as uppercase hex
4. The app generates an internal `orderId` and posts the verified camelCase payload to `https://payment-assignment.onrender.com/initiate-payment`.
5. If `redirection_url` is returned, the browser redirects to that URL.
6. Final `Success`, `Failed`, and `Pending` statuses are surfaced in a modal when the redirect returns with a status.

## Dashboard

The dashboard fetches `https://payment-assignment.onrender.com/transactions?page=1&limit=100`, reads the `total` value, and loads the remaining pages so the metrics cover the full dataset.

- Total transactions
- Total successful volume
- Successful transaction count
- Failed plus pending count
- Transaction status chart
- Volume over time chart
- Currency distribution donut chart
- Paginated transaction history

The response normalizer accepts common API field variants such as `order_id`, `orderId`, `transaction_id`, `card_number`, `cardNumber`, `expiry_month`, and `expiryMonth`.
