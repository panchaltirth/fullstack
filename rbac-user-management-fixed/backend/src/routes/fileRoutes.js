const router=require('express').Router(),{authenticate}=require('../middleware/auth'),c=require('../controllers/fileController');
router.get('/:id',authenticate,c.download);module.exports=router;
