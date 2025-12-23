# AI Integration for Document Type Detection

## Frontend Changes

- [ ] Remove manual type selection buttons in scandoc.jsx
- [ ] Modify modal to not pre-set type
- [ ] Update image upload to call AI and display detected type/confidence
- [ ] Block saving if confidence < 80%
- [ ] Send image to backend without type

## Backend Changes

- [ ] Modify createDocument in Documentcontroller.js to call AI service internally
- [ ] Remove type from req.body acceptance
- [ ] Validate AI confidence >= 80%
- [ ] Save document with AI-detected type and owner from JWT
- [ ] Return type and confidence in response

## Testing

- [ ] Test full flow: upload → AI validation → save
- [ ] Test error cases: low confidence, AI failure
