export default function handler(_request, response) {
 response.setHeader("Cache-Control","no-store");
 response.json({configured:Boolean(process.env.GEMINI_API_KEY), protected:Boolean(process.env.RESHAM_DEMO_CODE), model:process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"});
}
