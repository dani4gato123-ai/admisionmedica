
import bcrypt from 'bcryptjs';

const studentHash = bcrypt.hashSync('alumno123', 10);
const adminHash = bcrypt.hashSync('admin123', 10);

console.log('STUDENT_HASH:', studentHash);
console.log('ADMIN_HASH:', adminHash);
