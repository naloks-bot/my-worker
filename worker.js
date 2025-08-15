export default {
  async fetch(request, env) {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return handleOptions(request);
    }

    // Serve static files for GET requests to root
    if (request.method === 'GET' && (request.url.endsWith('/') || request.url.endsWith('/index.html'))) {
      return new Response(htmlContent, {
        headers: {
          'Content-Type': 'text/html;charset=UTF-8',
        },
      });
    }

    // Serve CSS
    if (request.method === 'GET' && request.url.endsWith('/styles.css')) {
      return new Response(cssContent, {
        headers: {
          'Content-Type': 'text/css;charset=UTF-8',
        },
      });
    }

    // Serve JS
    if (request.method === 'GET' && request.url.endsWith('/script.js')) {
      return new Response(jsContent, {
        headers: {
          'Content-Type': 'application/javascript;charset=UTF-8',
        },
      });
    }

    // Handle image generation API
    if (request.method === 'POST' && request.url.endsWith('/api/generate-image')) {
      return handleImageGeneration(request, env);
    }

    // For all other requests, return a 404
    return new Response('Not Found', { status: 404 });
  }
};

// Handle CORS headers
function handleOptions(request) {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

// Handle image generation
async function handleImageGeneration(request, env) {
  try {
    // Check if AI binding is available
    if (!env.AI) {
      return new Response(JSON.stringify({ 
        error: 'AI binding not available. Make sure you have properly configured your Cloudflare Worker with AI bindings.' 
      }), {
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Parse the JSON body
    const { prompt, steps, aspectRatio } = await request.json();

    // Validate inputs
    if (!prompt || typeof prompt !== 'string') {
      return new Response(JSON.stringify({ error: 'Prompt is required and must be a string' }), {
        status: 400,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Validate steps (1-20)
    const stepsNum = parseInt(steps);
    if (isNaN(stepsNum) || stepsNum < 1 || stepsNum > 20) {
      return new Response(JSON.stringify({ error: 'Steps must be a number between 1 and 20' }), {
        status: 400,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Validate aspect ratio
    const validAspectRatios = ['1:1', '16:9', '9:16', '4:3', '3:2'];
    if (!validAspectRatios.includes(aspectRatio)) {
      return new Response(JSON.stringify({ error: 'Invalid aspect ratio' }), {
        status: 400,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Convert aspect ratio to dimensions
    let width, height;
    switch (aspectRatio) {
      case '1:1':
        width = 512;
        height = 512;
        break;
      case '16:9':
        width = 768;
        height = 432;
        break;
      case '9:16':
        width = 432;
        height = 768;
        break;
      case '4:3':
        width = 640;
        height = 480;
        break;
      case '3:2':
        width = 672;
        height = 448;
        break;
      default:
        width = 512;
        height = 512;
    }

    // Call the AI model
    const inputs = {
      prompt: prompt,
      num_steps: stepsNum,
      width: width,
      height: height
    };

    const response = await env.AI.run(
      '@cf/black-forest-labs/flux-1-schnell',
      inputs
    );

    // Return the image as a response
    return new Response(response, {
      headers: {
        'Content-Type': 'image/png',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
}

// Simple HTML content for serving the main page
const htmlContent = \`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Text to Image Generator</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="container">
        <h1>Text to Image Generator</h1>
        <p>Powered by Cloudflare Workers and Flux AI Model</p>
        
        <form id="imageForm">
            <div class="form-group">
                <label for="prompt">Image Prompt:</label>
                <textarea id="prompt" name="prompt" required placeholder="Describe the image you want to generate..."></textarea>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="steps">Steps:</label>
                    <input type="number" id="steps" name="steps" min="1" max="20" value="8" required>
                </div>
                
                <div class="form-group">
                    <label for="aspectRatio">Aspect Ratio:</label>
                    <select id="aspectRatio" name="aspectRatio" required>
                        <option value="1:1">Square (1:1)</option>
                        <option value="16:9">Landscape (16:9)</option>
                        <option value="9:16">Portrait (9:16)</option>
                        <option value="4:3">Standard (4:3)</option>
                        <option value="3:2">Photo (3:2)</option>
                    </select>
                </div>
            </div>
            
            <button type="submit" id="generateBtn">Generate Image</button>
        </form>
        
        <div id="loading" class="hidden">
            <p>Generating your image... This may take a few seconds.</p>
            <div class="spinner"></div>
        </div>
        
        <div id="result" class="hidden">
            <h2>Your Generated Image</h2>
            <img id="generatedImage" alt="Generated image">
            <button id="downloadBtn">Download Image</button>
        </div>
        
        <div id="error" class="hidden">
            <p class="error-message"></p>
        </div>
    </div>
    
    <script src="script.js"></script>
</body>
</html>\`;

// CSS content
const cssContent = \`* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #333;
    line-height: 1.6;
    min-height: 100vh;
    padding: 20px;
}

.container {
    max-width: 800px;
    margin: 0 auto;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 15px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    padding: 30px;
    backdrop-filter: blur(10px);
}

h1 {
    text-align: center;
    color: #4a5568;
    margin-bottom: 10px;
    font-size: 2.5rem;
}

h1, h2 {
    font-weight: 700;
}

p {
    text-align: center;
    color: #718096;
    margin-bottom: 30px;
}

form {
    margin-bottom: 30px;
}

.form-group {
    margin-bottom: 20px;
}

.form-row {
    display: flex;
    gap: 20px;
}

.form-row .form-group {
    flex: 1;
    margin-bottom: 0;
}

label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
    color: #4a5568;
}

textarea,
input,
select {
    width: 100%;
    padding: 12px;
    border: 2px solid #e2e8f0;
    border-radius: 8px;
    font-size: 16px;
    transition: border-color 0.3s;
}

textarea {
    min-height: 120px;
    resize: vertical;
}

textarea:focus,
input:focus,
select:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

button {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 15px 30px;
    font-size: 18px;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 600;
    width: 100%;
    transition: transform 0.2s, box-shadow 0.2s;
}

button:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

button:active {
    transform: translateY(0);
}

button:disabled {
    background: #a0aec0;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
}

#loading {
    text-align: center;
    padding: 20px;
}

.spinner {
    border: 4px solid rgba(0, 0, 0, 0.1);
    border-left-color: #667eea;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin: 20px auto;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

#result {
    text-align: center;
}

#result h2 {
    margin-bottom: 20px;
    color: #4a5568;
}

#generatedImage {
    max-width: 100%;
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
    display: block;
}

#error {
    background: #fed7d7;
    color: #c53030;
    padding: 15px;
    border-radius: 8px;
    text-align: center;
    margin-bottom: 20px;
}

.hidden {
    display: none;
}

@media (max-width: 768px) {
    .container {
        padding: 20px;
    }
    
    .form-row {
        flex-direction: column;
        gap: 0;
    }
    
    h1 {
        font-size: 2rem;
    }
}\`;

// JavaScript content
const jsContent = \`document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('imageForm');
    const loadingDiv = document.getElementById('loading');
    const resultDiv = document.getElementById('result');
    const errorDiv = document.getElementById('error');
    const generatedImage = document.getElementById('generatedImage');
    const downloadBtn = document.getElementById('downloadBtn');
    const generateBtn = document.getElementById('generateBtn');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Hide previous results and errors
        resultDiv.classList.add('hidden');
        errorDiv.classList.add('hidden');
        
        // Show loading
        loadingDiv.classList.remove('hidden');
        generateBtn.disabled = true;
        
        // Get form values
        const prompt = document.getElementById('prompt').value;
        const steps = document.getElementById('steps').value;
        const aspectRatio = document.getElementById('aspectRatio').value;
        
        try {
            // Send request to our Cloudflare Worker
            const response = await fetch('/api/generate-image', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: prompt,
                    steps: parseInt(steps),
                    aspectRatio: aspectRatio
                })
            });
            
            if (!response.ok) {
                throw new Error(\`Failed to generate image: \${response.status} \${response.statusText}\`);
            }
            
            // Get the image blob
            const imageBlob = await response.blob();
            
            // Create object URL for the image
            const imageUrl = URL.createObjectURL(imageBlob);
            
            // Display the image
            generatedImage.src = imageUrl;
            resultDiv.classList.remove('hidden');
        } catch (error) {
            // Display error
            document.querySelector('.error-message').textContent = error.message;
            errorDiv.classList.remove('hidden');
        } finally {
            // Hide loading and re-enable button
            loadingDiv.classList.add('hidden');
            generateBtn.disabled = false;
        }
    });
    
    // Download button functionality
    downloadBtn.addEventListener('click', function() {
        const link = document.createElement('a');
        link.href = generatedImage.src;
        link.download = 'generated-image.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
});\`;