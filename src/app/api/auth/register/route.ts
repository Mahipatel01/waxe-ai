
import { NextRequest, NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { SignJWT } from 'jose';
import { users, addUser } from '@/lib/db';
import { User } from '@/lib/mock-data';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-that-is-long-enough');

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
    
    // Check if user already exists
    const existingUser = users.find((user) => user.email === email);
    if (existingUser) {
      return NextResponse.json({ message: 'User with this email already exists' }, { status: 409 });
    }

    const hashedPassword = await hash(password, 12);

    const newUser: Omit<User, '_id' | 'createdAt'> & {password_hash: string} = {
      name,
      email,
      password_hash: hashedPassword,
      role: 'user', // Default role for new sign-ups
    };
    
    const createdUser = addUser(newUser);

    // Create JWT
    const token = await new SignJWT({ 
        _id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role
     })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(JWT_SECRET);

    return NextResponse.json({ token }, { status: 201 });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}
