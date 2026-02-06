# Prompt Cache - Quick Reference Card

## Installation (30 seconds)
```
1. chrome://extensions/
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select: prompt-cache-extension folder
5. Done!
```

## Basic Usage (2 minutes)
```
Add Prompt:
  Enter template → Click "Add Prompt"

Use Prompt:
  Click prompt → Fill form → Click "Copy"

Delete Prompt:
  Click "Delete" button → Confirm

Back to List:
  Click "← Back" button
```

## Placeholder Syntax
```
Format:  [USER_PROMPT: "Label"]
Example: [USER_PROMPT: "topic"]

✅ Correct:
   [USER_PROMPT: "programming language"]
   [USER_PROMPT:"topic"]
   [USER_PROMPT:  "extra spaces ok"]

❌ Wrong:
   [USER_PROMPT "topic"]
   [USER_PROMPT: topic]
   USER_PROMPT: "topic"
```

## Template Examples

**Code Review:**
```
Review this [USER_PROMPT: "language"] code:
[USER_PROMPT: "code"]
Focus on: [USER_PROMPT: "areas"]
```

**Bug Debug:**
```
Error: [USER_PROMPT: "error message"]
Code: [USER_PROMPT: "code"]
Fix this [USER_PROMPT: "language"] bug.
```

**Blog Post:**
```
Write about [USER_PROMPT: "topic"]
Audience: [USER_PROMPT: "audience"]
Length: [USER_PROMPT: "word count"]
Tone: [USER_PROMPT: "tone"]
```

## File Locations

| File | Purpose |
|------|---------|
| `popup.html` | User interface |
| `popup.js` | Core logic |
| `popup.css` | Styling |
| `manifest.json` | Extension config |
| `index.ts` | Type definitions |

## Key Functions

| Function | Does |
|----------|------|
| `addPrompt()` | Save new template |
| `loadPrompts()` | Show all prompts |
| `showFormView()` | Create form inputs |
| `copyCompletedPrompt()` | Copy final text |
| `deletePrompt()` | Remove template |

## Storage

**Where:** Chrome local storage
**Format:** JSON array of prompt objects
**What:** `{id, template, createdAt}`
**When cleared:** Browser data clear, manual delete

## Keyboard

| Action | Key |
|--------|-----|
| Copy | N/A (button only) |
| Back | Button click |
| Delete | Button click |

## Tips

1. **Be specific** with placeholder labels
2. **Reuse templates** by clicking saved prompts
3. **Test** templates before saving
4. **No spaces** in prompt boundaries
5. **Special chars** OK in labels
6. **Multiple uses** - fill same label multiple times
7. **Local only** - data never leaves your browser

## Common Issues

| Problem | Solution |
|---------|----------|
| Extension won't load | Check you selected correct folder |
| Prompts disappear | Cleared browser data clears storage |
| Form won't appear | Check placeholder syntax |
| Copy fails | Try refreshing popup, check console |

## Placeholder Rules

- ✅ **Required:** Square brackets `[` `]`
- ✅ **Required:** Colon `:`
- ✅ **Required:** Quotes `"`
- ✅ **Required:** USER_PROMPT (all caps)
- ✅ **Optional:** Spaces around colon
- ❌ **Wrong:** Single quotes, wrong brackets, no colon

## View States

**List View (Start)**
```
[List of prompts]
[Input for new prompt]
[Add button]
```

**Form View (Click prompt)**
```
[← Back button]
[Form title]
[Input fields for each placeholder]
[Copy button]
```

## Data Flow

```
User Types → Stores → Displays → User Clicks 
   ↓
Extracts Placeholders → Creates Form → User Fills
   ↓
Replaces in Template → Copies to Clipboard → Done
```

## Architecture at a Glance

```
popup.html ← → popup.js ← → chrome.storage.local
     ↓
popup.css (styling)
```

## Security Notes

- ✅ HTML escaping enabled
- ✅ Regex injection safe
- ✅ No external requests
- ✅ Local storage only
- ✅ No special permissions

## Performance

- **Load time:** <100ms
- **Storage limit:** ~10MB (≈10,000 prompts)
- **UI response:** Instant
- **Memory usage:** Minimal

## Browser Support

✅ Chrome/Chromium only
✅ Requires Chrome 88+
❌ Firefox, Safari, Edge

## Next Steps

1. **Install** - Load into Chrome
2. **Try** - Use example prompts
3. **Create** - Make your own
4. **Share** - Export & send to others
5. **Explore** - Check documentation

## Documentation Links

- **Setup** → `SETUP_GUIDE.md`
- **Examples** → `EXAMPLES.md`
- **Technical** → `ARCHITECTURE.md`
- **Full Info** → `README.md` or `PROJECT_OVERVIEW.md`

## Manifest Info

```json
{
  "name": "Prompt Cache",
  "version": "1.0",
  "manifest_version": 3,
  "permissions": ["storage"]
}
```

## File Sizes

- popup.html: ~1KB
- popup.js: ~6KB
- popup.css: ~8KB
- manifest.json: <1KB
- **Total:** <20KB (very lightweight!)

## Regular Expressions Used

```javascript
// Find all placeholders
/\[USER_PROMPT:\s*"([^"]+)"\]/g

// Escape special characters
/[.*+?^${}()|[\]\\]/g
```

## Data Example

```javascript
{
  id: "1707158400000",
  template: "You are an expert [USER_PROMPT: \"language\"] programmer.",
  createdAt: "2/5/2026, 10:30:00 AM"
}
```

## Chrome Extension APIs Used

```javascript
chrome.storage.local.get()     // Read data
chrome.storage.local.set()     // Write data
navigator.clipboard.writeText() // Copy to clipboard
```

## CSS Classes

```css
.view              /* View container */
.view.active       /* Active view */
.prompt-list       /* List container */
.prompt-item       /* Individual prompt */
.prompt-content    /* Clickable area */
.form-group        /* Form field */
.btn               /* Button base */
.btn-primary       /* Main button */
.btn-delete        /* Delete button */
.btn-secondary     /* Back button */
```

## State Variables

```javascript
currentPromptId    // Which prompt is selected
currentTemplate    // The prompt template text
PLACEHOLDER_REGEX  // Pattern to find placeholders
```

## Feature Checklist

- ✅ Add prompts
- ✅ View all prompts
- ✅ Click to edit
- ✅ Form generation
- ✅ Copy to clipboard
- ✅ Delete prompts
- ✅ Persistent storage
- ✅ Mobile responsive
- ✅ Modern UI
- ✅ No dependencies

## Pro Tips

1. **Long templates?** Use multiple placeholder lines
2. **Same field?** Use placeholder more than once
3. **Organize?** Use descriptive labels
4. **Test first?** Try with sample text
5. **Keep clean?** Delete unused templates
6. **Share?** Export as JSON or copy-paste

---

**Need more details?** Check the full documentation files.
**Want examples?** See `EXAMPLES.md`.
**Technical questions?** Read `ARCHITECTURE.md`.
