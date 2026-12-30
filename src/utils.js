const crypto = require("crypto");
const fs = require("fs");

class safety {

    static isBuf(data) {
        if (!Buffer.isBuffer(data)) {throw new TypeError('Expected a Buffer')}; return true
    };
    static isStr(data) {
        if (typeof data !== "string") {throw new TypeError("Expected a string")}; return true
    };

    static isBool(data) {
        if (typeof data !== "boolean") {throw new TypeError("Expected a boolean")}; return true
    };

    static isLen(data, len) {
        if (data.length !== len) {throw new Error(`Expected ${len} length`)};
    };

    static isSafeInt(N) {
        if (!Number.isSafeInteger(N) || N <= 0) {throw new Error("INVALID_WINDOW_SIZE")};
    }

}

class MISC {

    static splitEveryBytes(bytes, x, chunks = []) {
        for (let i = 0; i < bytes.length; i += x) {
            chunks.push(bytes.subarray(i, i + x))
        };
        return chunks;
    };
    static readFile(fp) {
        return fs.readFileSync(fp, "utf8");
    };
    static combinations(arr) {
        const result = [];

        function recurse(current, remaining) {
            if (current.length) result.push(current.join(""));

            for (let i = 0; i < remaining.length; i++) {
                recurse(
                    [...current, remaining[i]],
                    remaining.filter((_, j) => i !== j)
                );
            }
        }

        recurse([], arr);

        return result;
    };
    static slidingWindow(buf, size) {
        safety.isBuf(buf);
        safety.isSafeInt(size);

        const windows = [];

        for (let i = 0; i <= buf.length - size; i++) {
            windows.push(buf.subarray(i, i + size));
        };

        return windows;
    };
};

class HASH {
    /** all hash functions return hex digests */

    // Derive every value that the original specification defines mathematically.
    // Hardcode only the values that the specification itself defines explicitly.

    static first64primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311];
    
    static sha256(A) {
        const T = 'slice', L = 'length', U = 'toString';
        
        safety.isBuf(A); A = A[U]('latin1');

        // ROTR 
        const R = (V,A) => {return V >>> A | V << 32 - A};

        let M = 2 ** 32;
        let i = 0, j = 0;
        let C, w, O, u, v, a, e, t, b;
        let E = '';
        let W = [];
        let B = A[L] * 8;
        let H = [];
        let k = [];
        let D = 0;
        let I = {};

        // INIT :: find first 64 prime numbers
        for (C = 2; D < 64; C++) {
            if (!I[C]) {
                for (i = 0; i < 313; i += C) {
                    I[i] = C
                };

                // gen initial hash values
                H[D] = C ** .5 * M | 0;

                // gen round constants
                k[D++] = C ** (1 / 3) * M | 0
            }
        };

        // pad message blocks
        for (A += '\x80'; A[L] % 64 - 56; A += '\0') {};

        // pack to 32-bit words
        for (i = 0; i < A[L];) {j = A.charCodeAt(i); W[i >> 2] |= j << (3 - i++ % 4 << 3)};

        // append the length (uint64) packed as 2 x 32 bits
        W[W[L]] = B / M | 0;
        W[W[L]] = B;

        // process blocks
        for (j = 0; j < W[L];) {
            // take 1 block :: 16 x 32 bits = 512 bits
            w = W[T](j, j += 16);

            // preserve prev hash state
            O = H;

            // initialize working hash state
            H = H[T](0, 8);

            // run 64 compression rounds
            for (i = 0; i < 64; ++i) {
                u = w[i - 15];
                v = w[i - 2 ];
                a = H[0];
                e = H[4];

                // calc T1 and expand the message schedule 
                t = H[7]
                    + (R(e, 6) ^ R(e, 11) ^ R(e, 25))
                    + (e & H[5] ^ ~e & H[6])
                    + k[i]
                    + (w[i] = i < 16 ? w[i] : w[i - 16]
                    + (R(u, 7) ^ R(u, 18) ^ u >>> 3)
                    + w[i - 7]
                    + (R(v, 17) ^ R(v, 19) ^ v >>> 10));

                // calc T2
                u = (R(a, 2) ^ R(a, 13) ^ R(a, 22))
                    + (a & H[1] ^ a & H[2] ^ H[1] & H[2]);

                // prepend sum of T1 and T2, shifting H right by 1 word
                H = [t + u].concat(H);

                // add T1 to H[4]
                H[4] += t;
            };

            // sum prev hash state with compressed hash state word by word (mod 2^32)
            for (i = 0; i < 8;) {H[i] = H[i] + O[i++] | 0};
        }

        // unpack and serialize final hash words to hex string
        for (i = 0; i < 8; i++) {
            for (j = 3; j + 1; b = H[i] >> j-- * 8 & 255, E += (b < 16 ? 0 : '') + b[U](16)) {};   
        }

        return E // always returns hex digest.
    };
    static sha256d(A) {
        return this.sha256(Buffer.from(this.sha256(A), 'hex'))
    };

    static ripemd160(A) {
        safety.isBuf(A);

        // MESSAGE PERMUTATIONS (RHO AND PI)
        const rho = [7,4,13,1,10,6,15,3,12,0,9,5,2,14,11,8];
        const pi = i => (9 * i + 5) % 16;

        // ROTATION AMOUNTS INDEXED BY ROUND AND MESSAGE WORD
        const rotations = [
            [11,14,15,12, 5, 8, 7, 9,11,13,14,15, 6, 7, 9, 8],
            [12,13,11,15, 6, 9, 9, 7,12,15,11,13, 7, 8, 7, 7],
            [13,15,14,11, 7, 7, 6, 8,13,14,13,12, 5, 5, 6, 9],
            [14,11,12,14, 8, 6, 5, 5,15,12,15,14, 9, 9, 8, 6],
            [15,12,13,13, 9, 5, 8, 6,14,11,12,11, 8, 6, 5, 5]
        ];

        // MESSAGE AND ROTATION SCHEDULES
        const RL = [], RR = [], SL = [], SR = [];

        let l = Array.from({length: 16}, (_, i) => i);
        let r = l.map(pi);

        for (let j = 0; j < 5; j++) {
            RL.push(...l);
            RR.push(...r);

            SL.push(...l.map(i => rotations[j][i]));
            SR.push(...r.map(i => rotations[j][i]));

            l = l.map(i => rho[i]);
            r = r.map(i => rho[i]);
        };

        // ROUND CONSTANTS
        const KL = [0,2,3,5,7].map(n => Math.sqrt(n) * 2 ** 30 >>> 0);
        const KR = [2,3,5,7,0].map(n => Math.cbrt(n) * 2 ** 30 >>> 0);

        // BOOLEAN FUNCTIONS
        const F = (j,x,y,z) => {
            if (j === 0) {return x ^ y ^ z};
            if (j === 1) {return (x & y) | (~x & z)};
            if (j === 2) {return (x | ~y) ^ z};
            if (j === 3) {return (x & z) | (y & ~z)};
            return x ^ (y | ~z);
        };

        // ROTL
        const R = (v,s) => (v << s) | (v >>> (32 - s));

        // PAD MESSAGE BLOCKS
        const W = Buffer.alloc(Math.ceil((A.length + 9) / 64) * 64);
        A.copy(W);
        W[A.length] = 0x80;

        // APPEND MESSAGE LENGTH (UINT64 LE)
        W.writeBigUInt64LE(BigInt(A.length) * 8n, W.length - 8);

        // INITIAL HASH STATE
        const B = Buffer.alloc(20);
        for (let i = 0; i < 8; i++) {B[i]     = 0x01 + i * 0x22; B[i + 8] = 0xfe - i * 0x22};
        for (let i = 0; i < 4; i++) {B[i + 16] = 0xf0 - i * 0x0f};
        const H = Array.from({length: 5}, (_, i) => B.readUInt32LE(i * 4));
        
        // PROCESS BLOCKS
        const X = new Uint32Array(16);
        for (let offset = 0; offset < W.length; offset += 64) {

            // LOAD 16 X 32-BIT WORDS
            for (let i = 0; i < 16; i++) {
                X[i] = W.readUInt32LE(offset + i * 4);
            };

            // INITIALIZE PARALLEL HASH STATES
            let [al,bl,cl,dl,el] = H;
            let [ar,br,cr,dr,er] = H;

            // RUN 5 ROUNDS OF 16 COMPRESSION STEPS
            for (let i = 0; i < 80; i++) {
                const j = i >>> 4;

                // LEFT BRANCH
                const tl = (R((al + F(j,bl,cl,dl) + X[RL[i]] + KL[j]) | 0, SL[i]) + el) | 0;

                al = el;
                el = dl;
                dl = R(cl,10);
                cl = bl;
                bl = tl;

                // RIGHT BRANCH
                const tr = (R((ar + F(4-j,br,cr,dr) + X[RR[i]] + KR[j]) | 0, SR[i]) + er) | 0;

                ar = er;
                er = dr;
                dr = R(cr,10);
                cr = br;
                br = tr;
            };

            // COMBINE PARALLEL HASH STATES
            const t = (H[1] + cl + dr) | 0;

            H[1] = (H[2] + dl + er) | 0;
            H[2] = (H[3] + el + ar) | 0;
            H[3] = (H[4] + al + br) | 0;
            H[4] = (H[0] + bl + cr) | 0;
            H[0] = t;
        };

        // SERIALIZE FINAL HASH WORDS
        const digest = Buffer.alloc(20);

        for (let i = 0; i < 5; i++) {
            digest.writeUInt32LE(H[i] >>> 0, i * 4);
        };

        return digest.toString("hex");
    };
    static hash160(A) {
        return this.ripemd160(Buffer.from(this.sha256(A), 'hex'))
    };

    static sha1(A) {
        safety.isBuf(A);

        // ROTL
        const R = (v,s) => (v << s) | (v >>> (32 - s));

        // PAD MESSAGE BLOCKS
        const W = Buffer.alloc(Math.ceil((A.length + 9) / 64) * 64);
        A.copy(W);
        W[A.length] = 0x80;

        // APPEND MESSAGE LENGTH (UINT64 BE)
        W.writeBigUInt64BE(BigInt(A.length) * 8n, W.length - 8);

        // INITIAL HASH STATE
        const B = Buffer.alloc(20);
        for (let i = 0; i < 8; i++) {B[i]     = 0x01 + i * 0x22; B[i + 8] = 0xfe - i * 0x22};
        for (let i = 0; i < 4; i++) {B[i + 16] = 0xf0 - i * 0x0f};
        const H = Array.from({length: 5}, (_, i) => B.readUInt32LE(i * 4));

        // ROUND CONSTANTS
        const K = [2,3,5,10].map(n => n ** .5 * 2 ** 30 >>> 0);

        // MESSAGE SCHEDULE
        const X = new Uint32Array(80);

        // PROCESS BLOCKS
        for (let offset = 0; offset < W.length; offset += 64) {

            // LOAD 16 X 32-BIT WORDS
            for (let i = 0; i < 16; i++) {
                X[i] = W.readUInt32BE(offset + i * 4);
            };

            // EXPAND MESSAGE SCHEDULE
            for (let i = 16; i < 80; i++) {
                X[i] = R(X[i-3] ^ X[i-8] ^ X[i-14] ^ X[i-16], 1);
            };

            // INITIALIZE WORKING HASH STATE
            let [a,b,c,d,e] = H;

            // RUN 4 ROUNDS OF 20 COMPRESSION STEPS
            for (let i = 0; i < 80; i++) {

                // BOOLEAN FUNCTIONS
                let f;

                if (i < 20) {f = (b & c) | (~b & d)}
                else if (i < 40) {f = b ^ c ^ d}
                else if (i < 60) {f = (b & c) | (b & d) | (c & d)}
                else {f = b ^ c ^ d};

                // COMPRESSION
                const t = (R(a,5) + f + e + K[Math.floor(i / 20)] + X[i]) | 0;

                e = d;
                d = c;
                c = R(b,30);
                b = a;
                a = t;
            };

            // COMBINE HASH STATES
            H[0] = (H[0] + a) | 0;
            H[1] = (H[1] + b) | 0;
            H[2] = (H[2] + c) | 0;
            H[3] = (H[3] + d) | 0;
            H[4] = (H[4] + e) | 0;
        };

        // SERIALIZE FINAL HASH WORDS
        const digest = Buffer.alloc(20);

        for (let i = 0; i < 5; i++) {
            digest.writeUInt32BE(H[i] >>> 0, i * 4);
        };

        return digest.toString("hex");
    };

    static sha512(A) {
        safety.isBuf(A);

        // 64-BIT MASK (2^64 - 1)
        const M = (1n << 64n) - 1n;

        // ROTR
        const R = (v,s) => ((v >> s) | (v << (64n - s))) & M;

        // INTEGER NTH ROOT
        const root = (n,k) => {
            let lo = 0n, hi = 1n;

            while (hi ** k <= n) {hi <<= 1n};

            while (hi - lo > 1n) {
                const mid = (lo + hi) >> 1n;

                if (mid ** k <= n) {lo = mid}
                else {hi = mid};
            };

            return lo;
        };

        // GENERATE FIRST 80 PRIME NUMBERS
        const primes = [];

        for (let n = 2; primes.length < 80; n++) {
            if (primes.every(p => n % p !== 0)) {primes.push(n)};
        };

        // INITIAL HASH STATE (FRACTIONAL SQUARE ROOTS)
        const H = primes.slice(0, 8).map(p =>
            root(BigInt(p) << 128n, 2n) & M
        );

        // ROUND CONSTANTS (FRACTIONAL CUBE ROOTS)
        const K = primes.map(p =>
            root(BigInt(p) << 192n, 3n) & M
        );

        // ALLOCATE PADDED MESSAGE WORDS
        const W = new Array(Math.ceil((A.length + 17) / 128) * 16).fill(0n);

        // PACK MESSAGE INTO 64-BIT WORDS
        for (let i = 0; i < A.length; i++) {
            W[Math.floor(i / 8)] |= BigInt(A[i]) << BigInt((7 - i % 8) * 8);
        };

        // APPEND PADDING BIT
        W[Math.floor(A.length / 8)] |= 0x80n << BigInt((7 - A.length % 8) * 8);

        // APPEND MESSAGE LENGTH (UINT128 BE)
        const B = BigInt(A.length) * 8n;
        W[W.length - 2] = B >> 64n;
        W[W.length - 1] = B & M;

        // PROCESS BLOCKS
        for (let j = 0; j < W.length; j += 16) {

            // TAKE 1 BLOCK :: 16 X 64 BITS = 1024 BITS
            const w = W.slice(j, j + 16);

            // INITIALIZE WORKING HASH STATE
            let [a,b,c,d,e,f,g,h] = H;

            // RUN 80 COMPRESSION ROUNDS
            for (let i = 0; i < 80; i++) {

                // EXPAND MESSAGE SCHEDULE
                if (i >= 16) {
                    const u = w[i-15], v = w[i-2];

                    w[i] = (
                        w[i-16]
                        + (R(u,1n) ^ R(u,8n) ^ (u >> 7n))
                        + w[i-7]
                        + (R(v,19n) ^ R(v,61n) ^ (v >> 6n))
                    ) & M;
                };

                // CALCULATE T1
                const t1 = (
                    h
                    + (R(e,14n) ^ R(e,18n) ^ R(e,41n))
                    + ((e & f) ^ (~e & g))
                    + K[i]
                    + w[i]
                ) & M;

                // CALCULATE T2
                const t2 = (
                    (R(a,28n) ^ R(a,34n) ^ R(a,39n))
                    + ((a & b) ^ (a & c) ^ (b & c))
                ) & M;

                // UPDATE WORKING HASH STATE
                h = g;
                g = f;
                f = e;
                e = (d + t1) & M;
                d = c;
                c = b;
                b = a;
                a = (t1 + t2) & M;
            };

            // COMBINE HASH STATES (MOD 2^64)
            const state = [a,b,c,d,e,f,g,h];

            for (let i = 0; i < 8; i++) {
                H[i] = (H[i] + state[i]) & M;
            };
        };

        // UNPACK AND SERIALIZE FINAL HASH WORDS
        let E = '';

        for (let i = 0; i < 8; i++) {
            for (let j = 7; j >= 0; j--) {
                const b = (H[i] >> BigInt(j * 8)) & 0xffn;
                E += (b < 16n ? '0' : '') + b.toString(16);
            };
        };

        return E;
    };

    // 
    // hmac
    // taggedHash
    // pbkdf2
    // evpBytesToKey
    // murmurHash3
    // sipHash2_4
    // 
};

class ENCODING {
    static SIGNED_MESSAGE_PREFIX = Buffer.from("\x18Bitcoin Signed Message:\x0a", "utf8");

    /** @COMPACTSIZE */
    static compactSizeEncode(n) {
        if (typeof n === "number") {if (!Number.isSafeInteger(n)) {throw new Error("INVALID_COMPACT_SIZE")}; n = BigInt(n)};
        if (typeof n !== "bigint" || n < 0n || n > 0xffffffffffffffffn) {throw new Error("INVALID_COMPACT_SIZE")};

        if (n < 253n) {return Buffer.from([Number(n)])};
        if (n <= 0xffffn) {const buf = Buffer.alloc(3); buf[0] = 0xfd; buf.writeUInt16LE(Number(n), 1); return buf};
        if (n <= 0xffffffffn) {const buf = Buffer.alloc(5); buf[0] = 0xfe; buf.writeUInt32LE(Number(n), 1); return buf};
        if (n <= 0xffffffffffffffffn) {const buf = Buffer.alloc(9); buf[0] = 0xff; buf.writeBigUInt64LE(n, 1); return buf};

        throw new Error("INVALID_COMPACT_SIZE");
    };
    static compactSizeDecode(data, offset = 0) {
        if (!Buffer.isBuffer(data)) {throw new Error("INVALID_COMPACT_SIZE")};
        if (!Number.isSafeInteger(offset) || offset < 0 || offset >= data.length) {throw new Error("INVALID_COMPACT_SIZE")};

        const prefix = data[offset];

        if (prefix < 0xfd) {return {value: BigInt(prefix), bytesRead: 1}};
        if (prefix === 0xfd) {if (data.length - offset < 3) {throw new Error("INVALID_COMPACT_SIZE")}; const value = BigInt(data.readUInt16LE(offset + 1)); if (value < 253n) {throw new Error("NON_CANONICAL_COMPACT_SIZE")}; return {value, bytesRead: 3}};
        if (prefix === 0xfe) {if (data.length - offset < 5) {throw new Error("INVALID_COMPACT_SIZE")}; const value = BigInt(data.readUInt32LE(offset + 1)); if (value <= 0xffffn) {throw new Error("NON_CANONICAL_COMPACT_SIZE")}; return {value, bytesRead: 5}};
        if (prefix === 0xff) {if (data.length - offset < 9) {throw new Error("INVALID_COMPACT_SIZE")}; const value = data.readBigUInt64LE(offset + 1); if (value <= 0xffffffffn) {throw new Error("NON_CANONICAL_COMPACT_SIZE")}; return {value, bytesRead: 9}};

        throw new Error("INVALID_COMPACT_SIZE");
    };

    /** @BASE58  */
    static BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    static base58Encode(data) {
        safety.isBuf(data);
        let number = 0n, encoded = "";
        for (const byte of data) {number = (number << 8n) | BigInt(byte)};
        while (number > 0n) {encoded = this.BASE58_ALPHABET[Number(number % 58n)] + encoded; number /= 58n};
        for (const byte of data) {if (byte !== 0) {break}; encoded = "1" + encoded};
        return encoded;
    };
    static base58Decode(data) {
        safety.isStr(data);
        let number = 0n;
        for (const char of data) {const index = this.BASE58_ALPHABET.indexOf(char); if (index === -1) {throw new Error("INVALID_ENCODING")}; number = number * 58n + BigInt(index)};
        let hex = number === 0n ? "" : number.toString(16);
        if (hex.length % 2) {hex = "0" + hex};
        const leadingZeros = data.match(/^1*/)[0].length;
        hex = "00".repeat(leadingZeros) + hex;
        return Buffer.from(hex, "hex");
    };
    static base58CheckEncode(payload) {
        return this.base58Encode(Buffer.concat([payload, Buffer.from(HASH.sha256d(payload), 'hex').subarray(0, 4)]));
    };
    static base58CheckDecode(data) {
        const decoded = this.base58Decode(data);
        if (decoded.length < 4) {throw new Error("INVALID_LENGTH")};
        const payload = decoded.subarray(0, -4);
        if (!decoded.subarray(-4).equals(Buffer.from(HASH.sha256d(payload), "hex").subarray(0, 4))) {throw new Error("INVALID_CHECKSUM")};
        return payload;
    };

    /** @BECH32 AND @BECH32M */
    static BECH32_ALPHABET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
    static BECH32_GENERATOR = [0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3];
    static BECH32_CONST = 0x00000001;
    static BECH32M_CONST = 0x2bc830a3;
    static bech32Polymod(hrp, data) {
        const values = [...[...hrp].map(c => c.charCodeAt(0) >> 5), 0, ...[...hrp].map(c => c.charCodeAt(0) & 31), ...data];
        let checksum = 1;

        for (const value of values) {
            const top = checksum >>> 25;
            checksum = ((checksum & 0x1ffffff) << 5) ^ value;
            for (let i = 0; i < 5; i++) {if ((top >>> i) & 1) {checksum ^= this.BECH32_GENERATOR[i]}}
        };

        return checksum;
    };
    static segwitEncode(hrp, program, version = 0) {
        safety.isStr(hrp); safety.isBuf(program);

        if (!["bc", "tb", "bcrt"].includes(hrp)) {throw new Error("INVALID_NETWORK")};
        if (!Number.isInteger(version) || version < 0 || version > 16) {throw new Error("INVALID_WITNESS_VERSION")};
        if (program.length < 2 || program.length > 40) {throw new Error("INVALID_WITNESS_PROGRAM")};
        if (version === 0 && program.length !== 20 && program.length !== 32) {throw new Error("INVALID_WITNESS_PROGRAM")};

        // ENCODE WITNESS PROGRAM
        const data = [version];
        let accumulator = 0, bits = 0;

        for (const byte of program) {
            accumulator = (accumulator << 8) | byte;
            bits += 8;
            while (bits >= 5) {
                bits -= 5;
                data.push((accumulator >>> bits) & 31);
            };
            accumulator &= (1 << bits) - 1;
        };

        if (bits) {data.push((accumulator << (5 - bits)) & 31)};

        // GENERATE CHECKSUM
        const constant = version === 0 ? this.BECH32_CONST : this.BECH32M_CONST;
        const checksum = this.bech32Polymod(hrp, [...data, 0, 0, 0, 0, 0, 0]) ^ constant;

        // APPEND CHECKSUM
        for (let i = 0; i < 6; i++) {
            data.push((checksum >>> (5 * (5 - i))) & 31);
        };

        // ENCODE ADDRESS
        return hrp + "1" + data.map(value => this.BECH32_ALPHABET[value]).join("");
    };
    static segwitDecode(address) {
        safety.isStr(address);
        if (/[^a-zA-Z0-9]/.test(address)) {throw new Error("INVALID_INPUT")};
        if (address.length < 14 || address.length > 76) {throw new Error("INVALID_LENGTH")};

        // REJECT MIXED CASE
        if (address !== address.toLowerCase() && address !== address.toUpperCase()) {throw new Error("MIXED_CASE")};
        address = address.toLowerCase();

        // DETERMINE HRP
        const separator = address.lastIndexOf("1");
        const hrp = address.slice(0, separator);

        if (separator < 1 || !["bc", "tb", "bcrt"].includes(hrp)) {throw new Error("INVALID_NETWORK")};

        // DECODE ADDRESS
        const data = [...address.slice(separator + 1)].map(c => this.BECH32_ALPHABET.indexOf(c));

        if (data.length < 7) {throw new Error("INVALID_LENGTH")};
        if (data.includes(-1)) {throw new Error("INVALID_ENCODING")};

        // DETERMINE WITNESS VERSION
        const version = data[0];

        if (version > 16) {throw new Error("INVALID_WITNESS_VERSION")};

        // VERIFY CHECKSUM
        const constant = version === 0 ? this.BECH32_CONST : this.BECH32M_CONST;

        if (this.bech32Polymod(hrp, data) !== constant) {throw new Error("INVALID_CHECKSUM")};

        // DECODE WITNESS PROGRAM
        const program = [];
        let accumulator = 0, bits = 0;

        for (const value of data.slice(1, -6)) {
            accumulator = (accumulator << 5) | value;
            bits += 5;

            if (bits >= 8) {
                bits -= 8;
                program.push((accumulator >>> bits) & 0xff);
            };

            accumulator &= (1 << bits) - 1;
        };

        if (bits >= 5 || accumulator !== 0 || program.length < 2 || program.length > 40) {throw new Error("INVALID_WITNESS_PROGRAM")};
        if (version === 0 && program.length !== 20 && program.length !== 32) {throw new Error("INVALID_WITNESS_PROGRAM")};

        return {address, hrp, version, program: Buffer.from(program)};
    };
};

class SECP256K1 {
    static CURVE_ORDER = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
}

class BITCOIN {

    static isValidPrivateKey(d) {
        if (d === 0n || d >= SECP256K1.CURVE_ORDER) {throw new Error("INVALID_PRIVATE_KEY")};
    }

    static privateKeyToWIF(data, compressed = true) {
        safety.isBuf(data);
        safety.isBool(compressed);
        safety.isLen(data, 32);
        this.isValidPrivateKey(BigInt("0x" + data.toString('hex')));

        const payload = Buffer.concat([
            Buffer.from([0x80]),
            data,
            compressed ? Buffer.from([0x01]) : Buffer.alloc(0)
        ]);

        return ENCODING.base58CheckEncode(payload);
    };

}

class CIPHER {

    static rabbit(data, key, iv = null) {
        safety.isBuf(data);
        safety.isBuf(key);

        if (key.length !== 16) {throw new Error("INVALID_KEY_LENGTH")};

        if (iv !== null) {
            safety.isBuf(iv);
            if (iv.length !== 8) {throw new Error("INVALID_IV_LENGTH")};
        };

        // WORD SIZE (2^32)
        const M = 2 ** 32;

        // ROTL
        const R = (v,s) => ((v << s) | (v >>> (32 - s))) >>> 0;

        // PACK 4 BYTES INTO WORD (LITTLE-ENDIAN)
        const read32 = (b,i) => (
            b[i]
            | (b[i+1] << 8)
            | (b[i+2] << 16)
            | (b[i+3] << 24)
        ) >>> 0;

        // JOIN TWO 16-BIT WORDS
        const join16 = (hi,lo) => ((hi << 16) | lo) >>> 0;

        // INTERNAL STATE
        const X = new Array(8);
        const C = new Array(8);
        const G = new Array(8);
        const K = new Array(8);

        // COUNTER CONSTANTS (REPEATED EVERY 3 WORDS)
        const A = [0x4d34d34d,0xd34d34d3,0x34d34d34];

        // COUNTER CARRY BIT
        let carry = 0;

        // NEXT-STATE FUNCTION
        const next = () => {

            // UPDATE COUNTER SYSTEM
            for (let j = 0; j < 8; j++) {
                const t = C[j] + A[j % 3] + carry;

                carry = t >= M ? 1 : 0;
                C[j] = t >>> 0;
            };

            // G-FUNCTION
            for (let j = 0; j < 8; j++) {
                const t = BigInt((X[j] + C[j]) >>> 0);
                const square = t * t;

                G[j] = Number(
                    (square ^ (square >> 32n)) & 0xffffffffn
                );
            };

            // UPDATE STATE VARIABLES
            for (let j = 0; j < 8; j++) {
                const u = G[(j + 7) % 8];
                const v = G[(j + 6) % 8];

                X[j] = (
                    G[j]
                    + (j % 2 ? R(u,8) : R(u,16))
                    + (j % 2 ? v : R(v,16))
                ) >>> 0;
            };
        };

        // DIVIDE 128-BIT KEY INTO 8 X 16-BIT SUBKEYS
        for (let j = 0; j < 8; j++) {
            K[j] = key[2*j] | (key[2*j+1] << 8);
        };

        // KEY SETUP
        for (let j = 0; j < 8; j++) {
            if (j % 2 === 0) {
                X[j] = join16(K[(j+1)%8], K[j]);
                C[j] = join16(K[(j+4)%8], K[(j+5)%8]);
            }
            else {
                X[j] = join16(K[(j+5)%8], K[(j+4)%8]);
                C[j] = join16(K[j], K[(j+1)%8]);
            };
        };

        // RUN 4 INITIAL STATE ITERATIONS
        for (let j = 0; j < 4; j++) {next()};

        // REINITIALIZE COUNTER VARIABLES
        for (let j = 0; j < 8; j++) {
            C[j] = (C[j] ^ X[(j+4)%8]) >>> 0;
        };

        // OPTIONAL IV SETUP
        if (iv !== null) {
            const u = read32(iv,0);
            const v = read32(iv,4);

            const I = [
                u,
                join16(v >>> 16, u >>> 16),
                v,
                join16(v & 0xffff, u & 0xffff)
            ];

            for (let j = 0; j < 8; j++) {
                C[j] = (C[j] ^ I[j % 4]) >>> 0;
            };

            // RUN 4 ADDITIONAL STATE ITERATIONS
            for (let j = 0; j < 4; j++) {next()};
        };

        // OUTPUT BUFFER
        const out = Buffer.alloc(data.length);

        // PROCESS 128-BIT BLOCKS
        for (let offset = 0; offset < data.length; offset += 16) {

            // UPDATE INTERNAL STATE
            next();

            // EXTRACT 128-BIT KEYSTREAM
            const S = [
                X[0] ^ (X[5] >>> 16) ^ (X[3] << 16),
                X[2] ^ (X[7] >>> 16) ^ (X[5] << 16),
                X[4] ^ (X[1] >>> 16) ^ (X[7] << 16),
                X[6] ^ (X[3] >>> 16) ^ (X[1] << 16)
            ];

            // XOR KEYSTREAM WITH MESSAGE
            for (let j = 0; j < 16 && offset+j < data.length; j++) {
                out[offset+j] = data[offset+j]
                    ^ ((S[j >>> 2] >>> ((j % 4) * 8)) & 0xff);
            };
        };

        return out;
    };

}

module.exports = {
    MISC,
    HASH,
    ENCODING,
    BITCOIN,
    SECP256K1,
    CIPHER,

}