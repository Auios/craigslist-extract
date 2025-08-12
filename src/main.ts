import { ensureDir } from "https://deno.land/std/fs/mod.ts";

const OUTPUT_BASE = "output";

async function downloadImage(url: string, filepath: string) {
  try {
    const response = await fetch(url);
    const imageData = await response.arrayBuffer();
    await Deno.writeFile(filepath, new Uint8Array(imageData));
  } catch (error) {
    console.error(`Error downloading image ${url}:`, error);
  }
}

async function clearDirectory(dirPath: string) {
  try {
    // Check if directory exists
    try {
      await Deno.stat(dirPath);
    } catch {
      return; // Directory doesn't exist, nothing to clear
    }

    // Remove all files in directory
    for await (const entry of Deno.readDir(dirPath)) {
      const filePath = `${dirPath}/${entry.name}`;
      await Deno.remove(filePath, { recursive: true });
    }
    console.log(`Cleared existing directory: ${dirPath}`);
  } catch (error) {
    console.error(`Error clearing directory ${dirPath}:`, error);
  }
}

async function main() {
  const url = Deno.args[0];
  if (!url) {
    console.error("Please provide a URL as an argument");
    Deno.exit(1);
  }

  try {
    const response = await fetch(url);
    const html = await response.text();
    console.log(html);

    // Extract title
    const titleMatch = html.match(/<span id="titletextonly">([^<]+)<\/span>/);
    const title = titleMatch ? titleMatch[1].trim() : "untitled";

    // Extract price
    const priceMatch = html.match(/<span class="price">([^<]+)<\/span>/);
    const price = priceMatch ? priceMatch[1] : "?";

    // Create timestamp prefix (24-hour format)
    const now = new Date();
    const timestamp = now.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/(\d+)\/(\d+)\/(\d+),\s(\d+):(\d+):(\d+)/, '$3-$1-$2_$4-$5-$6');

    // Create output directory for images and text
    const dirName = `${timestamp}_${title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
    const outputDir = `${OUTPUT_BASE}/${dirName}`;

    // Ensure output base directory exists
    await ensureDir(OUTPUT_BASE);

    // Clear directory if it exists
    await clearDirectory(outputDir);

    // Ensure directory exists
    await ensureDir(outputDir);

    // Extract content
    const contentMatch = html.match(
      /<section id="postingbody">([\s\S]*?)<\/section>/
    );
    let content = "";
    if (contentMatch) {
      content = contentMatch[1]
        .replace(/<br>/g, "\n")
        .replace(/<[^>]+>/g, "")
        .split("\n")
        .map((line) => line.trimEnd())
        .join("\n")
        .replace(/\s*QR Code Link to This Post\s*/gi, "")
        .replace(/\s*show contact info\s*$/i, "")
        .trim();
    }

    // Save title and content to text file
    const textFilePath = `${outputDir}/_${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}.txt`;
    const textContent = `URL: ${url}\n\nTitle: ${title}\n\nPrice: ${price}\n\nDescription:\n${content}`;
    await Deno.writeTextFile(textFilePath, textContent);

    // Extract image URLs from the imgList array in the HTML
    const imgListMatch = html.match(/var imgList = (\[.*?\]);/s);
    let imageUrls: string[] = [];
    if (imgListMatch) {
      try {
        const imgList = JSON.parse(imgListMatch[1]);
        imageUrls = imgList.map((img: { url: string }) => img.url);
      } catch (error) {
        console.error("Error parsing imgList:", error);
      }
    }

    // Download each image
    for (let i = 0; i < imageUrls.length; i++) {
      const imageUrl = imageUrls[i];
      const filepath = `${outputDir}/image_${i + 1}.jpg`;
      console.log(`Downloading image ${i + 1}/${imageUrls.length}...`);
      await downloadImage(imageUrl, filepath);
    }

    console.log(`\nTitle: ${title}`);
    console.log("\nContent:");
    console.log(content);

    console.log(`\nSaved title and description to ${textFilePath}`);
    console.log(`Downloaded ${imageUrls.length} images to ./${outputDir}/`);
  } catch (error) {
    console.error("Error:", error);
    Deno.exit(1);
  }
}

if (import.meta.main) main();
