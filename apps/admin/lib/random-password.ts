// No look-alikes (0/O, 1/l/I), so it can be read off a screen and typed.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"

/** A random password from the browser's secure generator: 16 characters, about 93 bits. */
export function randomPassword(length = 16) {
  const chars: string[] = []
  const byte = new Uint8Array(1)
  // Bytes past the last whole multiple of the alphabet are dropped, so every character is
  // equally likely.
  const limit = 256 - (256 % ALPHABET.length)
  while (chars.length < length) {
    crypto.getRandomValues(byte)
    if (byte[0]! < limit) chars.push(ALPHABET[byte[0]! % ALPHABET.length]!)
  }
  return chars.join("")
}
