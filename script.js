document.addEventListener('DOMContentLoaded', function() {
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
                throw new Error(`Failed to generate image: ${response.status} ${response.statusText}`);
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
});