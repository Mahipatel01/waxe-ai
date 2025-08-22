import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret-key-that-is-long-enough');

type UserPayload = {
    _id: string;
    name: string;
    email: string;
    role: 'admin' | 'agent' | 'user';
}

export async function verifyAuth(req: NextRequest) {
    const token = req.headers.get('authorization')?.split(' ')[1];

    if (!token) {
        return null;
    }

    try {
        const { payload } = await jwtVerify<UserPayload>(token, JWT_SECRET);
        return payload;
    } catch (err) {
        console.error('JWT Verification failed', err);
        return null;
    }
}
