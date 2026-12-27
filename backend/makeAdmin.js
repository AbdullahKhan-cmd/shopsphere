
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './src/models/User.js'

dotenv.config()

const email = process.argv[2]?.toLowerCase()

const makeAdmin = async () => {
  try {
    if (!email) {
      console.log('Please provide your registered email.')
      process.exitCode = 1
      return
    }

    await mongoose.connect(process.env.MONGODB_URI)

    const user = await User.findOne({ email })

    if (!user) {
      console.log('User not found. Please register first.')
      return
    }

    user.role = 'admin'
    await user.save()

    console.log(`${user.email} is now an ADMIN!`)
  } catch (error) {
    console.error('Error:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

makeAdmin()
