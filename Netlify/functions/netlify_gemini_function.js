/**
 * Netlify Serverless Function — Secure Gemini API Proxy
 * Place this file inside: MyWritingTool/netlify/functions/gemini.mjs
 *
 * It forwards requests from your web app to Google Gemini using the hidden
 * GEMINI_API_KEY stored safely in Netlify Environment Variables.
 */

export default async (req) => {
  // Only allow POST requests from the frontend
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  // Read the secret API key from Netlify's secure environment variables
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "Missing GEMINI_API_KEY on server" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    // Forward the JSON payload directly to the Gemini API
    const body = await req.text();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body
    });

    // Return Gemini's response back to the student's browser
    const data = await response.text();
    return new Response(data, {
      status: response.status,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    // Handle unexpected network or server errors cleanly
    return new Response(
      JSON.stringify({ error: "Server connection failed" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
};