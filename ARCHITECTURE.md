# Prompt Cache Extension - Technical Architecture

## System Design Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Chrome Extension Popup                    │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           popup.html (UI Structure)                 │   │
│  │  ┌─────────────────┐         ┌─────────────────┐   │   │
│  │  │   List View     │         │   Form View     │   │   │
│  │  │  (Default)      │  ←→     │  (On Click)     │   │   │
│  │  └─────────────────┘         └─────────────────┘   │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↓                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           popup.js (Business Logic)                 │   │
│  │                                                      │   │
│  │  • Prompt Management (CRUD)                        │   │
│  │  • Placeholder Parsing (Regex)                     │   │
│  │  • Form Generation                                 │   │
│  │  • Input Processing & Copy                         │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↓                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │     Chrome Storage API (Data Persistence)           │   │
│  │  chrome.storage.local.{get, set}                    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
                  (Browser Storage)
```

## Data Flow Architecture

### 1. Add Prompt Flow
```
User enters prompt template
        ↓
User clicks "Add Prompt"
        ↓
popup.js: addPrompt()
        ↓
Create PromptTemplate object with ID & timestamp
        ↓
chrome.storage.local.set({ prompts: [..., newPrompt] })
        ↓
Browser storage updated
        ↓
loadPrompts() called to refresh UI
        ↓
New prompt appears in list
```

### 2. Click Prompt Flow
```
User clicks on saved prompt
        ↓
popup.js: showFormView(prompt)
        ↓
Extract all [USER_PROMPT: "label"] patterns with REGEX
        ↓
Build array of placeholder labels
        ↓
Generate form with textarea input for each placeholder
        ↓
Switch view from list to form
        ↓
User sees form with pre-filled labels
```

### 3. Copy Prompt Flow
```
User fills in form inputs
        ↓
User clicks "Copy Completed Prompt"
        ↓
popup.js: copyCompletedPrompt()
        ↓
Get original template from currentTemplate
        ↓
For each form input:
  - Get user input value
  - Build regex for that specific placeholder
  - Replace all occurrences with user value
        ↓
Final completed prompt text ready
        ↓
navigator.clipboard.writeText(completedPrompt)
        ↓
Success feedback shown to user
```

## Code Structure

### popup.js Organization

**State Variables:**
```javascript
let currentPromptId = null;        // Current prompt being edited
let currentTemplate = null;        // Template text for current prompt
const PLACEHOLDER_REGEX = /\[USER_PROMPT:\s*"([^"]+)"\]/g;
```

**View Management:**
- `switchView(viewId)` - Toggle between list and form views
- `showListView()` - Return to prompt list
- `showFormView(prompt)` - Load a prompt for editing

**Data Management:**
- `addPrompt()` - Create new prompt
- `loadPrompts()` - Fetch from storage and render
- `deletePrompt(id)` - Remove prompt
- `savePrompts(array)` - Persist to storage

**Form & Copy:**
- `copyCompletedPrompt()` - Process and copy final text
- `escapeHtml(text)` - Security: prevent XSS

**Event Listeners:**
- Click handlers for buttons
- Form submission handling
- View navigation

### popup.css Organization

**Layout Layers:**
1. Reset & Base Styles (`*`, `body`)
2. Container & Typography (`h1`, `h2`)
3. View System (`.view`, `.view.active`)
4. List View Components (`.prompt-list`, `.prompt-item`)
5. Form View Components (`.form-group`, `textarea`)
6. Button Styles (`.btn`, `.btn-primary`, `.btn-delete`)
7. Animations & Transitions
8. Scrollbar Styling
9. Responsive Media Queries

**Color Scheme:**
- Primary: `#667eea` to `#764ba2` (gradient)
- Background: `white` and `#f8f9fa`
- Text: `#333` (dark), `#999` (secondary)
- Danger: `#ff6b6b` (delete button)

## Placeholder System

### Regex Pattern Breakdown
```javascript
/\[USER_PROMPT:\s*"([^"]+)"\]/g

\[                    - Literal opening bracket
USER_PROMPT:          - Literal text
\s*                   - Zero or more whitespace
"                     - Literal quote
([^"]+)               - Capture group: one or more non-quote chars
"                     - Literal quote
\]                    - Literal closing bracket
g                     - Global flag (find all matches)
```

### Example Extraction
```
Template:
"Debug this [USER_PROMPT: "code"] in [USER_PROMPT: "language"]"

Matches Found:
1. "code"
2. "language"

Form Generated:
- Input field labeled "code"
- Input field labeled "language"
```

### Placeholder Replacement Logic
```javascript
// For each form input
inputs.forEach(input => {
  const placeholder = input.dataset.placeholder;  // "code"
  const value = input.value;                      // "Python"
  
  // Build regex for this specific placeholder
  // Escapes special regex characters in the label
  const regex = new RegExp(
    `\\[USER_PROMPT:\\s*"${escapeRegex(placeholder)}"\\]`, 
    'g'
  );
  
  // Replace all occurrences in template
  completedPrompt = completedPrompt.replace(regex, value);
});
```

## Storage Schema

### Chrome Storage Structure
```javascript
// chrome.storage.local
{
  prompts: [
    {
      id: "1707158400000",                    // Timestamp-based ID
      template: "You are an expert...",       // Full template text
      createdAt: "2/5/2026, 10:30:00 AM"     // Human-readable timestamp
    },
    {
      id: "1707158500000",
      template: "Another prompt...",
      createdAt: "2/5/2026, 10:35:00 AM"
    }
  ]
}
```

### Storage Operations

**Read All Prompts:**
```javascript
chrome.storage.local.get(['prompts'], (result) => {
  const prompts = result.prompts || [];  // Fallback to empty
  // Use prompts...
});
```

**Add Prompt:**
```javascript
chrome.storage.local.get(['prompts'], (result) => {
  const prompts = result.prompts || [];
  prompts.push(newPrompt);
  chrome.storage.local.set({ prompts }, callback);
});
```

**Delete Prompt:**
```javascript
const updated = prompts.filter(p => p.id !== idToDelete);
chrome.storage.local.set({ prompts: updated }, callback);
```

## UI/UX Flow

### Initial Load
1. Extension popup opens
2. `loadPrompts()` called automatically
3. Fetch from `chrome.storage.local`
4. Render list of prompts
5. Show empty state if no prompts

### User Creates Prompt
1. User types template in textarea
2. User clicks "Add Prompt"
3. Validate input (not empty)
4. Generate unique ID (Date.now())
5. Save to storage
6. Refresh list display
7. Clear input field

### User Selects Prompt
1. User clicks on prompt in list
2. `showFormView()` called
3. Extract placeholders using regex
4. Create form with input fields
5. Switch CSS class from list to form view
6. Display form to user

### User Completes & Copies
1. User fills in form fields
2. User clicks "Copy"
3. Replace all placeholders in template
4. Copy to clipboard
5. Show "✓ Copied!" feedback
6. Reset button after 2 seconds

### User Goes Back
1. Click back button or navigate away
2. Reset state variables
3. Switch view back to list
4. Form is destroyed/recreated on next use

## Security Considerations

### XSS Prevention
```javascript
// Escape HTML before inserting into DOM
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
```

### Safe Regex Escaping
```javascript
// Escape special regex chars before building pattern
const regex = new RegExp(
  `\\[USER_PROMPT:\\s*"${placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\]`,
  'g'
);
```

### Local-Only Data
- No external network requests
- All data stored in browser only
- No server communication
- User can clear data anytime

## Performance Considerations

### Storage Optimization
- Prompts stored efficiently as JSON
- No complex nested structures
- Direct key-value lookup
- Suitable for typical use (100s of prompts)

### DOM Manipulation
- List items created dynamically
- Event delegation possible for future optimization
- Textarea fields create lightweight DOM nodes
- No heavy libraries or frameworks

### Regex Performance
- Simple pattern matching
- Global flag for one-pass extraction
- String replacement is native and optimized
- Scales well for typical template sizes

## Extension Manifest Explanation

```json
{
  "name": "Prompt Cache",                    // Display name
  "description": "...",                      // Store description
  "version": "1.0",                          // Semantic versioning
  "manifest_version": 3,                     // Latest Chrome spec
  
  "action": {                                // Extension button config
    "default_popup": "src/popup/popup.html", // Popup file
    "default_icon": {...}                    // Icon files
  },
  
  "permissions": ["storage"]                 // Only needs storage access
}
```

## Potential Extensions

### Phase 2: Categories
```javascript
// Modified PromptTemplate
{
  id: string;
  template: string;
  category: string;  // "debugging", "writing", etc.
  tags: string[];    // ["python", "error"]
}
```

### Phase 3: Cloud Sync
```javascript
// Add Firebase or similar
// Sync prompts across devices
// Share with team members
```

### Phase 4: Context Integration
```javascript
// Content script reads webpage
// Populates form with page content
// Direct copy-paste without popup
```

## Testing Strategy

### Unit Testing (if needed)
- Placeholder extraction regex
- Input escaping functions
- Storage read/write operations

### Manual Testing Checklist
- ✓ Add prompt with multiple placeholders
- ✓ Click prompt and verify form generates correctly
- ✓ Fill form and copy result
- ✓ Verify copied text is correct
- ✓ Delete prompt from list
- ✓ Verify persistence after reload
- ✓ Test with special characters in labels
- ✓ Test empty prompts and edge cases
