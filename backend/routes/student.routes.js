import { raw } from 'express';
import { detect } from '../controllers/detection.controller.js';
import { Router } from 'express';
import { authenticate } from '../services/auth.service.js';
import { getGrades, getExamHistory } from '../controllers/student.controller.js';

const router = Router();

router.use(authenticate);
router.post('/camera-check', raw({ type: 'image/jpeg', limit: '2mb' }), detect);

router.get('/grades', getGrades);

router.get('/exam-history', getExamHistory);

export default router;
