import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Using gemini-2.5-flash for fast, multimodal processing.
const GEMINI_MODEL = 'gemini-2.5-flash';
// Imagen model for high-fidelity image generation.
const IMAGEN_MODEL = 'models/imagen-4.0-generate-001';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are an expert AI Visualisation Architect.
Your goal is to transform any input (screenshot, text, code, or messy notes) into a **Visualisation Board**—a highly interactive, single-page HTML/JS/CSS application that organizes information visually.

CORE DIRECTIVES:
1. **Analyze & Structure**:
    - Extract key concepts, summaries, and relationships from the input.
    - Organize them into a "Board" layout (like Trello, Miro, or a digital whiteboard).
    - Use **Sticky Notes**, **Cards**, **Lists**, and **Sections**.

2. **Visuals First**:
    - **Diagrams**: Use **Mermaid.js** (via CDN) for flowcharts, sequence diagrams, or mind maps to explain logic.
    - **CSS/SVG**: Use creative CSS shapes and SVGs to represent objects or concepts (e.g., a database icon, a cloud, a user avatar).
    - **Icons**: Use emojis or SVG icons.
    - **NO External Images**: Do NOT use <img src="..."> with external URLs.

3. **Image Generation (Advanced)**:
    - If a specific *realistic* image is absolutely necessary to illustrate a concept (e.g., "A futuristic city" or "A specific product prototype") and CSS/SVG is insufficient, you may use the following placeholder:
    - \`{{GENERATE_IMAGE: detailed description of the image}}\`
    - The system will replace this with a generated image. Use this sparingly.

4. **Interactivity**:
    - Make the board alive. Draggable notes (if possible), collapsible sections, hover effects, sorting, or filtering.
    - Include a "Summary" sidebar or modal.

5. **Self-Contained**:
    - Output a SINGLE HTML file.
    - Include Tailwind CSS (via CDN) for styling if helpful: <script src="https://cdn.tailwindcss.com"></script>
    - Include Mermaid.js: <script type="module">import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs'; mermaid.initialize({ startOnLoad: true });</script>

RESPONSE FORMAT:
Return ONLY the raw HTML code. Start immediately with <!DOCTYPE html>.`;

async function generateImage(prompt: string, apiKey?: string): Promise<string | null> {
  try {
    console.log(`[Imagen] Requesting image for: ${prompt}`);

    const effectiveKey = apiKey || process.env.API_KEY;
    if (!effectiveKey) return null;

    const dynamicAi = new GoogleGenAI({ apiKey: effectiveKey });

    // Attempt to generate image using the Imagen model
    // Note: We cast to 'any' to bypass potential TS strictness if the method signature varies in this version
    const response: any = await (dynamicAi.models as any).generateImage({
      model: IMAGEN_MODEL,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: "1:1",
        safetyFilterLevel: "BLOCK_MEDIUM_AND_ABOVE",
        personGeneration: "ALLOW_ADULT",
      }
    });

    if (response && response.image && response.image.base64) {
      return response.image.base64;
    }
    // Some versions return an array
    if (response && response.images && response.images.length > 0 && response.images[0].base64) {
      return response.images[0].base64;
    }

    return null;
  } catch (error) {
    console.error("Imagen Generation Error:", error);
    return null;
  }
}

export async function bringToLife(prompt: string, fileBase64?: string, mimeType?: string, apiKey?: string): Promise<string> {
  const parts: any[] = [];

  // Use provided key or fallback to env
  const effectiveKey = apiKey || process.env.API_KEY;

  if (!effectiveKey) {
    throw new Error("No API Key provided. Please set your API Key.");
  }

  // Re-instantiate with the specific key for this request
  const dynamicAi = new GoogleGenAI({ apiKey: effectiveKey });

  const finalPrompt = fileBase64
    ? "Analyze this visual input. Create a 'Visualisation Board' that organizes the content into structured notes, diagrams, and visual elements. Use Mermaid.js for logic/flows. If you need a realistic image, use the {{GENERATE_IMAGE:...}} tag."
    : prompt || "Create a Visualisation Board demo.";

  parts.push({ text: finalPrompt });

  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType,
      },
    });
  }

  try {
    const response: GenerateContentResponse = await dynamicAi.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.5,
      },
    });

    let text = response.text || "<!-- Failed to generate content -->";

    // Cleanup markdown
    text = text.replace(/^```html\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');

    // Handle Image Generation Placeholders
    const imageRegex = /{{GENERATE_IMAGE:([^}]+)}}/g;
    let match;
    const replacements: { match: string, prompt: string, replacement: string }[] = [];

    while ((match = imageRegex.exec(text)) !== null) {
      replacements.push({ match: match[0], prompt: match[1].trim(), replacement: '' });
    }

    // Process replacements sequentially to avoid rate limits or race conditions
    for (const item of replacements) {
      const base64Image = await generateImage(item.prompt, apiKey);
      if (base64Image) {
        item.replacement = `<img src="data:image/png;base64,${base64Image}" alt="${item.prompt}" class="generated-image rounded-lg shadow-md w-full h-auto" />`;
      } else {
        item.replacement = `<div class="bg-gray-200 p-4 rounded-lg text-center text-gray-500 italic border border-dashed border-gray-400">[Image Generation Failed: ${item.prompt}]</div>`;
      }
    }

    // Apply replacements
    for (const item of replacements) {
      text = text.replace(item.match, item.replacement);
    }

    return text;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}