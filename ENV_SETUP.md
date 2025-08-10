# Environment Variables Setup

This project uses environment variables to manage sensitive configuration data. Follow this guide to set up your local development environment.

## File Structure

- `.env` - Public/default configuration (safe to commit)
- `.env.local` - Local/sensitive configuration (NEVER commit)

## Required Variables

Copy the example values from `.env` to `.env.local` and replace with your actual values:

```bash
# Copy this template to .env.local and fill with real values
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SENTRY_AUTH_TOKEN=your_sentry_auth_token
```

## For Production/EAS Build

When building with EAS (Expo Application Services), you need to set environment variables as secrets. This keeps your credentials secure while making them available during the build process.

### Setting Up EAS Secrets:

```bash
# Login to EAS first
eas login

# Set environment variables for EAS (these will be injected during build)
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value your_supabase_url
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value your_supabase_anon_key
eas secret:create --scope project --name SENTRY_AUTH_TOKEN --value your_sentry_token
```

### Building for Production:

```bash
# Build APK for testing
eas build --platform android --profile preview

# Build AAB for Play Store submission
eas build --platform android --profile production
```

### Important for Play Store:

✅ **YES** - You need to include Supabase credentials in your production build
✅ **BUT** - Never put them directly in your code
✅ **USE** - EAS secrets to inject them securely during build time

The credentials will be embedded in your APK/AAB, but they won't be in your source code repository.

## Important Notes

1. **EXPO_PUBLIC_** prefix is required for variables that need to be available in the client-side code
2. Variables without this prefix are only available during build time
3. Never commit `.env.local` - it's already in `.gitignore`
4. The `.env` file contains safe defaults and examples

## Verification

To verify your setup is working:
1. Restart your Expo dev server
2. Check that the app connects to Supabase successfully
3. No errors should appear related to missing environment variables

## Security Best Practices

- ✅ Use `.env.local` for sensitive data
- ✅ Use `.env` for public/example values
- ✅ Use EAS secrets for production builds
- ❌ Never commit real API keys to version control
- ❌ Never share `.env.local` files
