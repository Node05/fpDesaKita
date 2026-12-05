const express = require('express');
const { getActiveUmkm } = require('../controllers/umkm.controller');

const router = express.Router();

router.get('/', getActiveUmkm);

module.exports = router;
