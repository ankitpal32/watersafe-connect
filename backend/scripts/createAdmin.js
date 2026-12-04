import argon2 from 'argon2';
import readline from 'node:readline';
import { Writable } from 'node:stream';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { validateEnvironment } from '../src/config/environment.js';
import { User } from '../src/models/User.js';

function promptHidden(question) {
  return new Promise((resolve) => {
    let muted = false;
    const mutableStdout = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) process.stdout.write(chunk, encoding);
        callback();
      },
    });
    const rl = readline.createInterface({
      input: process.stdin,
      output: mutableStdout,
      terminal: true,
    });
    process.stdout.write(question);
    muted = true;
    rl.question('', (answer) => {
      muted = false;
      process.stdout.write('\n');
      rl.close();
      resolve(answer);
    });
  });
}

function promptText(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  validateEnvironment();
  await connectDatabase();

  try {
    const name = await promptText('Administrator Name: ');
    const email = (await promptText('Administrator Email: ')).toLowerCase();
    const password = await promptHidden('Administrator Password (min 12 chars): ');

    if (!name || name.length < 2) {
      throw new Error('Administrator name must be at least 2 characters.');
    }
    if (!email || !email.includes('@')) {
      throw new Error('A valid administrator email is required.');
    }
    if (!password || password.length < 12) {
      throw new Error('Password must be at least 12 characters long.');
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new Error(`An account with email ${email} already exists. Refusing duplicate creation.`);
    }

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const admin = await User.create({
      name,
      email,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    });

    console.log(`Administrator created: ${admin.email} (role=${admin.role})`);
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('Admin creation failed:', err.message);
  process.exit(1);
});
