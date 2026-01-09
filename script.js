document.addEventListener('DOMContentLoaded', () => {
    const gallery = document.getElementById('gallery');
    const randomBtn = document.getElementById('random-btn');
    const toast = document.getElementById('toast');
    
    const TOTAL_IMAGES = 50;
    const GITHUB_REPO_URL = window.location.href.replace(/\/$/, ""); // Rough estimate for current base
    // Better strategy for GitHub Pages: construct the raw URL or relative URL.
    // Since this is for PRs, we usually want the Markdown to point to the hosted image.
    // If hosted on GitHub Pages: https://<user>.github.io/<repo>/images/tun_lgtm_XX.png
    
    // We will use relative URLs for the Markdown for now, or try to construct absolute if possible.
    // Actually, for PRs across repos, an absolute URL is required.
    // We can try to detect the current URL.
    
    const getBaseUrl = () => {
        const url = window.location.href;
        return url.endsWith('/') ? url : url + '/';
    };

    const baseUrl = getBaseUrl();

    // Generate Image List
    const images = [];
    for (let i = 1; i <= TOTAL_IMAGES; i++) {
        const num = i.toString().padStart(2, '0');
        images.push(`tun_lgtm_${num}.webp`);
    }

    // Helper: Copy to Clipboard
    const copyToClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            showToast();
        } catch (err) {
            console.error('Failed to copy: ', err);
            // Fallback for non-secure contexts if needed, but usually not an issue on standard web
            fallbackCopy(text);
        }
    };

    const fallbackCopy = (text) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            showToast();
        } catch (err) {
            console.error('Fallback copy failed', err);
        }
        document.body.removeChild(textArea);
    };

    // Helper: Show Toast
    let toastTimeout;
    const showToast = () => {
        toast.classList.remove('hidden');
        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    };

    // Helper: Generate Markdown
    const getMarkdown = (filename) => {
        const fullUrl = `${baseUrl}images/${filename}`;
        return `![LGTM](${fullUrl})`;
    };

    // Render Gallery
    images.forEach(filename => {
        const card = document.createElement('div');
        card.className = 'card';
        
        const imgPath = `images/${filename}`;
        
        card.innerHTML = `
            <div class="card-image-wrapper">
                <img src="${imgPath}" alt="LGTM ${filename}" class="card-img" loading="lazy">
            </div>
            <div class="card-actions">
                <button class="copy-btn">Copy Markdown</button>
            </div>
        `;

        // Click on button
        const btn = card.querySelector('.copy-btn');
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyToClipboard(getMarkdown(filename));
        });

        // Click on card (optional, maybe distinct from button?) 
        // Let's make the whole card trigger copy for ease of use
        card.addEventListener('click', () => {
            copyToClipboard(getMarkdown(filename));
        });

        gallery.appendChild(card);
    });

    // Random Button Logic
    randomBtn.addEventListener('click', () => {
        const randomIndex = Math.floor(Math.random() * images.length);
        const randomImage = images[randomIndex];
        copyToClipboard(getMarkdown(randomImage));
    });

    // Check if images load correctly (basic validation)
    // If we want to hide broken images (e.g. if count is wrong)
    // We could add an onerror handler to the images.
    const imgs = document.querySelectorAll('img');
    imgs.forEach(img => {
        img.onerror = function() {
            this.closest('.card').style.display = 'none';
        };
    });
});
