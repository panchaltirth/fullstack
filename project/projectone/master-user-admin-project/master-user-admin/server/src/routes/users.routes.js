import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { bulkDelete, createUser, deleteUser, getUser, inlineEdit, listUsers, updateUser } from '../controllers/users.controller.js';

const router = Router();
const multipart = upload.any();
router.get('/users', listUsers);
router.get('/users/:id', getUser);
router.post('/users', multipart, createUser);
router.put('/users/:id', multipart, updateUser);
router.delete('/users/:id', deleteUser);
router.delete('/users', bulkDelete);
router.patch('/users/:id/inline', inlineEdit);
export default router;
