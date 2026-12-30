# Paused automatic research
The API-based generation feature remains in client/, worker/ and the saved Site version 2.
The live Site uses static/ and scripts/build-static.mjs and does not require an API key.
When resuming, restore paused/drizzle to drizzle, set the Worker hosting manifest (remove static, set d1 to DB), configure OPENAI_API_KEY securely, and run the Worker build and tests before deployment.
