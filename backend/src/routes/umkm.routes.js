const express = require('express');
const { getActiveUmkm, getUmkmBySlug } = require('../controllers/umkm.controller');

const router = express.Router();

router.get('/', getActiveUmkm);
router.get('/:slug', getUmkmBySlug);

module.exports = router;
