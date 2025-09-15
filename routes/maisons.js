// routes/maisons.js
const express = require('express');
const router = express.Router();
const Maison = require('../models/Maison');
const auth = require('../middleware/auth');

// --------------------
// GET toutes les maisons (publique, filtrable)
// --------------------
router.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.localisation) {
      query.localisation = { $regex: req.query.localisation, $options: 'i' };
    }
    if (req.query.type) {
      query.type = req.query.type;
    }

    const maisons = await Maison.find(query).populate('proprietaire', 'nom email');
    res.json(maisons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------
// GET toutes les maisons du propriétaire connecté
// --------------------
router.get('/mes-maisons', auth, async (req, res) => {
  try {
    const maisons = await Maison.find({ proprietaire: req.proprietaire._id });
    res.json(maisons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------
// GET détails d'une maison (publique)
// --------------------
router.get('/:id', async (req, res) => {
  try {
    const maison = await Maison.findById(req.params.id).populate('proprietaire', 'nom email');
    if (!maison) return res.status(404).json({ error: 'Maison introuvable' });
    res.json(maison);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------
// POST créer une maison (propriétaire seulement)
// --------------------
router.post('/', auth, async (req, res) => {
  try {
    const maison = new Maison({ ...req.body, proprietaire: req.proprietaire._id });
    await maison.save();
    res.json({ success: true, maison });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------
// PUT modifier une maison (propriétaire seulement)
// --------------------
router.put('/:id', auth, async (req, res) => {
  try {
    const maison = await Maison.findById(req.params.id);
    if (!maison) return res.status(404).json({ error: 'Maison introuvable' });

    if (maison.proprietaire.toString() !== req.proprietaire._id.toString()) {
      return res.status(403).json({ error: "Non autorisé" });
    }

    // Mise à jour
    maison.titre = req.body.titre || maison.titre;
    maison.localisation = req.body.localisation || maison.localisation;
    maison.type = req.body.type || maison.type;
    maison.prix = req.body.prix || maison.prix;
    maison.description = req.body.description || maison.description;
    if (req.body.images) maison.images = req.body.images;

    await maison.save();
    res.json({ success: true, message: 'Maison modifiée !' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------
// DELETE maison (propriétaire seulement)
// --------------------
router.delete('/:id', auth, async (req, res) => {
  try {
    const maison = await Maison.findById(req.params.id);
    if (!maison) return res.status(404).json({ error: "Maison non trouvée" });

    if (maison.proprietaire.toString() !== req.proprietaire._id.toString()) {
      return res.status(403).json({ error: "Action non autorisée." });
    }

    // Supprime directement via findByIdAndDelete
    await Maison.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Maison supprimée avec succès" });
  } catch (error) {
    console.error("Erreur serveur suppression :", error);
    res.status(500).json({ error: "Erreur lors de la suppression de la maison" });
  }
});

module.exports = router;
