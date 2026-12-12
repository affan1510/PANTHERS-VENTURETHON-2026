# Resham AI — Local Heritage. Global Luxury.

A virtual prototype for Pashto-speaking cottage textile artisans in Swat and overseas buyers. The four fictional categories are premium scarves and shawls, designer cushion covers, embroidered bags and accessories, and limited-edition handwoven rugs.

## Deploy on Vercel

1. Extract the source archive. Push the extracted project's contents, including `public`, `api`, and `vercel.json`, to a GitHub repository. If the app is a subfolder of your repo, select `Resham-AI-App` as Vercel's Root Directory.
2. In Vercel, import the repository and use the Other framework preset. The project config serves the `public` directory and Vercel runs the functions in `api`. No custom install command or build step is needed.
3. Add a server-side `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables. The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` to an available Gemini model that supports structured output, images and audio if your account needs a different one. Online Pashto playback uses `gemini-3.8-flash-lite-tts` when a local Pashto voice is absent.
4. For a shared demo, set `RESHAM_DEMO_CODE` and give that code to authorised testers, or use deployment protection. Deploy or redeploy after changing environment variables. Open the maker workspace and enter the code if configured. Keep the API key out of the repository and browser.

Without a key, the labelled saved examples, device-local enquiry simulation and calculator still run. Fresh AI results require a working key and provider access. The header reports configuration, and the app reports provider errors on each request.

## Run and verify locally

Use Node.js 22 or newer. Run `npm run dev` and open http://127.0.0.1:3000. For live AI, create a local `.env` from `.env.example` and restart. Run `npm test` for calculator and HTTP checks.

## Try the Arena flow

1. Choose the embroidered bag in Buyer catalogue. Use the sample question about lining or write a fictional question. Leave the enquiry and check that it is pending.
2. Switch to Maker workspace. Choose a sample photo or upload a JPEG, PNG or WebP. Enter Pashto notes or record a short clip, generate a draft, check the Pashto review and English copy, and approve it. Saved examples require the original sample notes and photo. If you have live AI, try different fictional wording.
3. Translate the buyer question to Pashto, prepare the reply and approve it. The supplied question has an explicitly labelled saved translation. Pashto playback uses an installed local voice or live speech generation. Microphone recording requires HTTPS or localhost plus permission.
4. With one embroidered bag, the calculator shows PKR 500 local contribution and PKR 3,200 export contribution at an offer of PKR 10,000. PKR 6,000 covers the listed export costs. PKR 6,625 matches the local contribution. Select **Try PKR 6,500** and verify the export contribution is PKR 400. Approve a quote and check the amount in the buyer view.
5. For Devpost, record the verified flow with fictional inputs and label any recorded material and simulations. The project measure is time to produce a correctly costed bilingual catalogue entry. Report the result as tested only after timing comparable tasks and checking the outputs.

## Architecture, scope and credits

Plain HTML, CSS and JavaScript and Node.js functions. The Gemini GenerateContent API handles structured listing drafts and translations. The browser calculates pricing and stores sample listings, enquiries, and quotes on this device. Buyer and maker tabs simulate the two roles on the same browser with no multi-device account service or real orders. The buyer UI omits the maker's cost figures. Shared browser storage is a demo mechanism, so use fictional data only. Recorded clips remain in tab memory and are sent to Gemini only when material is submitted for live AI. Photos are resized and rasterized locally before they are submitted. Approved listings, Pashto text and enquiries are stored on-device until the demo is reset. Calculations run in the loaded page without a server.

The merchant-calculator example uses hypothetical unit costs and an export sales fee. Contribution excludes fixed overhead, taxes, duties, returns and extra quality control. The business plan proposes grants, Qard-e-Hasan and Mudarabah as future partner-led support. There are no payment or loan features.

Code and fictional examples created for Resham AI with Codex assistance. The four illustrative product photos were created with OpenAI ImageGen for this project. Typography uses DM Sans and Instrument Serif from Google Fonts, with system fallbacks. Pashto speech playback uses a local browser voice or Google Gemini speech generation.
