# MJSharmii's ArtLab — Deployment, Android Build & Maintenance Guide

## 1. Website Deployment & Firebase Production Checklist
- **Shared Firebase Project**: `coral-form-6zbz0` (Firestore Database ID: `ai-studio-0eafe2d1-58c2-48cc-9391-74298700b6aa`).
- **Build Command**: `npm run build` (outputs static bundle + `src/assets` to `dist/`).
- **Custom Domain & HTTPS**:
  - Connect your domain (e.g. `mjsharmiiartlab.com`) in Firebase Hosting or Cloud Run custom domain mapping with managed TLS/HTTPS certificates.
  - Add the custom domain to **Firebase Console -> Authentication -> Settings -> Authorized Domains** so Google Sign-In works in production.
- **Initial Admin Setup**:
  1. Sign in via **Studio Menu -> Sign in with Google** using `black0warrior0143@gmail.com`.
  2. Navigate to `/admin` and click **Sync Starter Catalogue to Firestore** to publish the 12 categories, 12 collections, 3 marketplaces, and showcase items to Cloud Firestore.
  3. Open any product in the Admin Studio to attach verified `https://` listing URLs for Redbubble, Etsy, Pinterest, or additional marketplaces.

## 2. Native Android App Build & Google Play Publication (`/android-app`)
### Required Firebase Android Configuration
1. Register the Android app (`com.mjsharmii.artlab`) inside Firebase Console project `coral-form-6zbz0` (add both debug and release SHA-1 / SHA-256 fingerprints).
2. Download `google-services.json` from Firebase Console and place it at `android-app/app/google-services.json` (never commit private keystores).

### Build & Signing Commands
```bash
# Set release keystore credentials in your CI or local shell environment
export ARTLAB_KEYSTORE_PATH="/path/to/artlab-release.jks"
export ARTLAB_KEYSTORE_PASSWORD="YOUR_KEYSTORE_PASSWORD"
export ARTLAB_KEY_ALIAS="artlab_key"
export ARTLAB_KEY_PASSWORD="YOUR_KEY_PASSWORD"

# Generate Play Store signed Android App Bundle (.aab)
cd android-app
./gradlew clean bundleRelease
```
The signed `.aab` bundle will be generated at:
`android-app/app/build/outputs/bundle/release/app-release.aab`

### Google Play Console Pre-Flight Assets
- **App Name**: MJSharmii's ArtLab
- **Adaptive Icon**: Included under `res/mipmap-anydpi-v26/ic_launcher.xml`
- **Data Safety Declaration**: Optional Google Sign-In (`email`, `displayName`), local Room cache, outbound click telemetry; zero payment collection and zero digital file downloads.
- **App Links Verification**: Host `/.well-known/assetlinks.json` on your production domain with your release SHA-256 fingerprint for verified deep links (`https://mjsharmiiartlab.com/products/{slug}`).

## 3. Ongoing Maintenance
- **Rules Auditing**: Whenever `firebase-blueprint.json` or `firestore.rules` changes, run `npx eslint firestore.rules` and redeploy rules before releasing.
- **Business Model Guardrail**: Never add internal checkout, payment gateways, or artwork download mechanisms to either the website or Android app.
