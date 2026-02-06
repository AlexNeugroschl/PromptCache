# Prompt Cache Extension

## Overview
Prompt Cache is a Chrome extension that allows you to store reusable prompt templates with dynamic placeholders. When you need a prompt, you click on it, fill in the specific details, and copy the completed prompt to use with AI tools.

## Key Features
- **Store Prompt Templates**: Save your favorite AI prompt templates for reuse
- **Dynamic Placeholders**: Use `[USER_PROMPT: "label"]` syntax to mark fields that need user input
- **Auto-Generated Forms**: Automatically creates input fields based on your placeholders
- **Copy to Clipboard**: One-click copy of the completed prompt with all details filled in
- **Local Storage**: All prompts are stored securely in Chrome's local storage
- **Beautiful UI**: Modern, responsive interface with gradient design

## How to Use

### 1. Add a Prompt
- Open the Prompt Cache popup (click the extension icon)
- In the textarea, enter your prompt template
- Use `[USER_PROMPT: "Field Label"]` to mark placeholders
- Click "Add Prompt" to save

**Example:**
```
You are an expert [USER_PROMPT: "Programming language"] debugger. 
Take the following stacktrace and tell me how to fix it. 

Stacktrace:
[USER_PROMPT: "Stacktrace"]
```

### 2. Use a Prompt
- Click on any saved prompt from the list
- A form will appear with input fields for each placeholder
- Fill in the required information
- Click "Copy Completed Prompt"
- The completed prompt is now copied to your clipboard and ready to paste into an AI chat

### 3. Manage Prompts
- Hover over a prompt to see options
- Click "Delete" to remove a prompt
- Go back to the list at any time by clicking the back arrow

## Project Architecture

### Core Components

**popup.html**
- Main UI with two views: list view and form view
- List view: Shows all saved prompts and input area
- Form view: Shows a form to fill in placeholders for selected prompt

**popup.js**
- Manages all application logic:
  - `addPrompt()`: Saves new prompt templates to storage
  - `loadPrompts()`: Retrieves and displays all stored prompts
  - `showFormView()`: Extracts placeholders and generates form fields
  - `copyCompletedPrompt()`: Replaces placeholders with user input and copies to clipboard
  - `deletePrompt()`: Removes a prompt from storage

**popup.css**
- Modern styling with gradient background
- Responsive design that works on different screen sizes
- Two-view layout with smooth transitions

**manifest.json**
- Defines the extension metadata and permissions
- Specifies popup HTML and icons
- Requires only "storage" permission for Chrome's local storage API

**types/index.ts**
- TypeScript interfaces for type safety:
  - `PromptTemplate`: Represents a saved prompt
  - `FormInputs`: Maps placeholder labels to user input values
  - `CompletedPrompt`: Represents a completed prompt with all inputs

### Data Storage
Prompts are stored in Chrome's `chrome.storage.local` API:
```javascript
{
  prompts: [
    {
      id: "1234567890",
      template: "You are an expert [USER_PROMPT: \"...\"]. Take this: [USER_PROMPT: \"...\"]",
      createdAt: "2/5/2026, 10:30:00 AM"
    }
  ]
}
```

### Placeholder Detection
The extension uses regex pattern matching to find placeholders:
```javascript
const PLACEHOLDER_REGEX = /\[USER_PROMPT:\s*"([^"]+)"\]/g;
```

This extracts all placeholder labels from the template and creates corresponding input fields.

## Installation

1. **Download/Clone the Project**
   ```bash
   git clone <repository-url>
   cd prompt-cache-extension
   ```

2. **Open Chrome Extensions Page**
   - Go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

3. **Load the Extension**
   - Click "Load unpacked"
   - Select the `prompt-cache-extension` folder
   - The extension should now appear in your Chrome toolbar

## Technical Details

### Supported Syntax
```
[USER_PROMPT: "Field Label"]
```
- The quotes are required
- The label can contain spaces and special characters
- Multiple placeholders with the same label will be filled with the same value

### Browser Compatibility
- Chrome/Chromium-based browsers only
- Requires Chrome 88+

### Security
- All data stored locally in your browser
- No data sent to external servers
- No external dependencies loaded from the internet

## File Structure
```
prompt-cache-extension/
├── src/
│   ├── popup/
│   │   ├── popup.html      (Main UI)
│   │   ├── popup.js        (Application logic)
│   │   └── popup.css       (Styling)
│   ├── background/
│   │   └── background.js   (Unused - for future expansion)
│   ├── content/
│   │   └── content.js      (Unused - for future expansion)
│   └── types/
│       └── index.ts        (TypeScript definitions)
├── public/
│   └── icons/              (Extension icons)
├── manifest.json           (Extension configuration)
├── package.json            (Project metadata)
├── tsconfig.json           (TypeScript config)
└── README.md              (This file)
```

## Future Enhancements
- Prompt templates library/marketplace
- Categories and tags for organizing prompts
- Search and filtering functionality
- Export/import prompts
- Context menu integration (use directly from any webpage)
- Keyboard shortcuts
- Prompt sharing between devices

## Troubleshooting

**Prompts not saving?**
- Check that you have storage permission enabled in extension settings

**Form not showing?**
- Ensure your placeholders follow the exact syntax: `[USER_PROMPT: "label"]`

**Copy not working?**
- Try refreshing the popup and trying again
- Check browser console for errors

## License
Feel free to use and modify this extension as needed.

1. Click on the extension icon in the Chrome toolbar to open the popup.
2. Enter your prompt in the input field and click "Add prompt" to store it.
3. Select a prompt to fill in the required information.
4. Click "Copy" to copy the completed prompt to your clipboard.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.