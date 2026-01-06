import { MongoClient } from 'mongodb';

const MONGO_URL = 'mongodb://localhost:8080';
const DB_NAME = 'organic_vegetables';

async function initializeDatabase() {
  const client = new MongoClient(MONGO_URL);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db(DB_NAME);

    // Drop existing collections
    const collections = await db.listCollections().toArray();
    for (const collection of collections) {
      await db.collection(collection.name).drop();
      console.log(`Dropped collection: ${collection.name}`);
    }

    // Create Users collection
    await db.createCollection('users');
    await db.collection('users').createIndex({ user_id: 1 }, { unique: true });
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    console.log('Created Users collection');

    // Create Products collection
    await db.createCollection('products');
    await db.collection('products').createIndex({ product_id: 1 }, { unique: true });
    await db.collection('products').createIndex({ farmer_id: 1 });
    console.log('Created Products collection');

    // Create Orders collection
    await db.createCollection('orders');
    await db.collection('orders').createIndex({ order_id: 1 }, { unique: true });
    await db.collection('orders').createIndex({ customer_id: 1 });
    console.log('Created Orders collection');

    // Create Order_Items collection
    await db.createCollection('order_items');
    await db.collection('order_items').createIndex({ order_item_id: 1 }, { unique: true });
    await db.collection('order_items').createIndex({ order_id: 1 });
    console.log('Created Order_Items collection');

    // Create Payments collection
    await db.createCollection('payments');
    await db.collection('payments').createIndex({ payment_id: 1 }, { unique: true });
    await db.collection('payments').createIndex({ order_id: 1 }, { unique: true });
    console.log('Created Payments collection');

    // Create Delivery collection
    await db.createCollection('delivery');
    await db.collection('delivery').createIndex({ delivery_id: 1 }, { unique: true });
    await db.collection('delivery').createIndex({ order_id: 1 }, { unique: true });
    console.log('Created Delivery collection');

    // Create Reviews collection
    await db.createCollection('reviews');
    await db.collection('reviews').createIndex({ review_id: 1 }, { unique: true });
    await db.collection('reviews').createIndex({ customer_id: 1 });
    await db.collection('reviews').createIndex({ product_id: 1 });
    console.log('Created Reviews collection');

    // Insert sample data

    // Sample Users
    const users = [
      {
        user_id: 'U001',
        name: 'John Farmer',
        email: 'john@farm.com',
        phone: '1234567890',
        role: 'farmer'
      },
      {
        user_id: 'U002',
        name: 'Jane Customer',
        email: 'jane@customer.com',
        phone: '0987654321',
        role: 'customer'
      },
      {
        user_id: 'U003',
        name: 'Admin User',
        email: 'admin@platform.com',
        phone: '5555555555',
        role: 'admin'
      }
    ];
    await db.collection('users').insertMany(users);
    console.log('Inserted sample users');

    // Sample Products
    const products = [
      {
        product_id: 'P001',
        farmer_id: 'U001',
        name: 'Organic Tomatoes',
        category: 'fruit',
        price: 5.99,
        stock_quantity: 100,
        unit: 'kg',
        organic_certified: true
      },
      {
        product_id: 'P002',
        farmer_id: 'U001',
        name: 'Fresh Carrots',
        category: 'root',
        price: 3.50,
        stock_quantity: 150,
        unit: 'kg',
        organic_certified: true
      },
      {
        product_id: 'P003',
        farmer_id: 'U001',
        name: 'Leafy Spinach',
        category: 'leary',
        price: 4.25,
        stock_quantity: 80,
        unit: 'bunch',
        organic_certified: true
      }
    ];
    await db.collection('products').insertMany(products);
    console.log('Inserted sample products');

    // Sample Orders
    const orders = [
      {
        order_id: 'O001',
        customer_id: 'U002',
        order_date: new Date('2024-01-15'),
        status: 'confirmed',
        pending: false,
        confirmed: true,
        delivered: false,
        total_amount: 45.99
      },
      {
        order_id: 'O002',
        customer_id: 'U002',
        order_date: new Date('2024-01-20'),
        status: 'delivered',
        pending: false,
        confirmed: true,
        delivered: true,
        total_amount: 32.50
      }
    ];
    await db.collection('orders').insertMany(orders);
    console.log('Inserted sample orders');

    // Sample Order Items
    const orderItems = [
      {
        order_item_id: 'OI001',
        order_id: 'O001',
        product_id: 'P001',
        quantity: 5,
        price: 5.99
      },
      {
        order_item_id: 'OI002',
        order_id: 'O001',
        product_id: 'P002',
        quantity: 8,
        price: 3.50
      },
      {
        order_item_id: 'OI003',
        order_id: 'O002',
        product_id: 'P003',
        quantity: 3,
        price: 4.25
      }
    ];
    await db.collection('order_items').insertMany(orderItems);
    console.log('Inserted sample order items');

    // Sample Payments
    const payments = [
      {
        payment_id: 'PAY001',
        order_id: 'O001',
        payment_method: 'credit_card',
        amount: 45.99,
        payment_date: new Date('2024-01-15'),
        status: 'completed'
      },
      {
        payment_id: 'PAY002',
        order_id: 'O002',
        payment_method: 'paypal',
        amount: 32.50,
        payment_date: new Date('2024-01-20'),
        status: 'completed'
      }
    ];
    await db.collection('payments').insertMany(payments);
    console.log('Inserted sample payments');

    // Sample Delivery
    const deliveries = [
      {
        delivery_id: 'D001',
        order_id: 'O001',
        delivery_date: new Date('2024-01-17'),
        delivery_status: 'in_transit',
        delivery_partner: 'FastDeliver Co.'
      },
      {
        delivery_id: 'D002',
        order_id: 'O002',
        delivery_date: new Date('2024-01-22'),
        delivery_status: 'delivered',
        delivery_partner: 'EcoDeliver'
      }
    ];
    await db.collection('delivery').insertMany(deliveries);
    console.log('Inserted sample delivery data');

    // Sample Reviews
    const reviews = [
      {
        review_id: 'R001',
        customer_id: 'U002',
        product_id: 'P001',
        rating: 5,
        comment: 'Excellent quality, very fresh!',
        review_date: new Date('2024-01-25')
      },
      {
        review_id: 'R002',
        customer_id: 'U002',
        product_id: 'P002',
        rating: 4,
        comment: 'Good quality, delivered quickly',
        review_date: new Date('2024-01-26')
      }
    ];
    await db.collection('reviews').insertMany(reviews);
    console.log('Inserted sample reviews');

    console.log('Database initialization completed successfully!');
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

initializeDatabase();
