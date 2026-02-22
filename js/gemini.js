/**
 * Gemini API integration for AI Workout Generator
 */

const GeminiAPI = (() => {
  const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';

  function getApiKey() {
    return localStorage.getItem('gemini_api_key') || '';
  }

  function setApiKey(key) {
    localStorage.setItem('gemini_api_key', key.trim());
  }

  function buildPrompt(data) {
    return `You are an expert certified personal trainer and fitness coach. Generate a complete, personalized workout plan based on the following client details.

IMPORTANT FORMATTING RULES:
- Return ONLY valid JSON, no markdown code fences, no extra text.
- Use the exact JSON structure shown below.
- Make the plan safe, effective, and progressive.
- Include proper warm-up and cool-down for each day.
- Tailor exercises to the client's fitness level and available equipment.
- Avoid any exercises that could aggravate their injuries/conditions.

CLIENT PROFILE:
- Fitness Level: ${data.fitnessLevel}
- Age: ${data.age || 'Not specified'}
- Weight: ${data.weight || 'Not specified'}
- Gender: ${data.gender || 'Not specified'}

WORKOUT PREFERENCES:
- Primary Goal: ${data.goal}
- Days Per Week: ${data.daysPerWeek}
- Session Duration: ${data.sessionDuration}
- Available Equipment: ${data.equipment.join(', ')}
- Target Muscle Groups: ${data.targetMuscles || 'Full body (balanced)'}

LIMITATIONS:
- Injuries/Conditions: ${data.injuries || 'None'}
- Additional Notes: ${data.additionalNotes || 'None'}

Return JSON in this exact format:
{
  "planName": "Name of the workout plan",
  "overview": "2-3 sentence overview of the plan, its structure, and expected results",
  "days": [
    {
      "day": "Day 1 - Monday",
      "focus": "Muscle group focus (e.g. Chest & Triceps)",
      "warmup": "Specific warm-up instructions for this day",
      "exercises": [
        {
          "name": "Exercise Name",
          "sets": 4,
          "reps": "8-10",
          "rest": "90s",
          "notes": "Form cue or tip"
        }
      ],
      "cooldown": "Cool-down instructions"
    }
  ],
  "tips": ["General tip 1", "General tip 2", "General tip 3"]
}

Generate exactly ${data.daysPerWeek} workout days. Each day should have 5-8 exercises appropriate for the session duration of ${data.sessionDuration}.`;
  }

  async function generateWorkout(formData) {
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error('Please enter your Gemini API key first.');
    }

    const prompt = buildPrompt(formData);

    const response = await fetch(`${API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        }
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 400) {
        throw new Error('Invalid API key. Please check your Gemini API key.');
      }
      throw new Error(err.error?.message || `API error: ${response.status}`);
    }

    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('No response from Gemini. Please try again.');
    }

    const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      throw new Error('AI returned invalid format. Please try again.');
    }
  }

  return { getApiKey, setApiKey, generateWorkout };
})();
