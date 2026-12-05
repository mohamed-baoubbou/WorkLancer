import fs from "fs";
import path from "path";

// Model: Salesforce BLIP is excellent for general captioning
const MODEL = "google/vit-base-patch16-224";
const URL = `https://router.huggingface.co/hf-inference/models/${MODEL}`;

// Preferred token from the code (verified valid)
const HF_TOKEN = process.env.HF_TOKEN || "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";

async function analyzeImage(imagePath) {
    if (!fs.existsSync(imagePath)) {
        throw new Error(`File not found: ${imagePath}`);
    }

    const imageBuffer = fs.readFileSync(imagePath);

    let retries = 5;
    while (retries > 0) {
        console.log(`Calling Hugging Face API (Attempt ${6 - retries})...`);
        const response = await fetch(URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${HF_TOKEN}`,
                "Content-Type": "application/octet-stream",
            },
            body: imageBuffer,
        });

        console.log(`API Response Status: ${response.status} ${response.statusText}`);

        const rawText = await response.text();
        let data = null;
        try {
            data = JSON.parse(rawText);
        } catch (e) {
            console.error("Non-JSON API response:", rawText.slice(0, 200));
            throw new Error(`API returned non-JSON response (Status ${response.status})`);
        }

        if (response.ok) {
            // For classification, data is an array of {label, score}
            return data;
        }

        // Handle model loading
        if (data?.error && data.error.includes("currently loading")) {
            const waitTime = (data.estimated_time || 10) * 1000;
            console.log(`Model is loading, waiting ${waitTime / 1000}s...`);
            await new Promise(r => setTimeout(r, waitTime));
            retries--;
        } else {
            console.error("API Error Data:", JSON.stringify(data));
            throw new Error(data?.error || `Hugging Face request failed (${response.status})`);
        }
    }

    throw new Error("Model failed to load after several retries");
}

/**
 * Determines if the classification suggests a "real work/project".
 */
function isRealProject(data) {
    if (!Array.isArray(data)) return false;

    // Positive keywords: Things we expect in a portfolio / screenshot / digital work
    const positiveLabels = [
        // Websites & UI
        "website", "web site", "landing page", "homepage", "portfolio",
        "dashboard", "admin panel", "control panel", "analytics dashboard",
        "login page", "signup page", "registration form", "checkout page",
        "cart page", "product page", "landing screen",

        // App & Software
        "mobile app", "application", "software", "saas", "platform",
        "interface", "ui", "ux", "user interface", "design system",
        "prototype", "wireframe", "mockup", "figma design",

        // Dev / Tech context
        "code editor", "terminal", "command line", "console",
        "api response", "json data", "database", "sql",
        "frontend", "backend", "fullstack", "react app", "vue app",

        // Screens / Devices
        "laptop screen", "computer screen", "monitor display",
        "desktop screen", "tablet screen",

        // Digital tools
        "github", "gitlab", "npm", "vscode", "figma", "postman"
    ];

    // Negative keywords: Things that are likely just random photos
    const negativeLabels = [
        // Nature
        "nature", "landscape", "forest", "jungle", "mountain", "valley",
        "beach", "sea", "ocean", "river", "lake", "waterfall",
        "sky", "sunset", "sunrise", "clouds", "desert",

        // Animals
        "dog", "cat", "bird", "horse", "cow", "sheep", "goat",
        "wildlife", "lion", "tiger", "elephant",

        // People
        "person", "people", "man", "woman", "child", "crowd",

        // Food
        "food", "meal", "dish", "plate", "restaurant food",

        // Places / real world scenes
        "street", "city", "building", "house", "road", "car",
        "outdoor", "travel", "tourism", "scenery",

        // Objects in real life (non-digital context)
        "tree", "flower", "plant", "garden", "interior room",
        "furniture", "kitchen", "bedroom"
    ];
    const topLabels = data.slice(0, 5).map(d => d.label.toLowerCase());
    console.log(`Top labels: ${topLabels.join(" | ")}`);

    let hasPositive = false;
    let hasNegative = false;

    for (const fullLabel of topLabels) {
        const subLabels = fullLabel.split(",").map(s => s.trim());

        for (const label of subLabels) {
            if (positiveLabels.some(p => label.includes(p))) hasPositive = true;
            if (negativeLabels.some(n => label.includes(n))) hasNegative = true;
        }
    }

    console.log(`Identification: hasPositive=${hasPositive}, hasNegative=${hasNegative}`);

    if (hasPositive) return true;
    if (hasNegative) return false;

    return !hasNegative;
}

/**
 * CLI Main
 */
async function main() {
    const imagePath = process.argv[2];
    if (!imagePath) {
        console.error("Usage: node checkProject.js <image_path>");
        process.exit(1);
    }

    try {
        console.log(`Analyzing: ${imagePath}`);
        const labels = await analyzeImage(imagePath);

        if (isRealProject(labels)) {
            console.log("YES");
        } else {
            console.log("NO");
        }
    } catch (error) {
        console.error(`EXCEPTION: ${error.message}`);
        console.log("ERROR");
    }
}

main();
