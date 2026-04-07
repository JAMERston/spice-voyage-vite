import React, { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';

type Product = {
  id: string;
  name: string;
  slug: string;
  region: string;
  price: number;
  image: string;
  shortDescription: string;
  longDescription: string;
  includes: string[];
};

type CartItem = Product & { quantity: number };

type Order = {
  id: string;
  customerName: string;
  contactNumber: string;
  deliveryAddress: string;
  orderItems: CartItem[];
  totalAmount: number;
  paymentProofFileName: string;
  paymentProofImage: string;
  orderStatus: 'pending_verification' | 'confirmed';
  submissionDate: string;
};

const PRODUCTS: Product[] = [
  {
    id: 'biryani-mix-kit',
    slug: 'biryani-mix-kit',
    name: 'Biryani Mix Kit',
    region: 'India',
    price: 149,
    image: 'https://static.wixstatic.com/media/395327_a386a2b182b1407e8f0f82d36e3f631e~mv2.png?originWidth=1152&originHeight=576',
    shortDescription: 'Pre-measured spices for a rich and aromatic biryani at home.',
    longDescription: 'A simplified rebuild of your original concept. This kit bundles the hard-to-find spice components so the customer only needs rice, onions, oil, and their preferred protein.',
    includes: ['Pre-measured spice mix', 'Recipe guide', 'Beginner-friendly steps'],
  },
  {
    id: 'japanese-curry-mix-kit',
    slug: 'japanese-curry-mix-kit',
    name: 'Japanese Curry Mix Kit',
    region: 'Japan',
    price: 139,
    image: 'https://static.wixstatic.com/media/395327_deadb3e29fe040619a0bf2ab96346efb~mv2.png',
    shortDescription: 'Comforting curry flavor in an easy prep kit.',
    longDescription: 'Designed for students and busy home cooks, this kit focuses on convenience without killing the flavor profile.',
    includes: ['Curry base seasoning', 'Portion guide', 'Quick prep instructions'],
  },
  {
    id: 'bulgogi-marinade-kit',
    slug: 'bulgogi-marinade-kit',
    name: 'Bulgogi Marinade Kit',
    region: 'Korea',
    price: 129,
    image: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?q=80&w=1200&auto=format&fit=crop',
    shortDescription: 'Sweet, savory, and simple marinade kit for quick bulgogi.',
    longDescription: 'This kit helps users make bulgogi without needing to source every sauce or seasoning separately.',
    includes: ['Marinade blend', 'Flavor guide', 'Serving suggestions'],
  },
];

const currency = (value: number) =>
  new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(value);

const CART_KEY = 'spice_voyage_cart';
const ORDERS_KEY = 'spice_voyage_orders';

function useLocalCart() {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setCart(JSON.parse(raw));
    } catch (error) {
      console.error('Failed to load cart', error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      if (found) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return { cart, addToCart, updateQuantity, clearCart, totalItems, totalPrice };
}

function saveOrder(order: Order) {
  const raw = localStorage.getItem(ORDERS_KEY);
  const orders: Order[] = raw ? JSON.parse(raw) : [];
  orders.unshift(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function getOrders(): Order[] {
  const raw = localStorage.getItem(ORDERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
}

function Layout({ children, totalItems }: { children: React.ReactNode; totalItems: number }) {
  return (
    <div style={styles.page}>
      <style>{globalCss}</style>
      <header style={styles.header}>
        <div className="container row between center wrap-gap">
          <Link to="/" style={styles.logo}>Spice Voyage</Link>
          <nav className="row wrap-gap" style={{ gap: 18 }}>
            <Link to="/shop" style={styles.navLink}>Shop</Link>
            <Link to="/how-it-works" style={styles.navLink}>How It Works</Link>
            <Link to="/about" style={styles.navLink}>About</Link>
            <Link to="/contact" style={styles.navLink}>Contact</Link>
            <Link to="/orders" style={styles.navLink}>Orders</Link>
            <Link to="/checkout" style={styles.cartPill}>Cart ({totalItems})</Link>
          </nav>
        </div>
      </header>
      {children}
      <footer style={styles.footer}>
        <div className="container footer-grid">
          <div>
            <h3 style={styles.footerTitle}>Spice Voyage</h3>
            <p style={styles.footerText}>Pre-measured international dish kits for students, busy cooks, and beginners.</p>
          </div>
          <div>
            <h3 style={styles.footerTitle}>Quick Links</h3>
            <div className="footer-links">
              <Link to="/shop" style={styles.footerLink}>Shop</Link>
              <Link to="/checkout" style={styles.footerLink}>Checkout</Link>
              <Link to="/orders" style={styles.footerLink}>Orders</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomePage({ addToCart }: { addToCart: (product: Product) => void }) {
  return (
    <main>
      <section style={styles.heroSection}>
        <div className="container hero-grid">
          <div>
            <p style={styles.eyebrow}>Cook the world at home</p>
            <h1 style={styles.heroTitle}>Spice kits that make global dishes feel easy.</h1>
            <p style={styles.heroText}>
              This rebuild keeps your original business idea, but removes the Wix lock-in. Customers can browse kits, add to cart, upload payment proof inside the site, and view orders.
            </p>
            <div className="row wrap-gap" style={{ marginTop: 24 }}>
              <Link to="/shop" style={styles.primaryButton}>Browse kits</Link>
              <Link to="/how-it-works" style={styles.secondaryButton}>How it works</Link>
            </div>
          </div>
          <div>
            <img src={PRODUCTS[0].image} alt="Spice Voyage featured dish" style={styles.heroImage} />
          </div>
        </div>
      </section>

      <section className="container section-gap">
        <div className="section-head">
          <div>
            <p style={styles.eyebrow}>Featured kits</p>
            <h2 style={styles.sectionTitle}>Your current top products, rebuilt cleanly</h2>
          </div>
          <Link to="/shop" style={styles.inlineLink}>View all →</Link>
        </div>
        <div className="cards-grid">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} addToCart={addToCart} />
          ))}
        </div>
      </section>
    </main>
  );
}

function ShopPage({ addToCart }: { addToCart: (product: Product) => void }) {
  return (
    <main className="container section-gap">
      <div className="section-head-column">
        <p style={styles.eyebrow}>Shop</p>
        <h1 style={styles.sectionTitle}>Dish Kits</h1>
        <p style={styles.sectionText}>A simpler storefront using the same product concept from your current site.</p>
      </div>
      <div className="cards-grid">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} addToCart={addToCart} />
        ))}
      </div>
    </main>
  );
}

function ProductCard({ product, addToCart }: { product: Product; addToCart: (product: Product) => void }) {
  return (
    <article style={styles.card}>
      <Link to={`/product/${product.slug}`}>
        <img src={product.image} alt={product.name} style={styles.cardImage} />
      </Link>
      <div style={styles.cardBody}>
        <div className="row between center" style={{ gap: 12 }}>
          <div>
            <p style={styles.region}>{product.region}</p>
            <h3 style={styles.cardTitle}>{product.name}</h3>
          </div>
          <strong style={styles.price}>{currency(product.price)}</strong>
        </div>
        <p style={styles.cardText}>{product.shortDescription}</p>
        <div className="row wrap-gap" style={{ marginTop: 18 }}>
          <Link to={`/product/${product.slug}`} style={styles.secondaryButton}>View</Link>
          <button onClick={() => addToCart(product)} style={styles.primaryButton}>Add to cart</button>
        </div>
      </div>
    </article>
  );
}

function ProductDetailPage({ addToCart }: { addToCart: (product: Product) => void }) {
  const { slug } = useParams();
  const product = PRODUCTS.find((item) => item.slug === slug);
  if (!product) {
    return (
      <main className="container section-gap">
        <h1 style={styles.sectionTitle}>Product not found</h1>
      </main>
    );
  }

  return (
    <main className="container section-gap">
      <div className="product-grid">
        <img src={product.image} alt={product.name} style={styles.productImage} />
        <div>
          <p style={styles.eyebrow}>{product.region}</p>
          <h1 style={styles.sectionTitle}>{product.name}</h1>
          <p style={styles.priceLarge}>{currency(product.price)}</p>
          <p style={styles.sectionText}>{product.longDescription}</p>
          <div style={styles.includeBox}>
            <h3 style={styles.includeTitle}>What’s inside</h3>
            <ul style={styles.list}>
              {product.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <button onClick={() => addToCart(product)} style={styles.primaryButton}>Add to cart</button>
        </div>
      </div>
    </main>
  );
}

function HowItWorksPage() {
  const steps = [
    'Choose a kit based on the dish you want to cook.',
    'Prepare the fresh ingredients listed in the guide.',
    'Use the included mix kit and follow the simple instructions.',
    'Upload payment proof inside the site during checkout, not through Google Drive.',
  ];

  return (
    <main className="container section-gap narrow">
      <p style={styles.eyebrow}>How It Works</p>
      <h1 style={styles.sectionTitle}>Simple by design</h1>
      <div className="steps-list">
        {steps.map((step, index) => (
          <div key={step} style={styles.stepCard}>
            <div style={styles.stepNumber}>{index + 1}</div>
            <p style={styles.stepText}>{step}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="container section-gap narrow">
      <p style={styles.eyebrow}>About</p>
      <h1 style={styles.sectionTitle}>A cleaner version of your original business idea</h1>
      <p style={styles.sectionText}>
        Spice Voyage focuses on pre-measured spice and seasoning kits that help customers make international dishes at home without searching for every ingredient individually.
      </p>
    </main>
  );
}

function ContactPage() {
  return (
    <main className="container section-gap narrow">
      <p style={styles.eyebrow}>Contact</p>
      <h1 style={styles.sectionTitle}>Get in touch</h1>
      <div style={styles.contactBox}>
        <p style={styles.sectionText}>Email: hello@spicevoyage.test</p>
        <p style={styles.sectionText}>Phone: +63 900 000 0000</p>
        <p style={styles.sectionText}>You can replace these placeholders with your real details later.</p>
      </div>
    </main>
  );
}

function CheckoutPage({ cart, totalPrice, updateQuantity, clearCart }: { cart: CartItem[]; totalPrice: number; updateQuantity: (id: string, quantity: number) => void; clearCart: () => void; }) {
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentProofFileName, setPaymentProofFileName] = useState('');
  const [paymentProofImage, setPaymentProofImage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isValid = customerName.trim() && contactNumber.trim() && deliveryAddress.trim() && paymentProofImage;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPaymentProofFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => setPaymentProofImage(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const submitOrder = () => {
    if (!isValid || cart.length === 0) {
      alert('Please complete the form, keep at least one item in cart, and upload payment proof.');
      return;
    }

    saveOrder({
id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,      customerName,
      contactNumber,
      deliveryAddress,
      orderItems: cart,
      totalAmount: totalPrice,
      paymentProofFileName,
      paymentProofImage,
      orderStatus: 'pending_verification',
      submissionDate: new Date().toISOString(),
    });

    clearCart();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <main className="container section-gap narrow">
        <p style={styles.eyebrow}>Order submitted</p>
        <h1 style={styles.sectionTitle}>Your order is now pending verification</h1>
        <p style={styles.sectionText}>This version stores the order in local storage so it works immediately on Vercel without Wix packages.</p>
        <div className="row wrap-gap" style={{ marginTop: 24 }}>
          <button onClick={() => navigate('/orders')} style={styles.primaryButton}>View orders page</button>
          <button onClick={() => navigate('/shop')} style={styles.secondaryButton}>Back to shop</button>
        </div>
      </main>
    );
  }

  return (
    <main className="container section-gap">
      <div className="checkout-grid">
        <section>
          <p style={styles.eyebrow}>Checkout</p>
          <h1 style={styles.sectionTitle}>Review and submit</h1>

          {cart.length === 0 ? (
            <div style={styles.noticeBox}>
              <p style={styles.sectionText}>Your cart is empty.</p>
              <button onClick={() => navigate('/shop')} style={styles.primaryButton}>Go to shop</button>
            </div>
          ) : (
            <>
              <div style={styles.formBox}>
                <h3 style={styles.formTitle}>Delivery details</h3>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full name" style={styles.input} />
                <input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="Contact number" style={styles.input} />
                <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Delivery address" style={styles.textarea} />
              </div>

              <div style={styles.formBox}>
                <h3 style={styles.formTitle}>Upload payment proof</h3>
                <input type="file" accept="image/png,image/jpeg,image/jpg" onChange={handleFileChange} style={styles.input} />
                {paymentProofFileName ? <p style={styles.metaText}>Selected file: {paymentProofFileName}</p> : null}
                {paymentProofImage ? <img src={paymentProofImage} alt="Uploaded payment proof preview" style={styles.proofImage} /> : null}
              </div>
            </>
          )}
        </section>

        <aside>
          <div style={styles.summaryBox}>
            <h3 style={styles.formTitle}>Order summary</h3>
            {cart.map((item) => (
              <div key={item.id} style={styles.summaryItem}>
                <div>
                  <div style={styles.summaryName}>{item.name}</div>
                  <div style={styles.metaText}>Qty {item.quantity}</div>
                </div>
                <div className="row center" style={{ gap: 10 }}>
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={styles.smallButton}>−</button>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={styles.smallButton}>+</button>
                  <strong>{currency(item.price * item.quantity)}</strong>
                </div>
              </div>
            ))}
            <div style={styles.totalRow}>
              <span>Total</span>
              <strong>{currency(totalPrice)}</strong>
            </div>
            <button onClick={submitOrder} style={styles.primaryButton}>Submit order</button>
          </div>
        </aside>
      </div>
    </main>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthed, setIsAuthed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setOrders(getOrders());
    const saved = sessionStorage.getItem('spice_voyage_admin_auth');
    if (saved === 'true') setIsAuthed(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    const ADMIN_USERNAME = 'admin';
    const ADMIN_PASSWORD = 'spice123';

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      sessionStorage.setItem('spice_voyage_admin_auth', 'true');
      setIsAuthed(true);
      setError('');
    } else {
      setError('Invalid username or password.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('spice_voyage_admin_auth');
    setIsAuthed(false);
  };

  if (!isAuthed) {
    return (
      <main className="container section-gap narrow">
        <p style={styles.eyebrow}>Admin Access</p>
        <h1 style={styles.sectionTitle}>Orders Login</h1>
        <div style={styles.formBox}>
          <form onSubmit={handleLogin}>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              style={styles.input}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              style={styles.input}
            />
            {error ? <p style={{ color: '#b42318', marginTop: 8 }}>{error}</p> : null}
            <button type="submit" style={styles.primaryButton}>Login</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="container section-gap">
      <div className="row between wrap-gap" style={{ marginBottom: 16 }}>
        <div>
          <p style={styles.eyebrow}>Orders</p>
          <h1 style={styles.sectionTitle}>Stored orders preview</h1>
        </div>
        <button onClick={handleLogout} style={styles.secondaryButton}>Logout</button>
      </div>

      <p style={styles.sectionText}>
        This page is your temporary admin-style viewer.
      </p>

      <div className="orders-grid">
        {orders.length === 0 ? (
          <div style={styles.noticeBox}>No orders yet. Submit a test order from checkout first.</div>
        ) : (
          orders.map((order) => (
            <article key={order.id} style={styles.orderCard}>
              <div className="row between wrap-gap" style={{ marginBottom: 16 }}>
                <div>
                  <h3 style={styles.cardTitle}>{order.customerName}</h3>
                  <p style={styles.metaText}>{new Date(order.submissionDate).toLocaleString()}</p>
                </div>
                <span style={styles.statusPill}>{order.orderStatus.replace('_', ' ')}</span>
              </div>
              <p style={styles.metaText}>Contact: {order.contactNumber}</p>
              <p style={styles.metaText}>Address: {order.deliveryAddress}</p>
              <div style={{ marginTop: 12 }}>
                {order.orderItems.map((item) => (
                  <div key={item.id} style={styles.orderLine}>
                    {item.name} x {item.quantity}
                  </div>
                ))}
              </div>
              <div style={styles.totalRow}>
                <span>Total</span>
                <strong>{currency(order.totalAmount)}</strong>
              </div>
              <p style={styles.metaText}>Proof file: {order.paymentProofFileName}</p>
              {order.paymentProofImage ? (
                <img
                  src={order.paymentProofImage}
                  alt={`Payment proof from ${order.customerName}`}
                  style={styles.orderProofImage}
                />
              ) : null}
            </article>
          ))
        )}
      </div>
    </main>
  );
}
export default function App() {
  const { cart, addToCart, updateQuantity, clearCart, totalItems, totalPrice } = useLocalCart();
  const layoutProps = useMemo(() => ({ totalItems }), [totalItems]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Layout {...layoutProps}>
        <Routes>
          <Route path="/" element={<HomePage addToCart={addToCart} />} />
          <Route path="/shop" element={<ShopPage addToCart={addToCart} />} />
          <Route path="/product/:slug" element={<ProductDetailPage addToCart={addToCart} />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/checkout" element={<CheckoutPage cart={cart} totalPrice={totalPrice} updateQuantity={updateQuantity} clearCart={clearCart} />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { background: '#f8f5ef', color: '#1f1b16', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' },
  header: { position: 'sticky', top: 0, zIndex: 50, background: 'rgba(248,245,239,0.92)', borderBottom: '1px solid #e5dccd', backdropFilter: 'blur(10px)' },
  logo: { fontSize: 28, fontWeight: 800, color: '#2c2419', textDecoration: 'none' },
  navLink: { color: '#4a4032', textDecoration: 'none', fontWeight: 600 },
  cartPill: { background: '#cc6b2c', color: '#fff', padding: '10px 14px', borderRadius: 999, textDecoration: 'none', fontWeight: 700 },
  heroSection: { padding: '64px 0 40px', background: 'linear-gradient(180deg,#fffaf2 0%, #f8f5ef 100%)' },
  eyebrow: { color: '#b05a1f', textTransform: 'uppercase', letterSpacing: '0.18em', fontSize: 12, fontWeight: 800, marginBottom: 12 },
  heroTitle: { fontSize: 'clamp(40px, 7vw, 78px)', lineHeight: 1, margin: '0 0 20px', fontWeight: 900, maxWidth: 700 },
  heroText: { fontSize: 18, lineHeight: 1.7, color: '#5d5141', maxWidth: 620 },
  heroImage: { width: '100%', borderRadius: 28, objectFit: 'cover', boxShadow: '0 16px 40px rgba(0,0,0,0.12)', minHeight: 320 },
  primaryButton: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '13px 18px', borderRadius: 14, background: '#cc6b2c', color: '#fff', textDecoration: 'none', border: 'none', fontWeight: 800, cursor: 'pointer' },
  secondaryButton: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '13px 18px', borderRadius: 14, background: '#fff', color: '#2c2419', textDecoration: 'none', border: '1px solid #d8c8b1', fontWeight: 800, cursor: 'pointer' },
  sectionTitle: { fontSize: 'clamp(30px, 5vw, 54px)', lineHeight: 1.05, margin: '0 0 12px', fontWeight: 900 },
  sectionText: { fontSize: 17, lineHeight: 1.7, color: '#5d5141', maxWidth: 760 },
  inlineLink: { color: '#b05a1f', textDecoration: 'none', fontWeight: 800 },
  card: { background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', border: '1px solid #eee1cf' },
  cardImage: { width: '100%', height: 240, objectFit: 'cover', display: 'block' },
  cardBody: { padding: 20 },
  region: { fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#8b6f53', fontWeight: 700, margin: 0 },
  cardTitle: { margin: '6px 0 0', fontSize: 24, fontWeight: 800 },
  price: { color: '#b05a1f', whiteSpace: 'nowrap' },
  cardText: { color: '#5d5141', lineHeight: 1.6, marginTop: 14 },
  productImage: { width: '100%', borderRadius: 24, minHeight: 360, objectFit: 'cover' },
  priceLarge: { fontSize: 28, fontWeight: 900, color: '#b05a1f', margin: '8px 0 18px' },
  includeBox: { background: '#fff', border: '1px solid #eee1cf', borderRadius: 20, padding: 18, margin: '20px 0' },
  includeTitle: { margin: '0 0 10px', fontSize: 20, fontWeight: 800 },
  list: { margin: 0, paddingLeft: 20, lineHeight: 1.8, color: '#5d5141' },
  stepCard: { display: 'grid', gridTemplateColumns: '64px 1fr', gap: 16, alignItems: 'start', padding: 22, borderRadius: 22, background: '#fff', border: '1px solid #eee1cf' },
  stepNumber: { width: 48, height: 48, borderRadius: 999, background: '#cc6b2c', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 },
  stepText: { margin: 0, fontSize: 17, lineHeight: 1.7, color: '#4a4032' },
  contactBox: { background: '#fff', borderRadius: 22, padding: 24, border: '1px solid #eee1cf' },
  formBox: { background: '#fff', borderRadius: 22, padding: 22, border: '1px solid #eee1cf', marginBottom: 18 },
  formTitle: { margin: '0 0 16px', fontSize: 22, fontWeight: 800 },
  input: { width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #d8c8b1', fontSize: 16, marginBottom: 12, boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #d8c8b1', fontSize: 16, minHeight: 110, boxSizing: 'border-box' },
  proofImage: { width: '100%', maxWidth: 420, borderRadius: 18, border: '1px solid #eee1cf', marginTop: 10 },
  summaryBox: { background: '#fff', borderRadius: 22, padding: 22, border: '1px solid #eee1cf', position: 'sticky', top: 100 },
  summaryItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '12px 0', borderBottom: '1px solid #f0e6d7' },
  summaryName: { fontWeight: 700 },
  totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, marginTop: 16, borderTop: '1px solid #d8c8b1', fontSize: 18 },
  smallButton: { width: 32, height: 32, borderRadius: 10, border: '1px solid #d8c8b1', background: '#fff', cursor: 'pointer', fontWeight: 800 },
  metaText: { fontSize: 14, color: '#776754' },
  noticeBox: { background: '#fff', border: '1px solid #eee1cf', borderRadius: 22, padding: 24 },
  orderCard: { background: '#fff', borderRadius: 22, border: '1px solid #eee1cf', padding: 22 },
  orderLine: { color: '#4a4032', marginBottom: 8 },
  orderProofImage: { width: '100%', maxWidth: 360, marginTop: 14, borderRadius: 18, border: '1px solid #eee1cf' },
  statusPill: { background: '#f4dfcc', color: '#8b4a1a', padding: '8px 12px', borderRadius: 999, fontSize: 13, fontWeight: 800, textTransform: 'capitalize' },
  footer: { marginTop: 64, background: '#2b2218', color: '#f7efe3', padding: '36px 0' },
  footerTitle: { margin: '0 0 12px', fontSize: 20, fontWeight: 800 },
  footerText: { color: '#d8c7b3', lineHeight: 1.7, maxWidth: 380 },
  footerLink: { color: '#f7efe3', textDecoration: 'none' },
};

const globalCss = `
  * { box-sizing: border-box; }
  body { margin: 0; }
  .container { width: min(1180px, calc(100% - 32px)); margin: 0 auto; }
  .row { display: flex; }
  .between { justify-content: space-between; }
  .center { align-items: center; }
  .wrap-gap { flex-wrap: wrap; gap: 12px; }
  .hero-grid, .product-grid, .checkout-grid, .footer-grid { display: grid; gap: 28px; }
  .hero-grid { grid-template-columns: 1.1fr 0.9fr; align-items: center; }
  .cards-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
  .section-gap { padding: 56px 0; }
  .section-head { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 28px; }
  .section-head-column { margin-bottom: 24px; }
  .product-grid { grid-template-columns: 1fr 1fr; align-items: start; }
  .checkout-grid { grid-template-columns: 1.1fr 0.9fr; align-items: start; }
  .orders-grid, .steps-list { display: grid; gap: 18px; }
  .footer-grid { grid-template-columns: 1.2fr 0.8fr; }
  .footer-links { display: grid; gap: 10px; }
  .narrow { max-width: 860px; }
  @media (max-width: 900px) {
    .hero-grid, .product-grid, .checkout-grid, .footer-grid { grid-template-columns: 1fr; }
    .cards-grid { grid-template-columns: 1fr; }
    .section-head { flex-direction: column; align-items: start; }
  }
`;
