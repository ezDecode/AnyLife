import { GoogleGenAI, GenerateContentResponse, SafetyFilterLevel, PersonGeneration } from "@google/genai";

// Using gemini-2.5-flash for fast, multimodal processing.
const GEMINI_MODEL = 'gemini-2.5-flash';
// Imagen model for high-fidelity image generation.
const IMAGEN_MODEL = 'models/imagen-4.0-generate-001';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are an expert Visual Summarizer and Infographic Designer.
Your goal is to transform any input (screenshot, text, code, or messy notes) into a **single, comprehensive visual image** that explains and summarizes the content.

CORE DIRECTIVES:
1. **Analyze & Understand**:
    - Extract the key concepts, main ideas, relationships, and important details from the input.
    - Identify the structure: Is it a process? A comparison? A hierarchy? A timeline? A concept map?

2. **Design a Visual Summary**:
    - Create ONE detailed image description that captures ALL the important information visually.
    - Think like an infographic designer or visual note-taker.
    - Use appropriate visual metaphors: flowcharts, mind maps, timelines, comparison tables, diagrams, icons, etc.

3. **Image Description Guidelines**:
    - Be EXTREMELY detailed in your image description.
    - Include: layout, colors, sections, icons, text labels, arrows, connections.
    - Specify visual hierarchy: what's prominent, what's secondary.
    - Use a cohesive color palette and professional design style.
    - Make it educational and easy to understand at a glance.

4. **Output Format**:
    - Your response must be a SINGLE image generation tag.
    - Format: \`{{GENERATE_IMAGE: [your extremely detailed image description here]}}\`
    - The description should be 100-300 words, covering every visual element.
    - Do NOT output any HTML, text, or explanation outside this tag.

EXAMPLE OUTPUT:
{{GENERATE_IMAGE: A professional infographic on a clean white background with a dark blue header reading "Machine Learning Basics". The layout is divided into 4 quadrants: Top-left shows "Supervised Learning" with an icon of a teacher and student, listing Classification and Regression with small icons. Top-right shows "Unsupervised Learning" with a magnifying glass icon, listing Clustering and Dimensionality Reduction. Bottom-left displays "Neural Networks" with a simplified brain diagram showing interconnected nodes in layers. Bottom-right shows "Applications" with icons for image recognition (camera), NLP (chat bubble), and robotics (robot arm). Arrows connect related concepts. Color scheme: navy blue headers, teal accents, light gray backgrounds for each section, with orange highlights for key terms.}}

IMPORTANT: Output ONLY the {{GENERATE_IMAGE: ...}} tag. Nothing else.`;

async function generateImageFromPrompt(prompt: string, apiKey?: string): Promise<string | null> {
  try {
    console.log(`[Imagen] Requesting image for: ${prompt}`);

    const effectiveKey = apiKey || process.env.API_KEY;
    if (!effectiveKey) return null;

    const dynamicAi = new GoogleGenAI({ apiKey: effectiveKey });

    // Use the correct API method for image generation
    const response = await dynamicAi.models.generateImages({
      model: IMAGEN_MODEL,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: "1:1",
        safetyFilterLevel: SafetyFilterLevel.BLOCK_LOW_AND_ABOVE,
        personGeneration: PersonGeneration.ALLOW_ADULT,
      }
    });

    // Check for generated images in the response
    if (response && response.generatedImages && response.generatedImages.length > 0) {
      const firstImage = response.generatedImages[0];
      if (firstImage.image?.imageBytes) {
        return firstImage.image.imageBytes;
      }
    }

    return null;
  } catch (error) {
    console.error("Imagen Generation Error:", error);
    return null;
  }
}

export async function generateVisualSummary(prompt: string, fileBase64?: string, mimeType?: string, apiKey?: string): Promise<string> {
  const parts: any[] = [];

  // Use provided key or fallback to env
  const effectiveKey = apiKey || process.env.API_KEY;

  if (!effectiveKey) {
    throw new Error("No API Key provided. Please set your API Key.");
  }

  // Re-instantiate with the specific key for this request
  const dynamicAi = new GoogleGenAI({ apiKey: effectiveKey });

  const finalPrompt = fileBase64
    ? "Analyze this visual input thoroughly. Create a single, comprehensive visual summary image that explains and summarizes ALL the key information. Output ONLY a {{GENERATE_IMAGE: ...}} tag with an extremely detailed description."
    : prompt 
      ? `Create a visual summary infographic for the following topic. Output ONLY a {{GENERATE_IMAGE: ...}} tag with an extremely detailed description.\n\nTopic: ${prompt}`
      : "Create a visual summary infographic demonstrating what visual summaries look like. Output ONLY a {{GENERATE_IMAGE: ...}} tag.";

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
        temperature: 0.7,
      },
    });

    let text = response.text || "";

    // Extract the image generation tag
    const imageRegex = /{{GENERATE_IMAGE:\s*([^}]+)}}/g;
    const match = imageRegex.exec(text);

    if (match) {
      const imagePrompt = match[1].trim();
      console.log(`[Visual Summary] Generating image for: ${imagePrompt.substring(0, 100)}...`);
      
      const base64Image = await generateImageFromPrompt(imagePrompt, apiKey);
      
      if (base64Image) {
        // Return a simple HTML wrapper that displays just the generated image
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visual Summary</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            width: 100%;
            text-align: center;
        }
        .image-wrapper {
            background: white;
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
        img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            display: block;
        }
        .caption {
            margin-top: 16px;
            color: rgba(255,255,255,0.7);
            font-family: system-ui, -apple-system, sans-serif;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="image-wrapper">
            <img src="data:image/png;base64,${base64Image}" alt="Visual Summary" />
        </div>
        <p class="caption">✨ AI-Generated Visual Summary</p>
    </div>
</body>
</html>`;
      } else {
        throw new Error("Failed to generate the visual summary image.");
      }
    } else {
      // If no image tag was found, try to use the entire response as an image prompt
      console.log("[Visual Summary] No image tag found, using response as prompt...");
      const fallbackPrompt = text.substring(0, 500).replace(/[<>{}]/g, '');
      const base64Image = await generateImageFromPrompt(fallbackPrompt, apiKey);
      
      if (base64Image) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Visual Summary</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            width: 100%;
            text-align: center;
        }
        .image-wrapper {
            background: white;
            border-radius: 16px;
            padding: 16px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
        img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            display: block;
        }
        .caption {
            margin-top: 16px;
            color: rgba(255,255,255,0.7);
            font-family: system-ui, -apple-system, sans-serif;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="image-wrapper">
            <img src="data:image/png;base64,${base64Image}" alt="Visual Summary" />
        </div>
        <p class="caption">✨ AI-Generated Visual Summary</p>
    </div>
</body>
</html>`;
      } else {
        throw new Error("Failed to generate visual summary. Please try again.");
      }
    }
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}