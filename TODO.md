# TODO: Add User Profile Picture Feature

## Backend Tasks

- [x] Install multer package
- [ ] Update User model: Add profileImage: String field
- [ ] Create middleware/upload.js: Multer configuration for file upload (validate jpg, png, jpeg; limit 5MB)
- [ ] Add uploadProfileImage controller in controllers/user.js
- [ ] Add PUT /api/users/profile-image route in routes/user.js

## Frontend Tasks

- [ ] Update client/src/pages/Settings.jsx: Add profile picture upload section with file input, preview, and upload button
- [ ] Update client/src/components/NavbarModern.jsx: Display profile image if available, else default avatar

## Testing & Verification

- [ ] Test image upload functionality
- [ ] Verify JWT protection and no userId from frontend
- [ ] Ensure error handling for invalid files/sizes
- [ ] Check UI updates immediately after upload
