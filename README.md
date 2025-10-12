# Recipe Finder AI

A simple single-page web app that generates recipes from user-provided ingredients or a photo. It calls Google's Generative Language API (Gemini) to produce recipe suggestions in a custom markdown format and displays them with nutrition and utility score visualizations.

Files
- `index.html` — Main application file. Contains the UI, styling (Tailwind via CDN), and JavaScript logic for calling the API and rendering results.

Quick features
- Enter ingredients in free text or upload an image of food.
- Generates 3 recipes in a custom "Simplified Universal Recipe Prompt (SURP)" format.
- Displays warnings if ingredients are incompatible.
- Shows a utility score (A–G) as a health bar indicator and basic macros (calories/fats/carbs).

Prerequisites
- A modern web browser (Chrome, Edge, Firefox, Safari).
- A valid Google Generative Language API key (Gemini model access). The sample `index.html` includes a placeholder API key; replace it before use.

Security & privacy
- The app currently includes the API key directly in `index.html`. This is insecure for production. Never commit a real API key to source control.
- For production, move API calls to a backend server and store keys in environment variables or a secrets store. Use short-lived credentials / quotas and restrict usage via API restrictions in Google Cloud.
- If you upload photos, they are base64-encoded and sent to the API; handle user data according to your privacy policy.

How to run locally
1. Place the files in a local folder (already present).
2. For simple testing, open `index.html` directly in your browser. Note: some browsers restrict file input + fetch behavior when opened via `file://` protocol. If you see network errors, serve the file via a local static server:

```powershell
# using Python 3.x
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

3. Replace the placeholder API key in `index.html` with a valid key that has access to the Generative Language API (Gemini). The key is set in the `apiKey` constant near the top of the script.

Configuration
- API key: edit `index.html` and set the `apiKey` constant.
- Model endpoint: `apiUrl` is built from the key and a Gemini model path. Update if Google changes endpoints or you want to use a different model.

Development notes and improvements
- Move the API call to a backend service to protect the API key and implement rate limiting.
- Add input validation and better error handling for image uploads and API responses.
- Improve markdown parsing/rendering by using a small client-side library (e.g., marked.js) or server-side formatting.
- Add unit tests for parsing logic (utility score, macros extraction) in a small test harness.

Troubleshooting
- CORS / network errors: When using a local file, some browsers block fetch requests. Serve the app from a local static server (see above).
- Invalid API key / 403 errors: Verify the key is enabled for the Generative Language API and not restricted incorrectly.
- Unexpected response format: The app expects the first candidate text to be at `result.candidates[0].content.parts[0].text`. If the API changes, update the parsing code.

License
- This project is provided as-is. Add a license file if you plan to publish.

Contact / Next steps
- If you'd like, I can:
  - Move the API call to a small Node/Express backend and demonstrate secure key usage.
  - Add a small test suite for the parsing functions.
  - Improve the UI and make the app responsive across devices.

