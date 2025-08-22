# GitHub OAuth Login Setup

This guide will help you set up GitHub OAuth login for your SwiftBoard application.

## Prerequisites

- A GitHub account
- Node.js and npm installed
- Your Next.js application running

## Step 1: Create a GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the following details:
   - **Application name**: SwiftBoard (or your preferred name)
   - **Homepage URL**: `http://localhost:3000` (for development)
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
4. Click "Register application"
5. Copy the **Client ID** and **Client Secret** (you'll need these for the next step)

## Step 2: Configure Environment Variables

1. Create a `.env.local` file in your project root (if it doesn't exist)
2. Add the following environment variables:

```bash
# NextAuth Configuration
NEXTAUTH_SECRET=your-random-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# GitHub OAuth App Configuration
GITHUB_ID=your-github-oauth-app-client-id
GITHUB_SECRET=your-github-oauth-app-client-secret

# JWT Secret (for existing auth system)
JWT_SECRET=your-jwt-secret-key-here
```

3. Replace the placeholder values with your actual GitHub OAuth app credentials

## Step 3: Generate Secure Secrets

For production, generate secure random strings for your secrets:

```bash
# Generate NextAuth secret
openssl rand -base64 32

# Generate JWT secret
openssl rand -base64 32
```

## Step 4: Test the Setup

1. Start your development server: `npm run dev`
2. Navigate to `/login`
3. You should see a "Continue with GitHub" button
4. Click it and you should be redirected to GitHub for authorization
5. After authorizing, you should be redirected back to your dashboard

## Step 5: Production Deployment

When deploying to production:

1. Update the GitHub OAuth app settings:
   - **Homepage URL**: Your production domain
   - **Authorization callback URL**: `https://yourdomain.com/api/auth/callback/github`
2. Update environment variables with production values
3. Ensure `NEXTAUTH_URL` is set to your production domain

## Troubleshooting

### Common Issues

1. **"Invalid redirect URI" error**: Make sure the callback URL in GitHub matches exactly what's in your environment variables
2. **"NextAuth secret not set"**: Ensure `NEXTAUTH_SECRET` is set in your environment
3. **"GitHub provider not found"**: Check that `GITHUB_ID` and `GITHUB_SECRET` are correctly set

### Debug Mode

To enable debug mode, add this to your `.env.local`:

```bash
NEXTAUTH_DEBUG=true
```

## Security Notes

- Never commit your `.env.local` file to version control
- Use strong, random secrets for production
- Regularly rotate your GitHub OAuth app secrets
- Consider implementing additional security measures like rate limiting

## Additional Features

The current implementation includes:
- GitHub OAuth login
- Traditional email/password login
- Session management with NextAuth
- Automatic redirect after successful authentication
- User role management

You can extend this further by:
- Adding more OAuth providers (Google, Microsoft, etc.)
- Implementing user profile management
- Adding two-factor authentication
- Setting up user invitation systems

