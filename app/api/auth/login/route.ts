import { NextRequest, NextResponse } from 'next/server'

// Admin credentials
const ADMIN_EMAIL = 'mainadmin@gmail.com'
const ADMIN_PASSWORD = 'mainadmin@gmail.com'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Check credentials
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // Successful login
      return NextResponse.json({
        success: true,
        email: email,
        role: 'admin',
        message: 'Login successful'
      })
    } else {
      // Invalid credentials
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
