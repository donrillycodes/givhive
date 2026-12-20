# Launch privacy review — 19 October 2026

## Source and configuration review completed

- The mobile app imports Firebase Authentication, not Firebase Analytics. The Vercel website analytics integration is not part of the mobile app.
- Profile photos use the system image-library picker, JPEG resize/re-encoding, no requested EXIF, and an authenticated backend upload to Cloudinary when the user saves. No camera or microphone feature is implemented.
- Disabled image-picker camera/microphone permission configuration and SecureStore's unused Face ID description. Kept a specific profile-picture photo description. Expo configuration introspection confirmed the three unused iOS purpose strings are absent.
- Firebase sessions use device AsyncStorage; passwords are not persisted by app code. Donor restart persistence has been tested on a physical iPhone.
- The privacy page documents Firebase, Cloudinary, Railway, authentication storage and profile photos. It distinguishes website analytics from mobile.
- Installed React Native and AsyncStorage packages include privacy manifests. Generated Podfile properties enable privacy manifest aggregation. This is source-level evidence, not verification of a signed archive.

## Remaining before submission

1. **NGO account deletion:** mobile permits NGO account creation, but the mobile continuation screen has no deletion option and the deletion service rejects NGO roles. Implement an in-app initiation path covering these accounts without deleting an organisation or its pledge history. A support email alone is insufficient under Apple's ordinary account-deletion guidance. Ownership handover was explicitly deferred; do not silently add or change it as part of this work.
2. Build a standalone release and inspect its actual Info.plist, bundled SDK manifests and Xcode privacy report. Configuration changes do not alter Expo Go's own permissions, and ignored existing native projects must be regenerated/synchronised before building.
3. Complete App Store Connect privacy answers from the actual data flows and final SDK inventory. Account names/email, identifiers, profile photos, pledge/activity records and report text need review. Check infrastructure/provider logging and retention before finalising diagnostics and other categories; do not claim no collection simply because mobile analytics is absent.
4. Test photo selection/cancellation, account deletion and session persistence in the signed TestFlight build. Confirm the support mailbox works.

## NGO team check

The organisation has a separate record and an owner membership. Ordinary team removal cannot remove the owner; mobile account deletion also rejects organisation responsibilities. Fixed team-specific authorisation for reads/invitations/removal, forwarded invitation permission choices, and enabled active invited members to resolve their organisation dashboard. Ownership transfer is not implemented and remains deferred. Pending-invitation management and editing existing member permissions need a separate review; a live invitation-email/acceptance test has not been performed in this review.

## References

- [Expo ImagePicker configuration](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [Expo privacy manifests](https://docs.expo.dev/guides/apple-privacy/)
- [Apple App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple account deletion guidance](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion)
