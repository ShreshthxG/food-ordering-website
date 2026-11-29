# food-ordering-website

Frontend of a basic food-delivery app: browse the menu, build a cart and see an order summary.

## Features
- Menu cards with name, description and price, with category filters
- Add to cart, change quantities (+ and -), remove items, empty the cart
- Subtotal, 5% GST, delivery fee and total
- "Place order" shows an order confirmation (demo only)
- Cart is saved in the browser, so it survives a refresh
- Responsive: cart sits beside the menu on desktop and below it on phones

## Customize
- Edit the `menu` array in `menu.js` (name, category, price, description, emoji).
- Change `GST_RATE` and `DELIVERY_FEE` at the top of `script.js`.

## Run locally
Open `index.html` in a browser.

## Deploy on Amazon S3
1. S3 > Create bucket (unique name). Untick "Block all public access" and acknowledge.
2. Upload `index.html`, `style.css`, `menu.js`, `script.js`.
3. Properties > Static website hosting > Enable, index document: `index.html`.
4. Permissions > Bucket policy (replace BUCKET_NAME):
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicRead",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::BUCKET_NAME/*"
  }]
}
```
5. Open the bucket website endpoint.

## Optional: EC2 and RDS for orders
1. RDS table design: `orders(id, created_at, subtotal, gst, delivery, total)` and `order_items(order_id, item_id, name, price, qty)`.
2. EC2 backend: `POST /orders` accepts `[{ id, qty }]`. **Recalculate prices on the server from its own menu table**; never trust prices sent by the browser.
3. In `placeOrder()` in `script.js`, `fetch` the API before showing the confirmation, and show an error if it fails.
4. Enable CORS for your site, serve the API over HTTPS (use CloudFront in front of S3), and keep RDS in a private subnet reachable only from the EC2 security group.
"# -Weather-Information-Website-" 
