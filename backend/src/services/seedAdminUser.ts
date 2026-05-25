import bcrypt from 'bcrypt';
import { userModel } from '../models/userModel';

export async function seedAdminUser(
  email: string,
  password: string,
  name = 'Administrador'
): Promise<void> {
  const existing = await userModel.findByEmail(email);

  if (existing) {
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await userModel.createUser({
    email,
    password_hash: hashedPassword,
    name,
  });

  console.log(`[ok] Admin user seeded: ${email}`);
}
