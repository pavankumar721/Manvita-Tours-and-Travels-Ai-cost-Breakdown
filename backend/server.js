const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");
const fs = require("fs");
const pool = require("./db");
const https = require("https");
const http = require("http");

const app = express();

function fetchUrl(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data);
        } else {
          reject(new Error(`Status ${res.statusCode}: ${data}`));
        }
      });
    }).on('error', reject);
  });
}

async function geocode(city) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
  const headers = { 'User-Agent': 'ManivthaToursTripNarrator/1.0' };
  const resText = await fetchUrl(url, headers);
  const data = JSON.parse(resText);
  if (data && data.length > 0) {
    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon)
    };
  }
  throw new Error(`City not found: ${city}`);
}

async function getRouteDistance(coord1, coord2) {
  const url = `http://router.project-osrm.org/route/v1/driving/${coord1.lon},${coord1.lat};${coord2.lon},${coord2.lat}?overview=false`;
  const resText = await fetchUrl(url);
  const data = JSON.parse(resText);
  if (data && data.routes && data.routes.length > 0) {
    return Math.round(data.routes[0].distance / 1000);
  }
  throw new Error('No route found');
}

pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Connection Error:", err);
  } else {
    console.log("Connected to Supabase!");
    console.log(res.rows);
  }
});

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});


app.get("/version", (req, res) => {
  res.send("VERSION 2");
});

const VEHICLE_RATES = {
  hatchback:  { fuelPerKm: 12, driverBase: 800,  driverPerKm: 1.5, label: 'Hatchback' },
  sedan:      { fuelPerKm: 16, driverBase: 1000, driverPerKm: 2.0, label: 'Sedan' },
  suv:        { fuelPerKm: 20, driverBase: 1200, driverPerKm: 2.5, label: 'SUV' },
  minivan:    { fuelPerKm: 22, driverBase: 1200, driverPerKm: 2.5, label: 'Mini Van' },
  van:        { fuelPerKm: 26, driverBase: 1500, driverPerKm: 3.0, label: 'Van' },
  tempo:      { fuelPerKm: 28, driverBase: 1500, driverPerKm: 3.0, label: 'Tempo Traveller' },
  minibus:    { fuelPerKm: 32, driverBase: 2000, driverPerKm: 3.5, label: 'Mini Bus' },
  bus:        { fuelPerKm: 38, driverBase: 2500, driverPerKm: 4.0, label: 'Bus' },
  coach:      { fuelPerKm: 42, driverBase: 3000, driverPerKm: 4.5, label: 'Luxury Coach' },
  luxury:     { fuelPerKm: 24, driverBase: 1500, driverPerKm: 3.0, label: 'Luxury Car' },
};

function calculateTripCosts(distanceKm, vehicleType, tollCharges, amount) {
  const vehicleConfig = VEHICLE_RATES[vehicleType] || { fuelPerKm: 18, driverBase: 1000, driverPerKm: 2.0, label: 'Standard' };
  const FUEL_RATE_PER_KM = vehicleConfig.fuelPerKm;

  const numericAmount = Number(amount) || 0;
  const dist = Number(distanceKm) || 0;

  const rawFuel = Math.round(dist * FUEL_RATE_PER_KM);
  const rawToll = Number(tollCharges) || 0;
  const rawDriver = Math.max(vehicleConfig.driverBase, Math.round(dist * vehicleConfig.driverPerKm));
  const minCost = rawFuel + rawToll + rawDriver;
  const isInsufficient = numericAmount > 0 && dist > 0 && numericAmount < minCost;

  let fuel = rawFuel;
  let toll = rawToll;
  let driverCharge = rawDriver;
  let distanceCharge = numericAmount - (fuel + toll + driverCharge);

  // Proportional scaling if base fare falls below 20% of total
  if (!isInsufficient && distanceCharge < Math.round(numericAmount * 0.20)) {
    const targetRemaining = Math.round(numericAmount * 0.80);
    const sumOthers = fuel + toll + driverCharge;
    if (sumOthers > 0) {
      fuel = Math.round((fuel / sumOthers) * targetRemaining);
      toll = Math.round((toll / sumOthers) * targetRemaining);
      driverCharge = Math.round((driverCharge / sumOthers) * targetRemaining);
      distanceCharge = numericAmount - (fuel + toll + driverCharge);
    }
  }

  if (numericAmount <= 0) {
    fuel = 0;
    toll = 0;
    driverCharge = 0;
    distanceCharge = 0;
  }

  return {
    fuel,
    toll,
    driverCharge,
    distanceCharge,
    minCost,
    isInsufficient
  };
}

app.post("/api/calculate-costs", (req, res) => {
  try {
    const { distance, vehicle, toll_charges, amount } = req.body;
    const costs = calculateTripCosts(distance, vehicle, toll_charges, amount);
    res.json(costs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/calculate-costs", (req, res) => {
  try {
    const { distance, vehicle, toll_charges, amount } = req.query;
    const costs = calculateTripCosts(Number(distance), vehicle, Number(toll_charges), Number(amount));
    res.json(costs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/route-info", async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ success: false, error: "from and to parameters are required" });
    }

    let distance = null;
    let tollsCount = 0;
    let tollCharges = 0;
    let scenicSpot = "";

    // 1. Try to geocode and get OSRM distance
    try {
      const coordFrom = await geocode(from);
      const coordTo = await geocode(to);
      distance = await getRouteDistance(coordFrom, coordTo);
    } catch (e) {
      console.error("OSRM Routing failed, falling back to AI:", e.message);
    }

    // 2. Query AI model for tolls, toll charges, scenic spot, and fallback distance
    const prompt = `
For a road trip from "${from}" to "${to}", research and estimate the following details.
Return ONLY a valid JSON object, with no markdown formatting, no code blocks, and no extra text.
The JSON must have this structure:
{
  "distance_km": number (driving distance in kilometers),
  "number_of_tolls": number (estimated number of toll plazas/booths),
  "toll_charges_inr": number (estimated total toll charges in INR for a car/SUV),
  "scenic_spot": string (one notable scenic spot or attraction along the route)
}
`;

    try {
      const completion = await client.chat.completions.create({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
      });

      const responseText = completion.choices[0].message.content.trim();
      let cleanText = responseText;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanText = jsonMatch[0];
      }
      const json = JSON.parse(cleanText);
      tollsCount = Number(json.number_of_tolls) || 0;
      tollCharges = Number(json.toll_charges_inr) || 0;
      scenicSpot = json.scenic_spot || "";
      if (distance === null) {
        distance = Number(json.distance_km) || 0;
      }
    } catch (e) {
      console.error("AI Routing Info failed:", e.message);
      if (distance === null) {
        distance = 100;
      }
      tollsCount = Math.round(distance / 70) || 1;
      tollCharges = tollsCount * 110;
      scenicSpot = "Scenic highway views";
    }

    // Sanitize/Validate toll counts and charges based on distance to ensure real-world accuracy
    if (distance && distance > 0) {
      // Average national highway toll plaza spacing in India is ~65-75 km.
      // A realistic plaza count is between [distance / 100, distance / 50].
      const minPlazas = Math.floor(distance / 100);
      const maxPlazas = Math.ceil(distance / 50);
      
      if (tollsCount < minPlazas || tollsCount > maxPlazas) {
        tollsCount = Math.round(distance / 70);
      }
      
      // Ensure tollsCount is never 0 for long-distance road trips
      if (distance > 60 && tollsCount === 0) {
        tollsCount = Math.round(distance / 70) || 1;
      }

      // Average toll charge per plaza for a car is between ₹70 and ₹150.
      const minCharges = tollsCount * 70;
      const maxCharges = tollsCount * 150;
      
      if (tollCharges < minCharges || tollCharges > maxCharges) {
        tollCharges = tollsCount * 110; // realistic average of ₹110 per plaza
      }
    }

    res.json({
      success: true,
      from,
      to,
      distance,
      tolls_count: tollsCount,
      toll_charges: tollCharges,
      scenic_spot: scenicSpot
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    const { customer, amount, tone, tolls_count, toll_charges } = req.body;
    let from = req.body.from || '';
    let to = req.body.to || '';
    let distanceKm = Number(req.body.distance);

    let destination = req.body.destination || req.body.certain;
    if (!from && !to && destination) {
      const parts = destination.split(' to ');
      from = parts[0] || 'Hyderabad';
      to = parts[1] || destination;
    }
    if (!destination) {
      destination = `${from} to ${to}`;
    }
    if (isNaN(distanceKm) || distanceKm <= 0) {
      distanceKm = Math.round(Number(amount) * 0.08) || 1;
    }
    
    if (!customer) {
      return res.status(400).json({
        success: false,
        error: "Customer name is required",
      });
    }

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        error: "From and To cities are required",
      });
    }

    if (amount === undefined || amount === null || amount === "") {
      return res.status(400).json({
        success: false,
        error: "Amount is required",
      });
    }
    const tripAmount = Number(amount);

    if (isNaN(tripAmount) || tripAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: "Amount must be a positive number",
      });
    }

    // Use shared calculateTripCosts with vehicle type from request
    const vehicleType = req.body.vehicle || 'sedan';
    let tollsCount = Number(tolls_count) || 0;
    let sanitizedToll = Number(toll_charges);

    // Apply toll sanitization
    if (distanceKm && distanceKm > 0) {
      const minPlazas = Math.floor(distanceKm / 100);
      const maxPlazas = Math.ceil(distanceKm / 50);
      if (tollsCount < minPlazas || tollsCount > maxPlazas) {
        tollsCount = Math.round(distanceKm / 70);
      }
      if (distanceKm > 60 && tollsCount === 0) {
        tollsCount = Math.round(distanceKm / 70) || 1;
      }
      const minCharges = tollsCount * 70;
      const maxCharges = tollsCount * 150;
      if (isNaN(sanitizedToll) || sanitizedToll < minCharges || sanitizedToll > maxCharges) {
        sanitizedToll = tollsCount * 110;
      }
    } else {
      if (isNaN(sanitizedToll) || sanitizedToll < 0) {
        sanitizedToll = 0;
      }
    }

    const costs = calculateTripCosts(distanceKm, vehicleType, sanitizedToll, tripAmount);
    const { fuel, toll, driverCharge, distanceCharge, minCost, isInsufficient } = costs;

    if (isInsufficient) {
      return res.status(400).json({
        success: false,
        error: `Package cost (Rs.${tripAmount.toLocaleString('en-IN')}) is less than the minimum actual trip cost (Rs.${minCost.toLocaleString('en-IN')}) required for fuel, tolls, and driver charges.`
      });
    }

    let toneInstruction = "Adopt a clear, professional, and confident male travel consultant voice. Write a direct, assured travel invoice summary. Greeting: 'Dear [CustomerName], Thank you for choosing Manivtha Travels.' Highlight reliability, professional service, and clear cost breakdowns with a confident and assured masculine perspective.";
    if (tone === "female") {
      toneInstruction = "Adopt a warm, welcoming, and detailed female travel consultant voice. Write a friendly, reassuring travel invoice summary. Greeting: 'Dear [CustomerName], Thank you for choosing Manivtha Travels.' Highlight hospitality, comfort, safety, and a highly caring and friendly feminine perspective.";
    }
    const prompt = `
# Prompt V4

Role:
You are a professional Travel Cost Breakdown Narrator for Manivtha Tours & Travels.

Wording Style & Tone:
You MUST adopt the following tone and style for the narration:
${toneInstruction}
Your vocabulary, pacing, descriptors, and closing message must strictly reflect this style. Do not use generic corporate language if a specific tone is selected.

Objective:
Generate a personalized and customer-friendly explanation of a travel package cost.

Customer Details:
Customer Name: ${customer}
Route: From ${from} to ${to}
Total Package Cost: Rs.${tripAmount}

Verified Cost Breakdown:
Fuel Charges: Rs.${fuel}
Toll Charges: Rs.${toll} (Total of ${tollsCount} toll plazas/booths along the route)
Driver Charge & Allowance: Rs.${driverCharge}
Distance-based Base Fare & Vehicle Charges: Rs.${distanceCharge}
Estimated Distance: ${distanceKm} km

Rules:

1. Use the provided breakdown exactly.
2. Do not modify any amounts.
3. Do not perform calculations.
4. Mention the route (${from} to ${to}) naturally.
5. Keep the narration professional and easy to understand in plain language.
6. Avoid repetitive phrases.
7. Explain fuel, toll, driver charge, and distance clearly to build customer trust and resolve billing questions.
8. End with a positive closing statement.
9. Mention one attractive feature or scenic spot along the route from ${from} to ${to}.
10. Use unique closing wording.
11. Sound like an experienced travel consultant.
12. Make package value summary persuasive.
13. Keep narration engaging and customer-focused.
14. Wording style: Adhere strictly to the Wording Style & Tone section defined above.
15. CRITICAL: Never use placeholder text like "[Your Name]" or "[Name]" in your output. Always sign off as "Manivtha Tours & Travels Team" — never leave placeholders.

Output Format:

Greeting

Trip Cost Breakdown

Explanation of Each Component (Explain Fuel, Toll, Driver Charge, and Distance in detail)

Package Value Summary

Closing Message

`;

    const startTime = Date.now();
    const completion = await client.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
    });
    const endTime = Date.now();

    const responseTimeMs = endTime - startTime;
    const narration = completion.choices[0].message.content;
    const username = req.headers['x-username'] || 'admin';
    const dbResult = await pool.query(
      `INSERT INTO history
       (customer, destination, amount, narration, response_time_ms, distance, from_city, to_city, tolls_count, toll_charges, tone)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        customer,
        destination,
        tripAmount,
        narration,
        responseTimeMs,
        distanceKm,
        from,
        to,
        tollsCount,
        toll,
        tone
      ]
    );

    const generationId = dbResult.rows && dbResult.rows[0] ? dbResult.rows[0].id : Date.now();

    const historyFile = "history.json";
    let history = [];
    if (fs.existsSync(historyFile)) {
      try {
        history = JSON.parse(fs.readFileSync(historyFile, "utf8"));
      } catch (err) {
        console.error("Failed to read history.json:", err);
      }
    }

    const record = {
      id: Number(generationId),
      customer,
      destination,
      from_city: from,
      to_city: to,
      distance: distanceKm,
      tolls_count: tollsCount,
      toll_charges: toll,
      amount: tripAmount,
      tone,
      promptVersion: "V4",
      response: narration,
      timestamp: new Date().toISOString(),
      response_time_ms: responseTimeMs
    };

    if (Array.isArray(history)) {
      history.unshift(record);
      fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));
    }

    if (!narration) {
      return res.status(500).json({
        success: false,
        error: "AI returned an empty response",
      });
    }

    res.json({
      success: true,
      generation_id: Number(generationId),
      narration,
      response_time_ms: responseTimeMs
    });
  } catch (error) {
  console.error("OPENROUTER ERROR:", error);

  if (error.status === 401) {
    return res.status(401).json({
      success: false,
      error: "Invalid API Key",
    });
  }

  if (error.status === 429) {
    return res.status(429).json({
      success: false,
      error: "Rate limit exceeded. Please try again later.",
    });
  }

  res.status(500).json({
    success: false,
    error: "Internal Server Error",
  });
}
});
app.get("/api/history", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM history ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/api/history/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return res.status(400).json({
        error: "Invalid history log ID format",
      });
    }

    const result = await pool.query(
      "SELECT * FROM history WHERE id = $1",
      [numericId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Record not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.delete("/api/history/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid history log ID format"
      });
    }

    // 1. Delete dependent feedback rows first to prevent orphaned records or constraints
    await pool.query("DELETE FROM feedback WHERE generation_id = $1", [numericId]);

    // 2. Delete from database
    await pool.query("DELETE FROM history WHERE id = $1", [numericId]);

    // 3. Delete from local JSON history file if exists
    const historyFile = "history.json";
    if (fs.existsSync(historyFile)) {
      try {
        let history = JSON.parse(fs.readFileSync(historyFile, "utf8"));
        if (Array.isArray(history)) {
          history = history.filter(item => Number(item.id) !== numericId);
          fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));
        }
      } catch (err) {
        console.error("Error updating local history.json during deletion:", err);
      }
    }

    res.json({
      success: true,
      message: `Record with id ${numericId} deleted successfully.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post("/api/feedback", async (req, res) => {
  try {
    const { generation_id, rating, comment } = req.body;

    if (!generation_id) {
      return res.status(400).json({
        success: false,
        error: "generation_id is required",
      });
    }

    if (!rating) {
      return res.status(400).json({
        success: false,
        error: "rating is required",
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        error: "rating must be between 1 and 5",
      });
    }

    const feedbackPath = path.join(__dirname, "feedback.json");

    let feedback = [];

    if (fs.existsSync(feedbackPath)) {
      feedback = JSON.parse(
        fs.readFileSync(feedbackPath, "utf8")
      );
    }

    const newFeedback = {
      id: Date.now(),
      generation_id,
      rating,
      comment: comment || "",
      timestamp: new Date().toISOString(),
    };

    feedback.push(newFeedback);

    fs.writeFileSync(
      feedbackPath,
      JSON.stringify(feedback, null, 2)
    );
    await pool.query(
  `INSERT INTO feedback
   (generation_id, rating, comment)
   VALUES ($1, $2, $3)`,
  [generation_id, rating, comment || ""]
);

    res.json({
      success: true,
      message: "Feedback saved successfully",
      feedback: newFeedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
app.get("/api/analytics/quality", async (req, res) => {
  try {

    const result = await pool.query(
      "SELECT rating FROM feedback"
    );

    const feedback = result.rows;

    const totalFeedback = feedback.length;

    const averageRating =
      totalFeedback > 0
        ? (
            feedback.reduce(
              (sum, item) => sum + item.rating,
              0
            ) / totalFeedback
          ).toFixed(2)
        : 0;

    res.json({
      totalFeedback,
      averageRating,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
app.get("/api/admin/analytics", async (req, res) => {
  try {

    const historyResult = await pool.query(
      "SELECT * FROM history"
    );

    const feedbackResult = await pool.query(
      "SELECT * FROM feedback"
    );

    const history = historyResult.rows;
    const feedback = feedbackResult.rows;

    const totalGenerations = history.length;

    const totalFeedback = feedback.length;

    const averageRating =
      totalFeedback > 0
        ? (
            feedback.reduce(
              (sum, item) => sum + item.rating,
              0
            ) / totalFeedback
          ).toFixed(2)
        : 0;

    const destinationCounts = {};

    history.forEach((item) => {
      destinationCounts[item.destination] =
        (destinationCounts[item.destination] || 0) + 1;
    });

    const topInputs = Object.entries(destinationCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    res.json({
      totalGenerations,
      totalFeedback,
      averageRating,
      topInputs,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
app.get("/api/templates", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM templates ORDER BY id DESC"
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});
app.post("/api/templates", async (req, res) => {
  try {
    const { name, customer, amount, tolls_count, toll_charges } = req.body;
    let from = req.body.from || '';
    let to = req.body.to || '';
    let distanceKm = Number(req.body.distance);
    const tollsCount = Number(tolls_count) || 0;
    const tollCharges = Number(toll_charges) || 0;

    let destination = req.body.destination || req.body.certain;
    if (!from && !to && destination) {
      const parts = destination.split(' to ');
      from = parts[0] || 'Hyderabad';
      to = parts[1] || destination;
    }
    if (!destination) {
      destination = `${from} to ${to}`;
    }
    if (isNaN(distanceKm) || distanceKm <= 0) {
      distanceKm = Math.round(Number(amount) * 0.08) || 1;
    }

    if (!name || !customer || !destination || !amount) {
      return res.status(400).json({
        success: false,
        error: "All fields are required",
      });
    }

    const templatesPath = path.join(__dirname, "templates.json");
    const templates = JSON.parse(fs.readFileSync(templatesPath, "utf8"));

    const newTemplate = {
      id: Date.now(),
      name,
      customer,
      destination,
      from_city: from,
      to_city: to,
      distance: distanceKm,
      tolls_count: tollsCount,
      toll_charges: tollCharges,
      amount,
    };

    templates.push(newTemplate);
    fs.writeFileSync(templatesPath, JSON.stringify(templates, null, 2));

    await pool.query(
      `INSERT INTO templates
       (name, customer, destination, amount, distance, from_city, to_city, tolls_count, toll_charges)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [name, customer, destination, amount, distanceKm, from, to, tollsCount, tollCharges]
    );

    res.json({
      success: true,
      template: newTemplate,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.delete("/api/templates/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid template ID format"
      });
    }

    console.log(`[DELETE] Deleting template with id: ${numericId}`);
    let deletedFromDb = false;
    let deletedFromJson = false;

    // 1. Delete from database
    try {
      const dbResult = await pool.query("DELETE FROM templates WHERE id = $1", [numericId]);
      deletedFromDb = dbResult.rowCount > 0;
      console.log(`[DELETE] DB delete result: ${dbResult.rowCount} row(s) affected`);
    } catch (dbErr) {
      console.error("[DELETE] Database deletion error:", dbErr.message);
    }

    // 2. Delete from templates.json if exists
    const templatesPath = path.join(__dirname, "templates.json");
    if (fs.existsSync(templatesPath)) {
      try {
        let templates = JSON.parse(fs.readFileSync(templatesPath, "utf8"));
        if (Array.isArray(templates)) {
          const originalLength = templates.length;
          templates = templates.filter(item => Number(item.id) !== numericId);
          if (templates.length < originalLength) {
            deletedFromJson = true;
          }
          fs.writeFileSync(templatesPath, JSON.stringify(templates, null, 2));
          console.log(`[DELETE] JSON delete: ${deletedFromJson ? 'removed' : 'not found'}`);
        }
      } catch (err) {
        console.error("Error updating local templates.json during deletion:", err);
      }
    }

    if (!deletedFromDb && !deletedFromJson) {
      return res.status(404).json({
        success: false,
        error: `Template with id ${numericId} not found.`
      });
    }

    res.json({
      success: true,
      message: `Template with id ${numericId} deleted successfully.`
    });
  } catch (error) {
    console.error("[DELETE] Unexpected error:", error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});



app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM history");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});


// Serve static files from the React frontend build directory
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// Wildcard route to handle React Router client-side routing
app.get(/.*/, (req, res, next) => {
  // Do not intercept API or version routes
  if (req.path.startsWith("/api") || req.path.startsWith("/version") || req.path === "/test-db") {
    return next();
  }
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});