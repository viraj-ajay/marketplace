import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from main import app, Base, get_db, User, Product, CartItem, Order
import jwt
from datetime import datetime

# Test database setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

@pytest.fixture
def test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    yield db
    db.close()

@pytest.fixture
def test_user(test_db):
    response = client.post("/api/auth/register", json={
        "email": "test@example.com",
        "password": "testpass123",
        "full_name": "Test User"
    })
    return response.json()

@pytest.fixture
def test_product(test_db):
    product = Product(
        name="Test Product",
        description="A test product",
        price=99.99,
        stock=10,
        category="Test"
    )
    test_db.add(product)
    test_db.commit()
    test_db.refresh(product)
    return product

class TestAuthentication:
    def test_register_user(self, test_db):
        response = client.post("/api/auth/register", json={
            "email": "newuser@example.com",
            "password": "password123",
            "full_name": "New User"
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert data["user"]["email"] == "newuser@example.com"

    def test_register_duplicate_email(self, test_db, test_user):
        response = client.post("/api/auth/register", json={
            "email": "test@example.com",
            "password": "password123",
            "full_name": "Duplicate User"
        })
        assert response.status_code == 400
        assert "already registered" in response.json()["detail"]

    def test_login_success(self, test_db, test_user):
        response = client.post("/api/auth/login", json={
            "email": "test@example.com",
            "password": "testpass123"
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert data["user"]["email"] == "test@example.com"

    def test_login_invalid_credentials(self, test_db, test_user):
        response = client.post("/api/auth/login", json={
            "email": "test@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        assert "Invalid credentials" in response.json()["detail"]

class TestProducts:
    def test_get_all_products(self, test_db, test_product):
        response = client.get("/api/products")
        assert response.status_code == 200
        products = response.json()
        assert len(products) >= 1
        assert products[0]["name"] == "Test Product"

    def test_search_products(self, test_db, test_product):
        response = client.get("/api/products?search=Test")
        assert response.status_code == 200
        products = response.json()
        assert len(products) >= 1
        assert "Test" in products[0]["name"]

    def test_filter_by_category(self, test_db, test_product):
        response = client.get("/api/products?category=Test")
        assert response.status_code == 200
        products = response.json()
        assert all(p["category"] == "Test" for p in products)

    def test_get_product_by_id(self, test_db, test_product):
        response = client.get(f"/api/products/{test_product.id}")
        assert response.status_code == 200
        product = response.json()
        assert product["id"] == test_product.id
        assert product["name"] == test_product.name

    def test_get_nonexistent_product(self, test_db):
        response = client.get("/api/products/99999")
        assert response.status_code == 404

    def test_create_product(self, test_db):
        response = client.post("/api/products", json={
            "name": "New Product",
            "description": "Brand new product",
            "price": 149.99,
            "stock": 5,
            "category": "New"
        })
        assert response.status_code == 200
        product = response.json()
        assert product["name"] == "New Product"
        assert product["price"] == 149.99

class TestCart:
    def test_add_to_cart(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        response = client.post("/api/cart", 
            json={"product_id": test_product.id, "quantity": 2},
            headers=headers
        )
        assert response.status_code == 200
        assert "added to cart" in response.json()["message"]

    def test_add_to_cart_insufficient_stock(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        response = client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 100},
            headers=headers
        )
        assert response.status_code == 400
        assert "Insufficient stock" in response.json()["detail"]

    def test_add_to_cart_no_auth(self, test_db, test_product):
        response = client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 1}
        )
        assert response.status_code == 403

    def test_get_cart(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Add item to cart first
        client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 2},
            headers=headers
        )
        
        # Get cart
        response = client.get("/api/cart", headers=headers)
        assert response.status_code == 200
        cart = response.json()
        assert len(cart["items"]) == 1
        assert cart["items"][0]["quantity"] == 2
        assert cart["total"] == test_product.price * 2

    def test_update_cart_item(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Add item to cart
        client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 2},
            headers=headers
        )
        
        # Get cart to find item ID
        cart_response = client.get("/api/cart", headers=headers)
        cart_item_id = cart_response.json()["items"][0]["id"]
        
        # Update quantity
        response = client.put(f"/api/cart/{cart_item_id}",
            json={"quantity": 5},
            headers=headers
        )
        assert response.status_code == 200

    def test_update_cart_item_zero_quantity(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Add item to cart
        client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 2},
            headers=headers
        )
        
        # Get cart item ID
        cart_response = client.get("/api/cart", headers=headers)
        cart_item_id = cart_response.json()["items"][0]["id"]
        
        # Update to zero (should delete)
        response = client.put(f"/api/cart/{cart_item_id}",
            json={"quantity": 0},
            headers=headers
        )
        assert response.status_code == 200
        
        # Verify cart is empty
        cart_response = client.get("/api/cart", headers=headers)
        assert len(cart_response.json()["items"]) == 0

    def test_remove_from_cart(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Add item to cart
        client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 2},
            headers=headers
        )
        
        # Get cart item ID
        cart_response = client.get("/api/cart", headers=headers)
        cart_item_id = cart_response.json()["items"][0]["id"]
        
        # Remove item
        response = client.delete(f"/api/cart/{cart_item_id}", headers=headers)
        assert response.status_code == 200
        
        # Verify cart is empty
        cart_response = client.get("/api/cart", headers=headers)
        assert len(cart_response.json()["items"]) == 0

class TestCheckout:
    def test_checkout_success(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Add item to cart
        client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 2},
            headers=headers
        )
        
        # Checkout
        response = client.post("/api/checkout",
            json={"shipping_address": "123 Test St, Test City, TC 12345"},
            headers=headers
        )
        assert response.status_code == 200
        data = response.json()
        assert "client_secret" in data
        assert "order_id" in data

    def test_checkout_empty_cart(self, test_db, test_user):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        response = client.post("/api/checkout",
            json={"shipping_address": "123 Test St"},
            headers=headers
        )
        assert response.status_code == 400
        assert "Cart is empty" in response.json()["detail"]

    def test_checkout_insufficient_stock(self, test_db, test_user):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Create product with low stock
        low_stock_product = Product(
            name="Low Stock Product",
            description="Test",
            price=50.0,
            stock=1,
            category="Test"
        )
        test_db.add(low_stock_product)
        test_db.commit()
        test_db.refresh(low_stock_product)
        
        # Add more than available to cart
        client.post("/api/cart",
            json={"product_id": low_stock_product.id, "quantity": 1},
            headers=headers
        )
        
        # Update product stock to 0
        low_stock_product.stock = 0
        test_db.commit()
        
        # Try to checkout
        response = client.post("/api/checkout",
            json={"shipping_address": "123 Test St"},
            headers=headers
        )
        assert response.status_code == 400
        assert "Insufficient stock" in response.json()["detail"]

    def test_get_orders(self, test_db, test_user, test_product):
        headers = {"Authorization": f"Bearer {test_user['token']}"}
        
        # Create an order
        client.post("/api/cart",
            json={"product_id": test_product.id, "quantity": 1},
            headers=headers
        )
        client.post("/api/checkout",
            json={"shipping_address": "123 Test St"},
            headers=headers
        )
        
        # Get orders
        response = client.get("/api/orders", headers=headers)
        assert response.status_code == 200
        orders = response.json()
        assert len(orders) >= 1

if __name__ == "__main__":
    pytest.main([__file__, "-v"])