const router=require('express').Router(),c=require('../controllers/locationController');
router.get('/countries',c.countries);router.get('/states/:countryId',c.states);router.get('/cities/:stateId',c.cities);
module.exports=router;
