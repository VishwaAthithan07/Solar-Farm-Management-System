/**
 * Interactive Administrator Password Hash Generator
 * 
 * Prompts for a password with hidden terminal input,
 * hashes it using bcrypt, and outputs only the hash.
 * 
 * Usage:
 *   npm run hash
 */

const bcrypt = require('bcryptjs');
const readline = require('readline');

function readHiddenInput(promptText) {
  return new Promise((resolve) => {
    // If running in non-TTY mode (such as automated tests or pipes)
    if (!process.stdin.isTTY) {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        terminal: false
      });
      rl.question('', (line) => {
        rl.close();
        resolve(line.trim());
      });
      return;
    }

    // Interactive TTY mode: raw mode hides characters from terminal display
    process.stdout.write(promptText);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    let input = '';

    const onData = (chunk) => {
      for (const char of chunk) {
        // Enter / Return (\r or \n)
        if (char === '\r' || char === '\n' || char === '\u0004') {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(input.trim());
          return;
        }

        // Ctrl + C (SIGINT)
        if (char === '\u0003') {
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write('\n\nOperation cancelled.\n');
          process.exit(1);
        }

        // Backspace (\b or DEL)
        if (char === '\u0008' || char === '\x7f') {
          if (input.length > 0) {
            input = input.slice(0, -1);
          }
        } else {
          // Do not echo character to keep password hidden
          input += char;
        }
      }
    };

    process.stdin.on('data', onData);
  });
}

async function main() {
  if (process.argv.length > 2) {
    console.warn('\nNotice: Passing passwords as command-line arguments can expose them in shell history.');
    console.warn('For security, please enter your password interactively.\n');
  }

  const password = await readHiddenInput('Enter administrator password (input will be hidden): ');

  if (!password || password.length === 0) {
    console.error('\nError: Password cannot be empty.');
    process.exit(1);
  }

  const saltRounds = 10;
  const hash = bcrypt.hashSync(password, saltRounds);

  console.log('\nBcrypt Hash:');
  console.log(hash);
  console.log('\nPlace this in your .env file:');
  console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
}

main().catch((err) => {
  console.error('\nError generating hash:', err.message);
  process.exit(1);
});
