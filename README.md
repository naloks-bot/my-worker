# Text to Image Generator with Cloudflare Workers

This project demonstrates how to create a text-to-image generator using Cloudflare Workers and the `@cf/black-forest-labs/flux-1-schnell` model.

## Features

- Generate images from text prompts
- Adjustable steps (1-20) for image generation quality
- Multiple aspect ratios (1:1, 16:9, 9:16, 4:3, 3:2)
- Responsive and modern UI
- Download generated images

## Prerequisites

- A Cloudflare account with Workers AI enabled
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed
- Node.js (version 16 or higher)

## Setup

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Troubleshooting Wrangler Login

If you're having issues with `wrangler login`, try these solutions:

### Solution 1: Update Wrangler
First, make sure you have the latest version of Wrangler:
```bash
npm install -g wrangler@latest
```

### Solution 2: Use API Token Instead of Login
1. Go to your [Cloudflare dashboard](https://dash.cloudflare.com/)
2. Navigate to My Profile > API Tokens
3. Create a token with the following permissions:
   - Permissions:
     - Account > Workers AI > Read
     - Account > Workers R2 Storage > Read/Write
     - Account > Workers Scripts > Read/Write
     - Account > Workers Tail > Read
     - Account > Workers KV Storage > Read/Write
     - User > User Details > Read
   - Resources:
     - Include > All accounts
     - Include > All zones

4. Set the API token as an environment variable:
   ```bash
   # Windows CMD
   set CLOUDFLARE_API_TOKEN=your-api-token-here
   
   # Windows PowerShell
   $env:CLOUDFLARE_API_TOKEN="your-api-token-here"
   
   # Mac/Linux
   export CLOUDFLARE_API_TOKEN=your-api-token-here
   ```

### Solution 3: Manual Configuration
Create a `.dev.vars` file in your project root with your Cloudflare credentials:
```env
CLOUDFLARE_ACCOUNT_ID=your-account-id-here
CLOUDFLARE_API_TOKEN=your-api-token-here
```

You can find your Account ID in the Cloudflare dashboard:
1. Log in to the Cloudflare dashboard
2. Select your account
3. Find the Account ID at the bottom of the sidebar

## Deployment

After resolving login issues, deploy the worker:
```bash
npm run deploy
# or
wrangler deploy
```

## Development

To test locally:
```bash
npm run dev
# or
wrangler dev
```

## How It Works

1. The frontend is a simple HTML form that collects:
   - Image prompt (text description)
   - Steps (1-20, affects quality)
   - Aspect ratio (1:1, 16:9, etc.)

2. When the form is submitted, the frontend sends a POST request to `/api/generate-image` with the form data.

3. The Cloudflare Worker:
   - Validates the input data
   - Calls the `@cf/black-forest-labs/flux-1-schnell` model through the AI binding
   - Returns the generated image as a PNG

4. The frontend displays the generated image and provides a download button.

## Customization

You can modify the following files to customize the application:

- `index.html`: Main page structure
- `styles.css`: Styling and layout
- `script.js`: Frontend JavaScript functionality
- `worker.js`: Cloudflare Worker logic

## Notes

- The `@cf/black-forest-labs/flux-1-schnell` model is currently in beta and requires access to Cloudflare's AI Workers.
- Image generation may take a few seconds depending on the complexity of the prompt and number of steps.
- The free tier of Cloudflare Workers has limits on CPU time which may affect very long image generation tasks.

## Common Issues and Solutions

### 1. "Error: not authorized" when deploying
Make sure your API token has the correct permissions and that Workers AI is enabled on your account.

### 2. "Module not found" errors
Ensure all dependencies are installed:
```bash
npm install
```

### 3. "Invalid JSON" response from API
Check that your prompt is not empty and that steps is a number between 1-20.

### 4. Image generation fails
The `@cf/black-forest-labs/flux-1-schnell` model may be temporarily unavailable. Try again later or check Cloudflare's service status.

For more information, refer to the [Cloudflare Workers documentation](https://developers.cloudflare.com/workers/) and [Cloudflare AI documentation](https://developers.cloudflare.com/workers-ai/).