
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Category from './src/models/category.js'
import Product from './src/models/product.js'

dotenv.config()

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('MongoDB Connected')

    const categoryData = [
      { name: 'Electronics', slug: 'electronics' },
      { name: 'Fashion', slug: 'fashion' },
      { name: 'Accessories', slug: 'accessories' },
    ]

    const categories = {}

    for (const data of categoryData) {
      categories[data.slug] = await Category.findOneAndUpdate(
        { slug: data.slug },
        data,
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )
    }

    const products = [
      {
        name: 'Wireless Headphones',
        slug: 'wireless-headphones',
        description: 'Premium wireless headphones with clear sound.',
        brand: 'SoundMax',
        category: categories.electronics._id,
        price: 4500,
        discountPrice: 3999,
        stock: 20,
        images: [{ publicId: 'demo-headphones', url: 'https://placehold.co/500x400?text=Headphones' }],
        isFeatured: true,
        isActive: true,
      },
      {
        name: 'Smart Watch',
        slug: 'smart-watch',
        description: 'Modern smartwatch with fitness tracking.',
        brand: 'TechPro',
        category: categories.electronics._id,
        price: 6500,
        discountPrice: 5999,
        stock: 15,
        images: [{ publicId: 'demo-watch', url: 'https://placehold.co/500x400?text=Smart+Watch' }],
        isFeatured: true,
        isActive: true,
      },
      {
        name: 'Bluetooth Speaker',
        slug: 'bluetooth-speaker',
        description: 'Portable speaker with powerful audio.',
        brand: 'SoundMax',
        category: categories.electronics._id,
        price: 3500,
        stock: 12,
        images: [{ publicId: 'demo-speaker', url: 'https://placehold.co/500x400?text=Speaker' }],
        isFeatured: true,
        isActive: true,
      },
      {
        name: 'Casual T-Shirt',
        slug: 'casual-tshirt',
        description: 'Comfortable everyday casual T-shirt.',
        brand: 'UrbanWear',
        category: categories.fashion._id,
        price: 1800,
        stock: 30,
        images: [{ publicId: 'demo-shirt', url: 'https://placehold.co/500x400?text=T-Shirt' }],
        isFeatured: true,
        isActive: true,
      },
      {
        name: 'Travel Backpack',
        slug: 'travel-backpack',
        description: 'Spacious backpack for travel and daily use.',
        brand: 'TravelPro',
        category: categories.accessories._id,
        price: 3200,
        stock: 18,
        images: [{ publicId: 'demo-backpack', url: 'https://placehold.co/500x400?text=Backpack' }],
        isFeatured: true,
        isActive: true,
      },
      {
        name: 'Classic Wrist Watch',
        slug: 'classic-wrist-watch',
        description: 'Elegant wrist watch for everyday wear.',
        brand: 'TimeStyle',
        category: categories.accessories._id,
        price: 2800,
        stock: 10,
        images: [{ publicId: 'demo-classic-watch', url: 'https://placehold.co/500x400?text=Wrist+Watch' }],
        isFeatured: true,
        isActive: true,
      },
    ]

    for (const product of products) {
      await Product.findOneAndUpdate(
        { slug: product.slug },
        product,
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )
    }

    console.log('6 demo products added successfully!')
  } catch (error) {
    console.error('Seed Error:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

seedProducts()
