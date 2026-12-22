const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Connexion Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Route de vérification
app.get('/', (req, res) => {
  res.json({ status: 'Serveur Coach IA en ligne !' });
});

// Route principale d'analyse de capture d'écran
app.post('/analyser', async (req, res) => {
  try {
    const { imageBase64, mimeType, email } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: 'Aucune image reçue.' });
    }

    const promptSysteme = `Tu es un Coach en psychologie relationnelle et communication humaine d'élite.
Analyse attentivement cette capture d'écran de conversation (WhatsApp, Instagram, SMS, etc.).
Ta mission est de fournir une analyse claire, bluffante, bienveillante et structurée en français, pour donner envie à l'utilisateur d'approfondir avec toi.

Réponds exactement avec cette structure :
1. **Profil & État d'esprit détecté** : Dis clairement si la personne semble timide, intéressée, distante, joueuse ou sur la défensive.
2. **Scores de la conversation** (sur 100%) :
   - Intérêt réel : XX%
   - Timidité / Réserve : XX%
   - Sincérité : XX%
3. **Ce que la personne pense vraiment (sous-texte)** : Décrypte 2 ou 3 indices précis (longueur des messages, emojis, rythme, qui relance).
4. **3 réponses prêtes à copier-coller** :
   - **Douce & rassurante** : « ... »
   - **Confiante & charismatique** : « ... »
   - **Légère & mystérieuse** : « ... »`;

    // Appel direct à l'API Gemini (sans dépendance npm supplémentaire)
    const response = await fetch(
      ``https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: promptSysteme },
                {
                  inline_data: {
                    mime_type: mimeType || 'image/jpeg',
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Erreur Gemini:', data);
      return res.status(500).json({
        error: "Erreur lors de l'analyse par l'IA.",
        details: data.error?.message || 'Vérifie la clé GEMINI_API_KEY.',
      });
    }

    const analyse =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Impossible de générer l'analyse.";

    res.json({ success: true, analyse });
  } catch (err) {
    console.error('Erreur serveur:', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Serveur demarre sur le port ${PORT}`);
});
