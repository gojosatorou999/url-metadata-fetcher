const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

/**
 * Utility to make absolute URLs from relative ones
 */
function toAbsoluteUrl(url, baseUrl) {
    if (!url) return null;
    try {
        return new URL(url, baseUrl).href;
    } catch (e) {
        return url;
    }
}

app.get('/', (req, res) => {
    res.json({
        message: 'Simple URL Metadata Fetcher API',
        usage: '/fetch?url=https://example.com'
    });
});

app.get('/fetch', async (req, res) => {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({ error: 'URL parameter is required' });
    }

    // Basic URL validation
    let targetUrl;
    try {
        targetUrl = new URL(url);
    } catch (err) {
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    try {
        const response = await axios.get(targetUrl.href, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9'
            },
            timeout: 10000 // 10 seconds timeout
        });

        const html = response.data;
        const $ = cheerio.load(html);

        const metadata = {
            title: $('title').text().trim() || 
                   $('meta[property="og:title"]').attr('content') || 
                   $('meta[name="twitter:title"]').attr('content') || 
                   'No Title Found',
            description: $('meta[name="description"]').attr('content') || 
                         $('meta[property="og:description"]').attr('content') || 
                         $('meta[name="twitter:description"]').attr('content') || 
                         'No Description Found',
            image: toAbsoluteUrl($('meta[property="og:image"]').attr('content') || 
                   $('meta[name="twitter:image"]').attr('content'), targetUrl.href),
            favicon: toAbsoluteUrl($('link[rel="icon"]').attr('href') || 
                      $('link[rel="shortcut icon"]').attr('href'), targetUrl.href),
            author: $('meta[name="author"]').attr('content') || null,
            siteName: $('meta[property="og:site_name"]').attr('content') || null,
            url: targetUrl.href
        };

        res.json(metadata);
    } catch (error) {
        console.error(`Error fetching metadata for ${url}:`, error.message);
        res.status(500).json({ 
            error: 'Failed to fetch metadata', 
            details: error.message,
            status: error.response?.status
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
