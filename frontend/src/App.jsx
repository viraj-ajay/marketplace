import React, { createContext, useContext, useState, useEffect } from 'react';
import { ShoppingCart, Search, User, LogOut, Plus, Minus, Trash2, CreditCard } from 'lucide-react';

// Context for global state management
const AppContext = createContext();

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) setUser(userData);
      const savedCart = JSON.parse(localStorage.getItem('cart') || '{"items":[],"total":0}');
      setCart(savedCart);
    }
    
    // Initialize mock products
    const mockProducts = [
      { id: 1, name: 'Wireless Headphones', price: 79.99, stock: 15, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'High-quality wireless headphones with noise cancellation' },
      { id: 2, name: 'Smart Watch', price: 199.99, stock: 8, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'Advanced fitness tracking and notifications' },
      { id: 3, name: 'Laptop Stand', price: 39.99, stock: 0, category: 'Accessories', image_url: 'https://via.placeholder.com/200', description: 'Ergonomic aluminum laptop stand' },
      { id: 4, name: 'Mechanical Keyboard', price: 129.99, stock: 12, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'RGB mechanical gaming keyboard' },
      { id: 5, name: 'USB-C Hub', price: 49.99, stock: 20, category: 'Accessories', image_url: 'https://via.placeholder.com/200', description: 'Multi-port USB-C adapter' },
      { id: 6, name: 'Wireless Mouse', price: 29.99, stock: 25, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'Ergonomic wireless mouse' },
    ];
    setProducts(mockProducts);
  }, []);

  const fetchProducts = (search = '') => {
    const mockProducts = [
      { id: 1, name: 'Wireless Headphones', price: 79.99, stock: 15, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'High-quality wireless headphones with noise cancellation' },
      { id: 2, name: 'Smart Watch', price: 199.99, stock: 8, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'Advanced fitness tracking and notifications' },
      { id: 3, name: 'Laptop Stand', price: 39.99, stock: 0, category: 'Accessories', image_url: 'https://via.placeholder.com/200', description: 'Ergonomic aluminum laptop stand' },
      { id: 4, name: 'Mechanical Keyboard', price: 129.99, stock: 12, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'RGB mechanical gaming keyboard' },
      { id: 5, name: 'USB-C Hub', price: 49.99, stock: 20, category: 'Accessories', image_url: 'https://via.placeholder.com/200', description: 'Multi-port USB-C adapter' },
      { id: 6, name: 'Wireless Mouse', price: 29.99, stock: 25, category: 'Electronics', image_url: 'https://via.placeholder.com/200', description: 'Ergonomic wireless mouse' },
    ];

    const filtered = search
      ? mockProducts.filter(p => 
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
        )
      : mockProducts;

    setProducts(filtered);
  };

  const login = async (email, password) => {
    const mockUser = { id: 1, email, full_name: 'Demo User' };
    const mockToken = 'mock-jwt-token';
    
    localStorage.setItem('token', mockToken);
    localStorage.setItem('user', JSON.stringify(mockUser));
    setUser(mockUser);
    return true;
  };

  const register = async (email, password, fullName) => {
    const mockUser = { id: 1, email, full_name: fullName };
    const mockToken = 'mock-jwt-token';
    
    localStorage.setItem('token', mockToken);
    localStorage.setItem('user', JSON.stringify(mockUser));
    setUser(mockUser);
    return true;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    setUser(null);
    setCart({ items: [], total: 0 });
  };

  const addToCart = (product, quantity = 1) => {
    if (!user) {
      alert('Please login to add items to cart');
      return;
    }

    if (product.stock < quantity) {
      alert('Insufficient stock');
      return;
    }

    const existingItem = cart.items.find(item => item.product.id === product.id);
    let newItems;

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (product.stock < newQuantity) {
        alert('Insufficient stock');
        return;
      }
      newItems = cart.items.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: newQuantity, subtotal: product.price * newQuantity }
          : item
      );
    } else {
      newItems = [
        ...cart.items,
        {
          id: Date.now(),
          product,
          quantity,
          subtotal: product.price * quantity
        }
      ];
    }

    const newTotal = newItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newCart = { items: newItems, total: newTotal };
    
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const updateCartItem = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    const newItems = cart.items.map(item => {
      if (item.id === itemId) {
        if (item.product.stock < quantity) {
          alert('Insufficient stock');
          return item;
        }
        return { ...item, quantity, subtotal: item.product.price * quantity };
      }
      return item;
    });

    const newTotal = newItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newCart = { items: newItems, total: newTotal };
    
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const removeFromCart = (itemId) => {
    const newItems = cart.items.filter(item => item.id !== itemId);
    const newTotal = newItems.reduce((sum, item) => sum + item.subtotal, 0);
    const newCart = { items: newItems, total: newTotal };
    
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const clearCart = () => {
    const newCart = { items: [], total: 0 };
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const value = {
    user,
    cart,
    products,
    loading,
    login,
    register,
    logout,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    fetchProducts
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

const Navbar = ({ onShowCart, onShowAuth }) => {
  const { user, logout, cart } = useApp();

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">TechMarket</h1>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm">Welcome, {user.full_name}</span>
              <button onClick={onShowCart} className="relative p-2 hover:bg-blue-700 rounded">
                <ShoppingCart size={24} />
                {cart.items.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.items.length}
                  </span>
                )}
              </button>
              <button onClick={logout} className="p-2 hover:bg-blue-700 rounded">
                <LogOut size={24} />
              </button>
            </>
          ) : (
            <button onClick={onShowAuth} className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100">
              <User size={20} />
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const SearchBar = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { fetchProducts } = useApp();

  const handleSearch = () => {
    fetchProducts(searchTerm);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="max-w-2xl mx-auto mb-8">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button onClick={handleSearch} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Search
        </button>
      </div>
    </div>
  );
};

const ProductCard = ({ product }) => {
  const { addToCart } = useApp();
  const isOutOfStock = product.stock === 0;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <img src={product.image_url} alt={product.name} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-blue-600">${product.price.toFixed(2)}</span>
          <span className={`text-sm ${isOutOfStock ? 'text-red-500' : 'text-green-600'}`}>
            {isOutOfStock ? 'Out of Stock' : `${product.stock} in stock`}
          </span>
        </div>
        <button
          onClick={() => addToCart(product)}
          disabled={isOutOfStock}
          className={`w-full mt-4 py-2 rounded-lg font-semibold ${
            isOutOfStock
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

const ProductList = () => {
  const { products, loading } = useApp();

  if (loading) {
    return <div className="text-center py-12">Loading products...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

const CartModal = ({ isOpen, onClose }) => {
  const { cart, updateCartItem, removeFromCart, clearCart } = useApp();
  const [showCheckout, setShowCheckout] = useState(false);

  if (!isOpen) return null;

  if (showCheckout) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <h2 className="text-2xl font-bold mb-6">Checkout</h2>
          <div className="mb-6">
            <p className="text-lg mb-4">Total: ${cart.total.toFixed(2)}</p>
            <p className="text-sm text-gray-600 mb-4">This is a demo using Stripe Test Mode</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                Test Card: 4242 4242 4242 4242<br />
                Expiry: Any future date<br />
                CVC: Any 3 digits
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => {
                alert('Payment processed successfully! (Demo mode)');
                clearCart();
                setShowCheckout(false);
                onClose();
              }}
              className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
            >
              <CreditCard size={20} />
              Complete Order
            </button>
            <button
              onClick={() => setShowCheckout(false)}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Shopping Cart</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        {cart.items.length === 0 ? (
          <p className="text-center py-8 text-gray-500">Your cart is empty</p>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {cart.items.map(item => (
                <div key={item.id} className="flex items-center gap-4 border-b pb-4">
                  <img src={item.product.image_url} alt={item.product.name} className="w-20 h-20 object-cover rounded" />
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.product.name}</h3>
                    <p className="text-sm text-gray-600">${item.product.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateCartItem(item.id, item.quantity - 1)}
                      className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartItem(item.id, item.quantity + 1)}
                      className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${item.subtotal.toFixed(2)}</p>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1 mt-1"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-6">
                <span className="text-xl font-bold">Total:</span>
                <span className="text-2xl font-bold text-blue-600">${cart.total.toFixed(2)}</span>
              </div>
              <button
                onClick={() => setShowCheckout(true)}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const AuthModal = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const { login, register } = useApp();

  if (!isOpen) return null;

  const handleSubmit = async () => {
    const success = isLogin
      ? await login(email, password)
      : await register(email, password, fullName);
    
    if (success) {
      onClose();
      setEmail('');
      setPassword('');
      setFullName('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{isLogin ? 'Login' : 'Register'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        <div className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleSubmit}
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
          >
            {isLogin ? 'Login' : 'Register'}
          </button>
        </div>

        <p className="text-center mt-4 text-sm text-gray-600">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-600 hover:underline font-semibold"
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

const App = () => {
  const [showCart, setShowCart] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar onShowCart={() => setShowCart(true)} onShowAuth={() => setShowAuth(true)} />
        
        <main className="container mx-auto px-4 py-8">
          <SearchBar />
          <ProductList />
        </main>

        <CartModal isOpen={showCart} onClose={() => setShowCart(false)} />
        <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      </div>
    </AppProvider>
  );
};

export default App;