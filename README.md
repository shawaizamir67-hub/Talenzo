# Talenzo Firebase Cloud Functions

## Image Moderation Function

The `moderateImage` function automatically moderates user-uploaded images for safety.

### Features
- ✅ Detects adult content, violence, and racy images
- ✅ Automatically deletes unsafe images
- ✅ Logs safety flags to Firestore
- ✅ Increments user risk score on violation

### Deployment

```bash
cd functions
npm install
firebase deploy --only functions
```

### Configuration

Set up a Cloud Storage trigger in Firebase Console:
- **Trigger type**: Cloud Pub/Sub
- **Event**: `google.storage.object.finalize`
- **Bucket**: Your Firebase Storage bucket

### How It Works

1. User uploads profile or talent image to Firebase Storage
2. Function triggers automatically
3. Google Cloud Vision API analyzes the image
4. If unsafe content detected:
   - Image is deleted from storage
   - Safety flag recorded in Firestore
   - User's risk score increased by 20 points

### Risk Score

- Each unsafe image adds 20 points to user's risk score
- High risk scores can trigger account suspension or banning
