// test-mongo.js
require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> { console.log('OK: connecté à Atlas'); process.exit(0); })
  .catch(err => { console.error('KO: erreur connexion', err); process.exit(1); });
