const router=require('express').Router();
const {registro,login}=require('../controllers/authController');
const autenticar=require('../middlewares/authMiddleware');
router.post('/registro',registro);
router.post('/login',login);
router.get('/perfil',autenticar,(req,res)=>res.json({usuario:req.usuario}));
module.exports=router;
